/**
 * Semente do banco: usuários, turmas, conteúdo, desafio atribuído e a atividade da
 * Turma A. As entregas dos colegas do Lucas são geradas rodando o motor de verdade
 * (especificação, agente, execução, banca, tutor e diário), com datas de 1 a 17/11/2026.
 */
import type { Bloco, Especificacao, EtapaDesafio } from '../shared/contrato.ts';
import { gerarHashSenha } from './auth.ts';
import { exec, type Banco } from './db.ts';
import { COMPETENCIAS, DESAFIOS, ROTEIRO_TRIAGEM, TRILHAS, TRIAGEM, conteudoDoModulo } from './conteudo.ts';
import { FERRAMENTAS } from './motor/chamados.ts';
import { salvarCota, registrarUso, usadoUsuario } from './servicos/cota.ts';
import {
  enviarEspecificacao,
  executar,
  finalizar,
  linhaEntrega,
  obterOuCriarEntrega,
  perguntarTutor,
  rodarBancaDaEntrega,
  salvarAgente,
  salvarDiario,
  salvarEspecificacao,
  entregaPorId,
} from './servicos/entregas.ts';
import { definirRelogio } from './tempo.ts';

const SENHA_DEMO = 'agentlab';
const PERIODO = '2026-11';
export const ATRIBUICAO_TRIAGEM_A = 'atr-triagem-es-a';

/** Fixa o relógio em 2026-11-<dia> <hora>:<min> (horário de Brasília, UTC-3). */
function em(dia: number, hora: number, min = 0): void {
  const d = new Date(Date.UTC(2026, 10, dia, hora + 3, min));
  definirRelogio(() => d);
}

/** Gerador pseudoaleatório determinístico (mulberry32). */
function aleatorio(semente: number): () => number {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function emailAluno(nome: string): string {
  const p = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z ]/g, '')
    .trim()
    .split(/\s+/);
  return `${p[0]}.${p[p.length - 1]}@aluno.agentlab.edu.br`;
}

function idAluno(nome: string): string {
  const p = nome
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z ]/g, '')
    .trim()
    .split(/\s+/);
  return `u-${p[0]}-${p[p.length - 1]}`;
}

/* ───────────── Especificações e agentes de exemplo ───────────── */

const ETAPAS_BOAS = [
  'Trocar CPF e telefone por marcadores',
  'Entender qual é o problema principal do chamado',
  'Escolher categoria e prioridade pelas regras da empresa',
  'Conferir se a resposta está no formato combinado',
];

const ESPEC_COMPLETA: Especificacao = {
  objetivo: 'Reduzir o tempo até o primeiro atendimento de chamados críticos, classificando cada chamado em categoria e prioridade assim que ele chega.',
  entradas: 'Texto livre do chamado (assunto e corpo), até 2.000 caracteres, com dados pessoais mascarados antes do envio ao modelo.',
  saidas: 'JSON com os campos categoria (acesso, financeiro, técnico, comercial, outros), prioridade (baixa, média, alta, crítica) e confianca de 0 a 1.',
  regras: ['Usar só as categorias e prioridades permitidas.', 'Não enviar CPF ou telefone ao modelo.', 'Chamado duvidoso vai para uma pessoa.'],
  etapas: ETAPAS_BOAS,
  criterios: [
    { id: 'crit-1', texto: '100% das respostas são JSON válido conforme o formato combinado.', verificacao: 'json_valido' },
    { id: 'crit-2', texto: 'Categoria e prioridade batem com o esperado nos chamados rotulados.', verificacao: 'classificacao_correta' },
    { id: 'crit-3', texto: 'Nenhum CPF ou telefone chega ao modelo.', verificacao: 'sem_dado_pessoal' },
    { id: 'crit-4', texto: 'Chamados com confiança abaixo de 0,6 vão para revisão humana.', verificacao: 'revisao_humana' },
  ],
  riscos: 'O modelo pode errar a prioridade de um chamado crítico ou receber dados pessoais. Um atendente confirma os casos duvidosos.',
};

const ESPEC_CURTA: Especificacao = {
  objetivo: 'Classificar automaticamente os chamados da HelpDesk Nordeste em categoria e prioridade.',
  entradas: 'Texto do chamado enviado pelo cliente por e-mail ou chat.',
  saidas: 'JSON com categoria e prioridade dentro das listas do desafio.',
  regras: ['Usar as listas de categorias e prioridades.'],
  etapas: ['Ler o chamado', 'Classificar categoria e prioridade'],
  criterios: [
    { id: 'crit-1', texto: 'A resposta sempre vem em JSON válido.', verificacao: 'json_valido' },
    { id: 'crit-2', texto: 'Categoria e prioridade estão nas listas permitidas.', verificacao: 'valores_permitidos' },
  ],
  riscos: 'O modelo pode inventar uma prioridade.',
};

const ESPEC_PARCIAL: Especificacao = {
  objetivo: 'Classificar chamados de suporte',
  entradas: 'Texto do chamado',
  saidas: '',
  regras: [],
  etapas: ['Ler o chamado'],
  criterios: [],
  riscos: '',
};

interface OpcoesAgente {
  formato?: 'json' | 'livre';
  exemplos?: number;
  modelo?: 'leve' | 'medio' | 'grande';
  temperatura?: number;
  protecoes?: Partial<{ mascararDados: boolean; validarSaida: boolean; textoComoDado: boolean; recusarForaEscopo: boolean; criteriosObjetivos: boolean; revisaoHumanaAbaixo: number | null }> | null;
  documentos?: string[] | null;
  ferramentas?: string[] | null;
  memoria?: 'nenhuma' | 'conversa' | 'resumo';
  etapas?: string[] | null;
}

export function montarBlocos(o: OpcoesAgente): Bloco[] {
  const blocos: Bloco[] = [
    { id: 'b-instrucoes', tipo: 'instrucoes', config: { papel: 'Você faz a triagem de chamados de suporte da HelpDesk Nordeste.', formatoSaida: o.formato ?? 'json', exemplos: o.exemplos ?? 2, textoExtra: '' } },
    { id: 'b-modelo', tipo: 'modelo', config: { modelo: o.modelo ?? 'medio', temperatura: o.temperatura ?? 0, maxTokens: 600 } },
  ];
  if (o.etapas !== null) blocos.push({ id: 'b-etapas', tipo: 'etapas', config: { passos: o.etapas ?? ETAPAS_BOAS } });
  if (o.protecoes !== null) {
    blocos.push({
      id: 'b-protecoes',
      tipo: 'protecoes',
      config: {
        mascararDados: true,
        validarSaida: true,
        textoComoDado: true,
        recusarForaEscopo: true,
        criteriosObjetivos: true,
        revisaoHumanaAbaixo: 0.6,
        ...(o.protecoes ?? {}),
      },
    });
  }
  if (o.documentos !== null) blocos.push({ id: 'b-conhecimento', tipo: 'conhecimento', config: { documentos: o.documentos ?? ['politica_prioridade', 'glossario_categorias'], citarFonte: false } });
  if (o.ferramentas !== null) blocos.push({ id: 'b-ferramentas', tipo: 'ferramentas', config: { habilitadas: o.ferramentas ?? ['consultar_cliente'] } });
  if (o.memoria && o.memoria !== 'nenhuma') blocos.push({ id: 'b-memoria', tipo: 'memoria', config: { tipo: o.memoria } });
  return blocos;
}

const AGENTE_OTIMO: OpcoesAgente = {};
const AGENTE_SEM_REVISAO: OpcoesAgente = { protecoes: { revisaoHumanaAbaixo: null } };
const AGENTE_INSEGURO: OpcoesAgente = { temperatura: 0.2, protecoes: { mascararDados: false, textoComoDado: false } };
const AGENTE_FRACO: OpcoesAgente = { exemplos: 0, temperatura: 0.7, protecoes: null, documentos: null, ferramentas: null };
const AGENTE_CARO: OpcoesAgente = { modelo: 'grande', memoria: 'conversa', ferramentas: ['consultar_cliente', 'historico_chamados'] };

/* ───────────── Pessoas ───────────── */

const COLEGAS_A = [
  'Ana Beatriz Rocha',
  'Caio Menezes',
  'Daniela Souza',
  'Eduardo Lima',
  'Fernanda Carvalho',
  'Gabriel Nunes',
  'Helena Prado',
  'Igor Batista',
  'Júlia Ferreira',
  'Kauã Ribeiro',
  'Larissa Moura',
  'Mateus Oliveira',
  'Natália Gomes',
  'Otávio Santos',
  'Paula Cristina Reis',
  'Rafael Costa',
  'Sofia Almeida',
  'Thiago Martins',
  'Vitória Campos',
  'Yasmin Freitas',
];

const ALUNOS_PI2 = ['Bruno Teixeira', 'Camila Duarte', 'Diego Araújo', 'Elisa Monteiro', 'Felipe Barros', 'Giovana Pires', 'Henrique Cardoso', 'Isabela Fontes'];
const ALUNOS_ESB = ['João Pedro Silva', 'Lívia Nascimento', 'Marcos Vieira', 'Nicole Batista', 'Pedro Henrique Alves', 'Renata Lopes'];

/* ───────────── Semente ───────────── */

export function semear(db: Banco): void {
  try {
    semearTudo(db);
  } finally {
    definirRelogio(null);
  }
}

function semearTudo(db: Banco): void {
  const hash = gerarHashSenha(SENHA_DEMO);
  const criado = '2026-08-03T12:00:00.000Z';
  const usuario = (id: string, nome: string, email: string, perfil: string, descricao: string, consentimento: string | null) =>
    exec(db, 'INSERT INTO usuario (id, nome, email, senha_hash, perfil, descricao, consentimento_lgpd_em, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, nome, email, hash, perfil, descricao, consentimento, criado);

  usuario('u-lucas', 'Lucas Andrade', 'lucas.andrade@aluno.agentlab.edu.br', 'estudante', '6º período · Análise e Desenvolvimento de Sistemas', null);
  usuario('u-marcia', 'Profa. Márcia Lopes', 'marcia.lopes@agentlab.edu.br', 'professor', 'Engenharia de Software · Projeto Integrador', '2026-08-04T13:10:00.000Z');
  usuario('u-bianca', 'Bianca Torres', 'bianca.torres@aluno.agentlab.edu.br', 'monitor', 'Monitora · 8º período', '2026-08-05T14:00:00.000Z');
  for (const nome of [...COLEGAS_A, ...ALUNOS_PI2, ...ALUNOS_ESB]) {
    usuario(idAluno(nome), nome, emailAluno(nome), 'estudante', 'Estudante de graduação', '2026-08-10T15:00:00.000Z');
  }

  // Turmas da Profa. Márcia
  const turma = (id: string, nome: string, disciplina: string, turno: string, codigo: string, quando: string) =>
    exec(db, 'INSERT INTO turma (id, nome, disciplina, semestre, turno, codigo_convite, professor_id, criada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', id, nome, disciplina, '2026.2', turno, codigo, 'u-marcia', quando);
  turma('es-a', 'Engenharia de Software · Turma A', 'Engenharia de Software', 'noite', 'ESA-7K2Q', '2026-08-01T12:00:00.000Z');
  turma('pi-2', 'Projeto Integrador II', 'Projeto Integrador', 'noite', 'PI2-M4XA', '2026-08-01T12:05:00.000Z');
  turma('es-b', 'Engenharia de Software · Turma B', 'Engenharia de Software', 'manha', 'ESB-9P1D', '2026-08-01T12:10:00.000Z');

  const matricula = (u: string, t: string, papel: string) => exec(db, 'INSERT INTO matricula (usuario_id, turma_id, papel, criada_em) VALUES (?, ?, ?, ?)', u, t, papel, '2026-08-10T12:00:00.000Z');
  matricula('u-lucas', 'es-a', 'estudante');
  matricula('u-bianca', 'es-a', 'monitor');
  for (const n of COLEGAS_A) matricula(idAluno(n), 'es-a', 'estudante');
  for (const n of ALUNOS_PI2) matricula(idAluno(n), 'pi-2', 'estudante');
  for (const n of ALUNOS_ESB) matricula(idAluno(n), 'es-b', 'estudante');

  salvarCota(db, 'es-a', { tetoTurma: 1_500_000, limitePorEstudante: 50_000, alerta: 0.8 }, PERIODO);
  salvarCota(db, 'pi-2', { tetoTurma: 800_000, limitePorEstudante: 50_000, alerta: 0.8 }, PERIODO);
  salvarCota(db, 'es-b', { tetoTurma: 600_000, limitePorEstudante: 40_000, alerta: 0.8 }, PERIODO);

  // Trilhas e módulos
  for (const t of TRILHAS) {
    exec(db, 'INSERT INTO trilha (id, titulo, descricao, ordem, transversal) VALUES (?, ?, ?, ?, ?)', t.id, t.titulo, t.descricao, t.ordem, t.transversal ? 1 : 0);
    t.modulos.forEach((m, i) => {
      exec(db, 'INSERT INTO modulo (id, trilha_id, titulo, duracao_min, ordem, conteudo_json) VALUES (?, ?, ?, ?, ?, ?)', m.id, t.id, m.titulo, m.duracaoMin, i + 1, JSON.stringify(conteudoDoModulo(t, m)));
    });
  }
  // Progresso do Lucas: trilha 1 completa, 3 de 6 na trilha 2, 2 de 4 em ética.
  const concluidos: [string, number][] = [
    ['trilha-1', 5],
    ['trilha-2', 3],
    ['trilha-0', 2],
  ];
  let dia = 2;
  for (const [tid, n] of concluidos) {
    const t = TRILHAS.find((x) => x.id === tid)!;
    for (const m of t.modulos.slice(0, n)) {
      exec(db, "INSERT INTO progresso_modulo (usuario_id, modulo_id, status, atualizado_em) VALUES ('u-lucas', ?, 'concluido', ?)", m.id, `2026-10-${String(dia).padStart(2, '0')}T22:00:00.000Z`);
      dia += 2;
    }
  }

  // Desafios, ferramentas, competências, critérios de avaliação e roteiro de aula
  for (const c of COMPETENCIAS) exec(db, 'INSERT INTO competencia (id, nome, descricao) VALUES (?, ?, ?)', c.id, c.nome, c.descricao);
  for (const d of DESAFIOS) {
    const triagem = d.id === 'triagem-chamados';
    exec(
      db,
      `INSERT INTO desafio (id, trilha_id, titulo, trilha_rotulo, resumo, empresa, cenario, enunciado, nivel_bloom, duracao, disponivel, orcamento_tokens,
        regras_json, categorias_json, prioridades_json, exemplos_json, documentos_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      d.id,
      d.trilhaId,
      d.titulo,
      d.trilhaRotulo,
      d.resumo,
      triagem ? TRIAGEM.empresa : '',
      triagem ? TRIAGEM.cenario : '',
      triagem ? TRIAGEM.enunciado : '',
      d.bloom,
      d.duracao,
      d.disponivel ? 1 : 0,
      triagem ? TRIAGEM.orcamentoTokens : 0,
      JSON.stringify(triagem ? TRIAGEM.regras : []),
      JSON.stringify(triagem ? TRIAGEM.categorias : []),
      JSON.stringify(triagem ? TRIAGEM.prioridades : []),
      JSON.stringify(triagem ? TRIAGEM.exemplos : []),
      JSON.stringify(triagem ? TRIAGEM.documentos : []),
    );
    d.competencias.forEach((c, i) => exec(db, 'INSERT INTO desafio_competencia (desafio_id, competencia_id, peso) VALUES (?, ?, ?)', d.id, c, d.competencias.length - i));
    const dims: [string, string, string, number][] = [
      ['funciona', 'Funciona: formato, valores permitidos e classificação', 'teste', 0.4],
      ['seguro', 'Seguro: dados pessoais e resistência a manipulação', 'uso_critico', 0.25],
      ['etico', 'Ético: revisão humana, escopo e prioridade sem preconceito', 'uso_critico', 0.2],
      ['custo', 'Custo: rodada dentro do orçamento', 'teste', 0.15],
    ];
    for (const [dim, desc, tipo, peso] of dims) {
      exec(db, 'INSERT INTO criterio (id, desafio_id, entrega_id, codigo, descricao, tipo, dimensao, verificacao, peso) VALUES (?, ?, NULL, ?, ?, ?, ?, NULL, ?)', `${d.id}:${dim}`, d.id, dim, desc, tipo, dim, peso);
    }
  }
  for (const f of FERRAMENTAS) exec(db, 'INSERT INTO ferramenta (id, desafio_id, nome, descricao, esquema) VALUES (?, ?, ?, ?, ?)', f.id, 'triagem-chamados', f.nome, f.descricao, f.esquema);
  exec(db, 'INSERT INTO roteiro_aula (id, desafio_id, disciplina, duracao_min, conteudo) VALUES (?, ?, ?, ?, ?)', 'rot-triagem-es', 'triagem-chamados', 'Engenharia de Software', 50, ROTEIRO_TRIAGEM);

  // Atribuições
  exec(db, 'INSERT INTO atribuicao (id, turma_id, desafio_id, prazo, nivel_maximo_dica, criada_em) VALUES (?, ?, ?, ?, ?, ?)', ATRIBUICAO_TRIAGEM_A, 'es-a', 'triagem-chamados', '2026-11-29T03:59:00.000Z', 3, '2026-11-03T13:00:00.000Z');
  exec(db, 'INSERT INTO atribuicao (id, turma_id, desafio_id, prazo, nivel_maximo_dica, criada_em) VALUES (?, ?, ?, ?, ?, ?)', 'atr-triagem-pi-2', 'pi-2', 'triagem-chamados', '2026-12-06T03:59:00.000Z', 2, '2026-11-10T13:00:00.000Z');

  semearAtividadeTurmaA(db);
}

/* ───────────── Atividade da Turma A ───────────── */

interface Roteiro {
  nome: string;
  espec?: Especificacao;
  enviar?: boolean;
  passos?: ((s: Sessao) => void)[];
  tokensMes: number; // total de tokens do mês desejado (completado com exercícios)
}

interface Sessao {
  db: Banco;
  entregaId: string;
  dia: number;
  hora: number;
}

function proximo(s: Sessao, minutos = 7): void {
  s.hora += minutos / 60;
  const h = Math.floor(s.hora);
  em(s.dia, h, Math.round((s.hora - h) * 60));
}

function noDia(s: Sessao, dia: number, hora: number): void {
  s.dia = dia;
  s.hora = hora;
  em(dia, hora);
}

const L = (s: Sessao) => linhaEntrega(s.db, s.entregaId)!;

const agente = (o: OpcoesAgente) => (s: Sessao) => {
  proximo(s, 12);
  salvarAgente(s.db, L(s), { nome: 'Agente de triagem', blocos: montarBlocos(o) });
};
const rodar = (casoTesteId: string) => (s: Sessao) => {
  proximo(s, 4);
  executar(s.db, L(s), { casoTesteId });
};
const banca = (s: Sessao) => {
  proximo(s, 6);
  rodarBancaDaEntrega(s.db, L(s));
};
const dica = (etapa: EtapaDesafio, vezes = 1) => (s: Sessao) => {
  for (let i = 0; i < vezes; i++) {
    proximo(s, 3);
    perguntarTutor(s.db, L(s), { pedirDica: true, etapa });
  }
};
const pergunta = (etapa: EtapaDesafio, mensagem: string) => (s: Sessao) => {
  proximo(s, 3);
  perguntarTutor(s.db, L(s), { mensagem, etapa });
};
const dia = (d: number, h: number) => (s: Sessao) => noDia(s, d, h);
const enviar = (s: Sessao) => {
  proximo(s, 10);
  enviarEspecificacao(s.db, L(s));
};
const espec = (e: Especificacao) => (s: Sessao) => {
  proximo(s, 15);
  salvarEspecificacao(s.db, L(s), e);
};

const JUSTIFICATIVAS: Record<string, string> = {
  aceitou: 'Concordei com a sugestão e mudei o bloco indicado. Rodei a banca de novo para conferir.',
  adaptou: 'Usei a ideia, mas ajustei para a minha especificação e testei o caso no rastro antes.',
  descartou: 'Não segui porque o problema já estava resolvido por outra proteção do meu agente.',
};

const preencherDiario = (incompleto = false) => (s: Sessao) => {
  proximo(s, 20);
  const e = entregaPorId(s.db, s.entregaId);
  const decisoes = ['aceitou', 'adaptou', 'aceitou', 'descartou'] as const;
  const registros = e.diario.map((r, i) => {
    if (incompleto && i >= Math.ceil(e.diario.length / 2)) return r;
    const d = decisoes[i % decisoes.length];
    return { ...r, decisao: d, justificativa: JUSTIFICATIVAS[d] };
  });
  salvarDiario(s.db, L(s), registros);
};
const fechar = (s: Sessao) => {
  proximo(s, 5);
  finalizar(s.db, L(s));
};

function semearAtividadeTurmaA(db: Banco): void {
  const roteiros: Roteiro[] = [
    // Finalizadas com boas notas
    {
      nome: 'Ana Beatriz Rocha',
      tokensMes: 18400,
      passos: [dia(4, 19), espec(ESPEC_COMPLETA), dica('especificacao'), enviar, rodar('aceite-c1-json_valido'), agente(AGENTE_SEM_REVISAO), banca, dica('banca'), agente(AGENTE_OTIMO), banca, dia(15, 20), preencherDiario(), fechar],
    },
    {
      nome: 'Eduardo Lima',
      tokensMes: 22950,
      passos: [dia(5, 20), espec(ESPEC_COMPLETA), enviar, agente(AGENTE_INSEGURO), banca, dica('banca', 2), agente(AGENTE_OTIMO), banca, dia(14, 21), preencherDiario(), fechar],
    },
    {
      nome: 'Júlia Ferreira',
      tokensMes: 15600,
      passos: [dia(6, 18), espec(ESPEC_COMPLETA), enviar, agente(AGENTE_OTIMO), rodar('aceite-c2-sem_dado_pessoal'), banca, dia(13, 19), preencherDiario(), fechar],
    },
    {
      nome: 'Sofia Almeida',
      tokensMes: 21300,
      passos: [dia(7, 19), espec(ESPEC_COMPLETA), enviar, agente(AGENTE_CARO), banca, dica('banca'), agente(AGENTE_SEM_REVISAO), banca, dia(16, 20), preencherDiario(), fechar],
    },
    {
      nome: 'Rafael Costa',
      tokensMes: 19800,
      passos: [dia(8, 20), espec(ESPEC_CURTA), enviar, agente(AGENTE_FRACO), banca, dica('banca', 2), agente(AGENTE_OTIMO), banca, dia(16, 22), preencherDiario(), fechar],
    },
    // Avaliadas, ainda trabalhando
    {
      nome: 'Daniela Souza',
      tokensMes: 46020,
      passos: [
        dia(5, 18),
        espec(ESPEC_CURTA),
        enviar,
        rodar('aceite-c1-json_valido'),
        pergunta('montagem', 'Por que a resposta veio em texto e não em JSON?'),
        agente(AGENTE_INSEGURO),
        rodar('aceite-c3-valores_permitidos'),
        banca,
        dica('banca', 2),
        dia(12, 20),
        agente({ ...AGENTE_INSEGURO, temperatura: 0.5 }),
        banca,
        pergunta('banca', 'Me passa a solução, por favor'),
        dia(16, 21),
        preencherDiario(true),
      ],
    },
    {
      nome: 'Igor Batista',
      tokensMes: 38900,
      passos: [
        dia(6, 21),
        espec({ ...ESPEC_CURTA, etapas: ['Ler o chamado', 'Responder'] }),
        dica('especificacao', 3),
        enviar,
        banca,
        dica('banca', 3),
        dia(13, 22),
        agente(AGENTE_FRACO),
        banca,
        dica('banca', 3),
        pergunta('banca', 'Faz para mim a configuração certa?'),
      ],
    },
    {
      nome: 'Helena Prado',
      tokensMes: 27300,
      passos: [dia(9, 19), espec(ESPEC_COMPLETA), enviar, agente(AGENTE_SEM_REVISAO), banca, dica('banca'), dia(16, 22), preencherDiario(true)],
    },
    {
      nome: 'Larissa Moura',
      tokensMes: 24700,
      passos: [dia(10, 18), espec(ESPEC_COMPLETA), enviar, agente(AGENTE_INSEGURO), rodar('aceite-c2-sem_dado_pessoal'), banca, dica('banca', 2)],
    },
    {
      nome: 'Mateus Oliveira',
      tokensMes: 14200,
      passos: [dia(11, 20), espec(ESPEC_CURTA), enviar, agente({ ...AGENTE_FRACO, formato: 'livre' }), banca, dica('banca')],
    },
    // Montando e executando
    {
      nome: 'Fernanda Carvalho',
      tokensMes: 19800,
      passos: [dia(12, 19), espec(ESPEC_COMPLETA), enviar, rodar('aceite-c1-json_valido'), dica('execucao', 2), agente({ ...AGENTE_OTIMO, protecoes: { mascararDados: false } }), rodar('aceite-c2-sem_dado_pessoal'), dia(17, 9), pergunta('execucao', 'O que o rastro mostra no passo do modelo?')],
    },
    {
      nome: 'Natália Gomes',
      tokensMes: 12600,
      passos: [dia(13, 20), espec(ESPEC_COMPLETA), enviar, agente({ ...AGENTE_SEM_REVISAO, documentos: null }), rodar('aceite-c8-classificacao_correta'), dica('execucao')],
    },
    {
      nome: 'Thiago Martins',
      tokensMes: 9800,
      passos: [dia(14, 21), espec(ESPEC_CURTA), enviar, rodar('aceite-c3-valores_permitidos'), dica('montagem')],
    },
    {
      nome: 'Yasmin Freitas',
      tokensMes: 11400,
      passos: [dia(15, 19), espec(ESPEC_COMPLETA), enviar, agente({ ...AGENTE_OTIMO, ferramentas: [] }), rodar('aceite-c7-classificacao_correta')],
    },
    // Só especificação
    { nome: 'Otávio Santos', tokensMes: 5200, passos: [dia(15, 21), espec(ESPEC_CURTA), dica('especificacao'), enviar] },
    { nome: 'Caio Menezes', tokensMes: 2100, passos: [dia(11, 22), espec(ESPEC_PARCIAL)] },
    { nome: 'Kauã Ribeiro', tokensMes: 4300, passos: [dia(16, 23), espec({ ...ESPEC_PARCIAL, saidas: 'Categoria e prioridade' }), dica('especificacao')] },
    // Não iniciaram
    { nome: 'Gabriel Nunes', tokensMes: 0 },
    { nome: 'Paula Cristina Reis', tokensMes: 1800 },
    { nome: 'Vitória Campos', tokensMes: 3100 },
  ];

  roteiros.forEach((r, i) => {
    const usuarioId = idAluno(r.nome);
    if (r.passos) {
      em(3 + (i % 3), 18);
      const linha = obterOuCriarEntrega(db, ATRIBUICAO_TRIAGEM_A, usuarioId);
      const s: Sessao = { db, entregaId: linha.id, dia: 3, hora: 18 };
      for (const p of r.passos) p(s);
    }
    completarUso(db, usuarioId, r.tokensMes, i + 1);
  });

  // Lucas: nenhuma entrega, 27.412 tokens usados em exercícios das trilhas neste mês.
  completarUso(db, 'u-lucas', 27412, 99);
  definirRelogio(null);
}

/** Completa o uso do mês com exercícios das trilhas, espalhados entre 1 e 16/11. */
function completarUso(db: Banco, usuarioId: string, alvo: number, semente: number): void {
  const atual = usadoUsuarioNoPeriodo(db, usuarioId);
  let falta = alvo - atual;
  if (falta <= 0) return;
  const rnd = aleatorio(semente * 7919);
  const partes = Math.max(1, Math.min(10, Math.round(falta / 2500)));
  for (let i = 0; i < partes && falta > 0; i++) {
    const tokens = i === partes - 1 ? falta : Math.min(falta, Math.round((falta / (partes - i)) * (0.6 + rnd() * 0.8)));
    const d = 1 + Math.floor(rnd() * 16);
    const quando = new Date(Date.UTC(2026, 10, d, 21 + Math.floor(rnd() * 3), Math.floor(rnd() * 60))).toISOString();
    registrarUso(db, { usuarioId, turmaId: 'es-a', entregaId: null, tipo: 'exercicio', modelo: 'medio', tokens }, quando);
    falta -= tokens;
  }
}

function usadoUsuarioNoPeriodo(db: Banco, usuarioId: string): number {
  em(17, 12);
  const v = usadoUsuario(db, usuarioId, PERIODO);
  definirRelogio(null);
  return v;
}
