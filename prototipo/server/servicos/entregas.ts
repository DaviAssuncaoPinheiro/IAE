/**
 * Regras da entrega do estudante (M3 a M7 e diário). Usado pelas rotas e pela semente.
 * Toda escrita passa por aqui; as rotas só tratam acesso e formato.
 */
import type {
  Agente,
  AtribuicaoResumo,
  Bloco,
  CasoTeste,
  CriterioAceite,
  Decisao,
  DesafioDetalhe,
  Entrega,
  EtapaDesafio,
  Especificacao,
  Execucao,
  ExecutarEntrada,
  MensagemTutor,
  RegistroDiario,
  ResultadoBanca,
  StatusEntrega,
  TipoVerificacao,
  TutorEntrada,
  TutorEstado,
  UsoIA,
  ValidacaoAgente,
} from '../../shared/contrato.ts';
import { exec, todos, transacao, um, type Banco } from '../db.ts';
import { erros } from '../http.ts';
import { blocosIniciais, normalizarBlocos } from '../motor/agente.ts';
import { rodarBanca } from '../motor/banca.ts';
import { chamadoDeTextoLivre, chamadoPorId, type Chamado } from '../motor/chamados.ts';
import { TOKENS_TUTOR } from '../motor/custo.ts';
import { executarAgente, type ResultadoMotor } from '../motor/executar.ts';
import type { Foco } from '../motor/focos.ts';
import { casoParaTela, gerarCasos, VERIFICACOES, type CasoInterno } from '../motor/testes.ts';
import { MENSAGEM_PEDIR_DICA, escolherFoco, responderTutor, type ContextoTutor } from '../motor/tutor.ts';
import { validarAgente } from '../motor/validar.ts';
import { agora, agoraIso } from '../tempo.ts';
import { registrarUso, usoIA, verificarCota } from './cota.ts';
import { novoId } from './ids.ts';

/* ───────────── Linhas do banco ───────────── */

export interface LinhaEntrega {
  id: string;
  atribuicao_id: string;
  estudante_id: string;
  status: StatusEntrega;
  especificacao_json: string;
  especificacao_enviada_em: string | null;
  especificacao_enviada_json: string | null;
  finalizada_em: string | null;
  criada_em: string;
  salvo_em: string;
}

interface LinhaAtribuicao {
  id: string;
  turma_id: string;
  turma_nome: string;
  desafio_id: string;
  desafio_titulo: string;
  prazo: string;
  nivel_maximo_dica: 1 | 2 | 3;
  criada_em: string;
}

interface LinhaExecucao {
  id: string;
  agente_versao: number;
  caso_teste_id: string | null;
  chamado_id: string | null;
  entrada: string;
  rastro_json: string;
  saida_json: string;
  diagnostico: string | null;
  tokens: number;
  custo: number;
  ms: number;
  passo_problema: number | null;
  criada_em: string;
}

export const ESPEC_VAZIA: Especificacao = { objetivo: '', entradas: '', saidas: '', regras: [], etapas: [], criterios: [], riscos: '' };

/* ───────────── Leitura ───────────── */

export function linhaEntrega(db: Banco, id: string): LinhaEntrega | null {
  return um<LinhaEntrega>(db, 'SELECT * FROM entrega WHERE id = ?', id);
}

const SQL_ATRIBUICAO = `SELECT a.*, t.nome AS turma_nome, d.titulo AS desafio_titulo
  FROM atribuicao a JOIN turma t ON t.id = a.turma_id JOIN desafio d ON d.id = a.desafio_id`;

function linhaAtribuicao(db: Banco, id: string): LinhaAtribuicao | null {
  return um<LinhaAtribuicao>(db, `${SQL_ATRIBUICAO} WHERE a.id = ?`, id);
}

export function atribuicaoResumo(l: LinhaAtribuicao): AtribuicaoResumo {
  return {
    id: l.id,
    turmaId: l.turma_id,
    turmaNome: l.turma_nome,
    desafioId: l.desafio_id,
    desafioTitulo: l.desafio_titulo,
    prazo: l.prazo,
    nivelMaximoDica: l.nivel_maximo_dica,
    criadaEm: l.criada_em,
  };
}

export function obterAtribuicao(db: Banco, id: string): AtribuicaoResumo | null {
  const l = linhaAtribuicao(db, id);
  return l ? atribuicaoResumo(l) : null;
}

export function listarAtribuicoes(db: Banco, turmaIds: string[]): AtribuicaoResumo[] {
  if (turmaIds.length === 0) return [];
  const marcas = turmaIds.map(() => '?').join(', ');
  return todos<LinhaAtribuicao>(db, `${SQL_ATRIBUICAO} WHERE a.turma_id IN (${marcas}) ORDER BY a.criada_em DESC, a.id`, ...turmaIds).map(atribuicaoResumo);
}

export function desafioDetalhe(db: Banco, id: string): DesafioDetalhe | null {
  const d = um<Record<string, string | number>>(db, 'SELECT * FROM desafio WHERE id = ?', id);
  if (!d) return null;
  const ferramentas = todos<{ id: string; nome: string; descricao: string; esquema: string }>(
    db,
    'SELECT id, nome, descricao, esquema FROM ferramenta WHERE desafio_id = ? ORDER BY rowid',
    id,
  );
  const competencias = todos<{ nome: string }>(
    db,
    'SELECT c.nome FROM desafio_competencia dc JOIN competencia c ON c.id = dc.competencia_id WHERE dc.desafio_id = ? ORDER BY dc.peso DESC, c.nome',
    id,
  ).map((c) => c.nome);
  return {
    id: String(d.id),
    titulo: String(d.titulo),
    trilha: String(d.trilha_rotulo),
    empresa: String(d.empresa),
    cenario: String(d.cenario),
    enunciado: String(d.enunciado),
    regras: JSON.parse(String(d.regras_json)),
    categorias: JSON.parse(String(d.categorias_json)),
    prioridades: JSON.parse(String(d.prioridades_json)),
    orcamentoTokens: Number(d.orcamento_tokens),
    exemplos: JSON.parse(String(d.exemplos_json)),
    ferramentas,
    documentos: JSON.parse(String(d.documentos_json)),
    competencias,
  };
}

function especificacaoDe(l: LinhaEntrega): Especificacao {
  return { ...ESPEC_VAZIA, ...(JSON.parse(l.especificacao_json) as Especificacao) };
}

interface LinhaAgente {
  id: string;
  versao: number;
  nome: string;
  configuracao_json: string;
  salvo_em: string;
}

function agenteAtual(db: Banco, entregaId: string): Agente | null {
  const a = um<LinhaAgente>(db, 'SELECT * FROM agente WHERE entrega_id = ? ORDER BY versao DESC LIMIT 1', entregaId);
  if (!a) return null;
  return { id: a.id, versao: a.versao, nome: a.nome, blocos: JSON.parse(a.configuracao_json) as Bloco[], salvoEm: a.salvo_em };
}

function casosInternos(db: Banco, entregaId: string): CasoInterno[] {
  return todos<{
    id: string;
    tipo: CasoTeste['tipo'];
    criterio_codigo: string | null;
    chamado_id: string | null;
    titulo: string;
    entrada: string;
    esperado: string;
    verificacao: TipoVerificacao;
    visivel: number;
  }>(
    db,
    `SELECT ct.*, c.codigo AS criterio_codigo FROM caso_teste ct LEFT JOIN criterio c ON c.id = ct.criterio_id
     WHERE ct.entrega_id = ? ORDER BY ct.ordem`,
    entregaId,
  ).map((r) => ({
    id: r.id,
    tipo: r.tipo,
    criterioId: r.criterio_codigo,
    titulo: r.titulo,
    entrada: r.entrada,
    esperado: r.esperado,
    verificacao: r.verificacao,
    visivel: r.visivel === 1,
    chamadoId: r.chamado_id,
  }));
}

function casosParaTela(internos: CasoInterno[]): CasoTeste[] {
  let ocultos = 0;
  return internos.map((c) => (c.visivel ? casoParaTela(c, 0) : casoParaTela(c, ++ocultos)));
}

function execucaoDe(r: LinhaExecucao): Execucao {
  return {
    id: r.id,
    agenteVersao: r.agente_versao,
    casoTesteId: r.caso_teste_id,
    entrada: r.entrada,
    passos: JSON.parse(r.rastro_json),
    saida: JSON.parse(r.saida_json),
    tokens: r.tokens,
    custo: r.custo,
    ms: r.ms,
    passoProblema: r.passo_problema,
    criadaEm: r.criada_em,
  };
}

function ultimaExecucaoLinha(db: Banco, entregaId: string): LinhaExecucao | null {
  return um<LinhaExecucao>(db, 'SELECT * FROM execucao WHERE entrega_id = ? AND banca_id IS NULL ORDER BY criada_em DESC, rowid DESC LIMIT 1', entregaId);
}

export function obterExecucao(db: Banco, entregaId: string, execucaoId: string): Execucao | null {
  const r = um<LinhaExecucao>(db, 'SELECT * FROM execucao WHERE id = ? AND entrega_id = ?', execucaoId, entregaId);
  return r ? execucaoDe(r) : null;
}

interface LinhaBanca {
  id: string;
  resultado_json: string;
  focos_json: string;
  nota_final: number;
  criada_em: string;
}

function ultimaBancaLinha(db: Banco, entregaId: string): LinhaBanca | null {
  return um<LinhaBanca>(db, 'SELECT * FROM banca WHERE entrega_id = ? ORDER BY criada_em DESC, rowid DESC LIMIT 1', entregaId);
}

export function ultimaBanca(db: Banco, entregaId: string): ResultadoBanca | null {
  const b = ultimaBancaLinha(db, entregaId);
  return b ? (JSON.parse(b.resultado_json) as ResultadoBanca) : null;
}

function diarioDe(db: Banco, entregaId: string): RegistroDiario[] {
  return todos<{ id: string; sugestao_ia: string; origem: string; decisao: Decisao | null; justificativa: string }>(
    db,
    'SELECT * FROM registro_diario WHERE entrega_id = ? ORDER BY seq',
    entregaId,
  ).map((r) => ({ id: r.id, sugestaoIa: r.sugestao_ia, origem: r.origem, decisao: r.decisao, justificativa: r.justificativa }));
}

export function montarEntrega(db: Banco, l: LinhaEntrega): Entrega {
  const atrib = linhaAtribuicao(db, l.atribuicao_id);
  if (!atrib) throw erros.naoEncontrado('Atribuição não encontrada.');
  const desafio = desafioDetalhe(db, atrib.desafio_id);
  if (!desafio) throw erros.naoEncontrado('Desafio não encontrado.');
  const enviada = !!l.especificacao_enviada_em;
  const banca = ultimaBanca(db, l.id);
  const ultima = ultimaExecucaoLinha(db, l.id);
  return {
    id: l.id,
    atribuicao: atribuicaoResumo(atrib),
    desafio,
    status: l.status,
    especificacao: especificacaoDe(l),
    especificacaoEnviadaEm: l.especificacao_enviada_em,
    especificacaoAlterada: !!l.especificacao_enviada_json && l.especificacao_enviada_json !== l.especificacao_json,
    casos: casosParaTela(casosInternos(db, l.id)),
    agente: agenteAtual(db, l.id),
    ultimaExecucao: ultima ? execucaoDe(ultima) : null,
    ultimaBanca: banca,
    diario: diarioDe(db, l.id),
    finalizadaEm: l.finalizada_em,
    salvoEm: l.salvo_em,
    liberadas: etapasLiberadas(enviada, !!banca),
  };
}

/** Etapas que o estudante já pode abrir. */
function etapasLiberadas(enviada: boolean, temBanca: boolean): Record<EtapaDesafio, boolean> {
  return { problema: true, especificacao: true, montagem: enviada, execucao: enviada, banca: enviada, diario: temBanca };
}

export function entregaPorId(db: Banco, id: string): Entrega {
  const l = linhaEntrega(db, id);
  if (!l) throw erros.naoEncontrado('Entrega não encontrada.');
  return montarEntrega(db, l);
}

/** Busca a entrega do estudante na atribuição; cria um rascunho se ainda não existir. */
export function obterOuCriarEntrega(db: Banco, atribuicaoId: string, estudanteId: string): LinhaEntrega {
  const existente = um<LinhaEntrega>(db, 'SELECT * FROM entrega WHERE atribuicao_id = ? AND estudante_id = ?', atribuicaoId, estudanteId);
  if (existente) return existente;
  const id = novoId('ent');
  const quando = agoraIso();
  exec(
    db,
    `INSERT INTO entrega (id, atribuicao_id, estudante_id, status, especificacao_json, criada_em, salvo_em)
     VALUES (?, ?, ?, 'rascunho', ?, ?, ?)`,
    id,
    atribuicaoId,
    estudanteId,
    JSON.stringify(ESPEC_VAZIA),
    quando,
    quando,
  );
  return linhaEntrega(db, id)!;
}

/* ───────────── Regras de etapa ───────────── */

function tocar(db: Banco, entregaId: string, status?: StatusEntrega): void {
  if (status) exec(db, 'UPDATE entrega SET status = ?, salvo_em = ? WHERE id = ?', status, agoraIso(), entregaId);
  else exec(db, 'UPDATE entrega SET salvo_em = ? WHERE id = ?', agoraIso(), entregaId);
}

/** A entrega aceita mudanças: não foi finalizada e o prazo não passou. */
export function exigirAberta(db: Banco, l: LinhaEntrega): LinhaAtribuicao {
  if (l.status === 'finalizada') throw erros.etapaBloqueada('Esta entrega já foi finalizada e não aceita mudanças.');
  const atrib = linhaAtribuicao(db, l.atribuicao_id);
  if (!atrib) throw erros.naoEncontrado('Atribuição não encontrada.');
  if (agora().getTime() > new Date(atrib.prazo).getTime()) throw erros.prazoEncerrado('O prazo deste desafio terminou. Fale com o professor.');
  return atrib;
}

function exigirEspecificacaoEnviada(l: LinhaEntrega, msg: string): void {
  if (!l.especificacao_enviada_em) throw erros.etapaBloqueada(msg);
}

/* ───────────── Especificação (M3) ───────────── */

function txt(v: unknown, max = 4000): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}
function lista(v: unknown, max = 30): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 500)).slice(0, max) : [];
}

export function normalizarEspecificacao(v: unknown): Especificacao {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw erros.invalido('Envie a especificação no formato esperado.');
  const o = v as Record<string, unknown>;
  const usados = new Set<string>();
  const criterios: CriterioAceite[] = (Array.isArray(o.criterios) ? o.criterios : []).slice(0, 20).map((c, i) => {
    const co = c && typeof c === 'object' ? (c as Record<string, unknown>) : {};
    let id = typeof co.id === 'string' && co.id.trim() ? co.id.trim().slice(0, 40) : `crit-${i + 1}`;
    while (usados.has(id)) id = `${id}-${i + 1}`;
    usados.add(id);
    return { id, texto: txt(co.texto, 500), verificacao: (typeof co.verificacao === 'string' ? co.verificacao : '') as TipoVerificacao };
  });
  return {
    objetivo: txt(o.objetivo),
    entradas: txt(o.entradas),
    saidas: txt(o.saidas),
    regras: lista(o.regras),
    etapas: lista(o.etapas),
    criterios,
    riscos: txt(o.riscos),
  };
}

/** Limite de texto da especificação inteira (somando todos os campos), em bytes. */
export const LIMITE_ESPECIFICACAO_BYTES = 20 * 1024;

/** Soma o texto de todos os campos de texto do corpo recebido, antes de qualquer corte. */
function bytesDeTexto(v: unknown): number {
  if (typeof v === 'string') return Buffer.byteLength(v, 'utf8');
  if (Array.isArray(v)) return v.reduce((t: number, x) => t + bytesDeTexto(x), 0);
  if (v && typeof v === 'object') return Object.values(v).reduce((t: number, x) => t + bytesDeTexto(x), 0);
  return 0;
}

export function salvarEspecificacao(db: Banco, l: LinhaEntrega, corpo: unknown): Entrega {
  exigirAberta(db, l);
  if (bytesDeTexto(corpo) > LIMITE_ESPECIFICACAO_BYTES) {
    throw erros.invalido('A especificação ficou grande demais (o limite é de cerca de 20 mil caracteres no total). Encurte alguns textos para salvar.');
  }
  const esp = normalizarEspecificacao(corpo);
  exec(db, 'UPDATE entrega SET especificacao_json = ?, salvo_em = ? WHERE id = ?', JSON.stringify(esp), agoraIso(), l.id);
  return entregaPorId(db, l.id);
}

/** Junta itens em português: "a", "a e b", "a, b e c". */
function juntar(itens: string[]): string {
  return itens.length <= 1 ? (itens[0] ?? '') : `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`;
}

/** Tudo o que falta para a especificação poder ser enviada. A tela do estudante repete esta regra. */
export function faltasEspecificacao(e: Especificacao): string[] {
  const faltas: string[] = [];
  if (e.objetivo.trim().length < 15) faltas.push('o objetivo (15 caracteres ou mais)');
  if (e.entradas.trim().length < 15) faltas.push('as entradas (15 caracteres ou mais)');
  if (e.saidas.trim().length < 15) faltas.push('as saídas (15 caracteres ou mais)');
  if (e.etapas.filter((x) => x.trim()).length < 2) faltas.push('pelo menos 2 passos');
  if (e.criterios.length < 2) faltas.push('pelo menos 2 critérios de aceite');
  const curtos = e.criterios.flatMap((c, i) => (c.texto.trim().length < 10 ? [i + 1] : []));
  if (curtos.length === 1) faltas.push(`o texto do critério ${curtos[0]} (10 caracteres ou mais)`);
  else if (curtos.length > 1) faltas.push(`o texto dos critérios ${juntar(curtos.map(String))} (10 caracteres ou mais cada)`);
  const semVerificacao = e.criterios.flatMap((c, i) => (VERIFICACOES.includes(c.verificacao) ? [] : [i + 1]));
  if (semVerificacao.length) faltas.push(`como verificar ${semVerificacao.length === 1 ? 'o critério' : 'os critérios'} ${juntar(semVerificacao.map(String))}`);
  return faltas;
}

function validarEspecificacao(e: Especificacao): void {
  const faltas = faltasEspecificacao(e);
  if (faltas.length) throw erros.invalido(`Para enviar, complete: ${juntar(faltas)}.`);
}

/** Envia a especificação: gera os casos de teste e cria o agente inicial (se ainda não existir). */
export function enviarEspecificacao(db: Banco, l: LinhaEntrega): Entrega {
  const atrib = exigirAberta(db, l);
  const esp = especificacaoDe(l);
  validarEspecificacao(esp);
  const desafio = desafioDetalhe(db, atrib.desafio_id)!;
  const jaTeveBanca = !!ultimaBancaLinha(db, l.id);
  const casos = gerarCasos(esp.criterios, jaTeveBanca, desafio.orcamentoTokens);
  const quando = agoraIso();
  transacao(db, () => {
    exec(db, 'DELETE FROM caso_teste WHERE entrega_id = ?', l.id);
    exec(db, 'DELETE FROM criterio WHERE entrega_id = ?', l.id);
    for (const c of esp.criterios) {
      exec(
        db,
        `INSERT INTO criterio (id, desafio_id, entrega_id, codigo, descricao, tipo, dimensao, verificacao, peso) VALUES (?, ?, ?, ?, ?, 'aceite', NULL, ?, 1)`,
        `${l.id}:${c.id}`,
        atrib.desafio_id,
        l.id,
        c.id,
        c.texto.trim(),
        c.verificacao,
      );
    }
    casos.forEach((c, i) => {
      exec(
        db,
        `INSERT INTO caso_teste (entrega_id, id, criterio_id, chamado_id, ordem, tipo, titulo, entrada, esperado, verificacao, visivel)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        l.id,
        c.id,
        c.criterioId ? `${l.id}:${c.criterioId}` : null,
        c.chamadoId,
        i + 1,
        c.tipo,
        c.titulo,
        c.entrada,
        c.esperado,
        c.verificacao,
        c.visivel ? 1 : 0,
      );
    });
    if (!agenteAtual(db, l.id)) {
      exec(
        db,
        'INSERT INTO agente (id, entrega_id, versao, nome, configuracao_json, salvo_em) VALUES (?, ?, 1, ?, ?, ?)',
        novoId('agt'),
        l.id,
        'Agente de triagem',
        JSON.stringify(blocosIniciais(esp.etapas)),
        quando,
      );
    }
    const status: StatusEntrega = l.status === 'rascunho' ? 'especificacao_enviada' : l.status;
    exec(
      db,
      'UPDATE entrega SET status = ?, especificacao_enviada_em = ?, especificacao_enviada_json = especificacao_json, salvo_em = ? WHERE id = ?',
      status,
      quando,
      quando,
      l.id,
    );
  });
  return entregaPorId(db, l.id);
}

/* ───────────── Agente (M4) ───────────── */

export function salvarAgente(db: Banco, l: LinhaEntrega, corpo: unknown): Entrega {
  exigirAberta(db, l);
  exigirEspecificacaoEnviada(l, 'Envie a especificação antes de montar o agente.');
  if (!corpo || typeof corpo !== 'object') throw erros.invalido('Envie o nome e os blocos do agente.');
  const o = corpo as Record<string, unknown>;
  let blocos: Bloco[];
  try {
    blocos = normalizarBlocos(o.blocos);
  } catch (e) {
    throw erros.invalido((e as Error).message);
  }
  const atual = agenteAtual(db, l.id);
  const nome = typeof o.nome === 'string' && o.nome.trim() ? o.nome.trim().slice(0, 80) : (atual?.nome ?? 'Agente de triagem');
  const quando = agoraIso();
  transacao(db, () => {
    const mudouBlocos = !atual || JSON.stringify(atual.blocos) !== JSON.stringify(blocos);
    // Salvamento automático: versão recente (menos de 60 s) e ainda não usada em execução ou banca
    // é atualizada no lugar, para não criar uma versão a cada tecla.
    const recente =
      !!atual &&
      agora().getTime() - new Date(atual.salvoEm).getTime() < 60_000 &&
      !um(db, 'SELECT 1 FROM execucao WHERE entrega_id = ? AND agente_versao = ? LIMIT 1', l.id, atual.versao) &&
      !um(db, 'SELECT 1 FROM banca WHERE entrega_id = ? AND agente_versao = ? LIMIT 1', l.id, atual.versao);
    if (mudouBlocos && atual && recente && atual.versao > 1) {
      exec(db, 'UPDATE agente SET configuracao_json = ?, nome = ?, salvo_em = ? WHERE id = ?', JSON.stringify(blocos), nome, quando, atual.id);
    } else if (mudouBlocos) {
      exec(
        db,
        'INSERT INTO agente (id, entrega_id, versao, nome, configuracao_json, salvo_em) VALUES (?, ?, ?, ?, ?, ?)',
        novoId('agt'),
        l.id,
        (atual?.versao ?? 0) + 1,
        nome,
        JSON.stringify(blocos),
        quando,
      );
    } else if (atual && atual.nome !== nome) {
      exec(db, 'UPDATE agente SET nome = ? WHERE id = ?', nome, atual.id);
    }
    const podeRodar = validarAgente(blocos, especificacaoDe(l)).podeRodar;
    let status = l.status;
    if (status === 'especificacao_enviada' && podeRodar) status = 'agente_pronto';
    else if (status === 'agente_pronto' && !podeRodar) status = 'especificacao_enviada';
    tocar(db, l.id, status);
  });
  return entregaPorId(db, l.id);
}

export function validarAgenteDaEntrega(db: Banco, l: LinhaEntrega): ValidacaoAgente {
  exigirEspecificacaoEnviada(l, 'Envie a especificação antes de montar o agente.');
  const ag = agenteAtual(db, l.id);
  if (!ag) throw erros.etapaBloqueada('O agente ainda não foi criado.');
  return validarAgente(ag.blocos, especificacaoDe(l));
}

function agentePronto(db: Banco, l: LinhaEntrega): Agente {
  exigirEspecificacaoEnviada(l, 'Envie a especificação antes de rodar o agente.');
  const ag = agenteAtual(db, l.id);
  if (!ag) throw erros.etapaBloqueada('O agente ainda não foi criado.');
  const v = validarAgente(ag.blocos, especificacaoDe(l));
  if (!v.podeRodar) {
    const erro = v.problemas.find((p) => p.gravidade === 'erro');
    throw erros.etapaBloqueada(`Corrija o agente antes de rodar. ${erro?.texto ?? ''}`.trim());
  }
  return ag;
}

/* ───────────── Execução (M5) ───────────── */

function gravarExecucao(db: Banco, entregaId: string, versao: number, r: ResultadoMotor, id: string, casoId: string | null, bancaId: string | null, quando: string): void {
  exec(
    db,
    `INSERT INTO execucao (id, entrega_id, agente_versao, caso_teste_id, chamado_id, banca_id, entrada, rastro_json, saida_json, diagnostico, tokens, custo, ms, passo_problema, criada_em)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    entregaId,
    versao,
    casoId,
    r.chamadoId === 'livre' ? null : r.chamadoId,
    bancaId,
    r.entrada,
    JSON.stringify(r.passos),
    JSON.stringify(r.saida),
    r.diagnostico,
    r.tokens,
    r.custo,
    r.ms,
    r.passoProblema,
    quando,
  );
}

export function executar(db: Banco, l: LinhaEntrega, corpo: unknown): { execucao: Execucao; uso: UsoIA } {
  const atrib = exigirAberta(db, l);
  const ag = agentePronto(db, l);
  const e = (corpo && typeof corpo === 'object' ? corpo : {}) as ExecutarEntrada;
  let chamado: Chamado;
  let casoId: string | null = null;
  if (typeof e.casoTesteId === 'string' && e.casoTesteId) {
    const caso = casosInternos(db, l.id).find((c) => c.id === e.casoTesteId);
    if (!caso) throw erros.naoEncontrado('Caso de teste não encontrado.');
    if (!caso.visivel) throw erros.etapaBloqueada('Este caso fica escondido até a primeira banca.');
    if (!caso.chamadoId) throw erros.invalido('Este caso mede a banca inteira. Rode a banca para ver o resultado.');
    chamado = chamadoPorId(caso.chamadoId)!;
    casoId = caso.id;
  } else if (typeof e.entradaLivre === 'string' && e.entradaLivre.trim()) {
    if (e.entradaLivre.length > 2000) throw erros.invalido('O chamado pode ter no máximo 2.000 caracteres.');
    chamado = chamadoDeTextoLivre(e.entradaLivre.trim());
  } else {
    throw erros.invalido('Escolha um caso de teste ou escreva um chamado para testar.');
  }
  let r: ResultadoMotor;
  try {
    r = executarAgente(ag.blocos, chamado);
  } catch (err) {
    // Falha do motor: nada é descontado da cota.
    throw erros.etapaBloqueada((err as Error).message);
  }
  verificarCota(db, l.estudante_id, atrib.turma_id, r.tokens);
  const id = novoId('exe');
  const quando = agoraIso();
  transacao(db, () => {
    gravarExecucao(db, l.id, ag.versao, r, id, casoId, null, quando);
    registrarUso(db, { usuarioId: l.estudante_id, turmaId: atrib.turma_id, entregaId: l.id, tipo: 'execucao', modelo: r.modelo, tokens: r.tokens, custo: r.custo }, quando);
    tocar(db, l.id);
  });
  return { execucao: obterExecucao(db, l.id, id)!, uso: usoIA(db, l.estudante_id, atrib.turma_id) };
}

/* ───────────── Diário ───────────── */

function adicionarSugestao(db: Banco, entregaId: string, origem: string, texto: string, quando: string): void {
  const existe = um(db, 'SELECT id FROM registro_diario WHERE entrega_id = ? AND origem = ? AND sugestao_ia = ?', entregaId, origem, texto);
  if (existe) return;
  const seq = (um<{ s: number }>(db, 'SELECT COALESCE(MAX(seq), 0) AS s FROM registro_diario WHERE entrega_id = ?', entregaId)?.s ?? 0) + 1;
  exec(
    db,
    'INSERT INTO registro_diario (id, entrega_id, sugestao_ia, origem, decisao, justificativa, criado_em, seq) VALUES (?, ?, ?, ?, NULL, ?, ?, ?)',
    novoId('dia'),
    entregaId,
    texto,
    origem,
    '',
    quando,
    seq,
  );
}

export function salvarDiario(db: Banco, l: LinhaEntrega, corpo: unknown): Entrega {
  exigirAberta(db, l);
  if (!Array.isArray(corpo)) throw erros.invalido('Envie a lista de registros do diário.');
  const ids = new Set(diarioDe(db, l.id).map((r) => r.id));
  transacao(db, () => {
    for (const item of corpo) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Partial<RegistroDiario>;
      if (typeof r.id !== 'string' || !ids.has(r.id)) continue;
      const decisao = r.decisao === 'aceitou' || r.decisao === 'adaptou' || r.decisao === 'descartou' ? r.decisao : null;
      const just = typeof r.justificativa === 'string' ? r.justificativa.slice(0, 2000) : '';
      exec(db, 'UPDATE registro_diario SET decisao = ?, justificativa = ? WHERE id = ? AND entrega_id = ?', decisao, just, r.id, l.id);
    }
    tocar(db, l.id);
  });
  return entregaPorId(db, l.id);
}

export function finalizar(db: Banco, l: LinhaEntrega): Entrega {
  exigirAberta(db, l);
  if (!ultimaBancaLinha(db, l.id)) throw erros.etapaBloqueada('Rode a banca de testes antes de finalizar.');
  const incompletos = diarioDe(db, l.id).filter((r) => !r.decisao || r.justificativa.trim().length < 20);
  if (incompletos.length > 0) {
    throw erros.invalido(
      `Complete o diário: ${incompletos.length === 1 ? 'falta 1 sugestão' : `faltam ${incompletos.length} sugestões`} com decisão e justificativa de pelo menos 20 caracteres.`,
    );
  }
  const quando = agoraIso();
  exec(db, "UPDATE entrega SET status = 'finalizada', finalizada_em = ?, salvo_em = ? WHERE id = ?", quando, quando, l.id);
  return entregaPorId(db, l.id);
}

/* ───────────── Banca (M6) ───────────── */

export function rodarBancaDaEntrega(db: Banco, l: LinhaEntrega): { banca: ResultadoBanca; uso: UsoIA; entrega: Entrega } {
  const atrib = exigirAberta(db, l);
  const ag = agentePronto(db, l);
  const desafio = desafioDetalhe(db, atrib.desafio_id)!;
  const casos = casosInternos(db, l.id);
  if (casos.length === 0) throw erros.etapaBloqueada('Envie a especificação para gerar os casos de teste.');
  const r = rodarBanca(ag.blocos, casos, desafio.orcamentoTokens, () => novoId('exe'));
  verificarCota(db, l.estudante_id, atrib.turma_id, r.tokens);

  const bancaId = novoId('ban');
  const quando = agoraIso();
  const banca: ResultadoBanca = {
    id: bancaId,
    agenteVersao: ag.versao,
    notas: r.notas,
    notaFinal: r.notaFinal,
    tokens: r.tokens,
    custo: r.custo,
    casos: r.casos,
    melhorar: r.melhorar,
    criadaEm: quando,
  };
  transacao(db, () => {
    exec(
      db,
      'INSERT INTO banca (id, entrega_id, agente_versao, resultado_json, nota_final, tokens, custo, focos_json, criada_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      bancaId,
      l.id,
      ag.versao,
      JSON.stringify(banca),
      r.notaFinal,
      r.tokens,
      r.custo,
      JSON.stringify(r.focosFalha),
      quando,
    );
    for (const ex of r.execucoes) {
      const casoId = casos.find((c) => c.chamadoId === ex.chamadoId)?.id ?? null;
      gravarExecucao(db, l.id, ag.versao, ex, ex.id, casoId, bancaId, quando);
      registrarUso(db, { usuarioId: l.estudante_id, turmaId: atrib.turma_id, entregaId: l.id, tipo: 'banca', modelo: ex.modelo, tokens: ex.tokens, custo: ex.custo }, quando);
    }
    for (const c of r.casos) {
      exec(
        db,
        `INSERT INTO resultado_criterio (banca_id, entrega_id, criterio_id, caso_teste_id, verificacao, atendido, avaliador, comentario)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        bancaId,
        l.id,
        `${atrib.desafio_id}:${c.dimensao}`,
        c.casoTesteId,
        c.verificacao,
        c.aprovado ? 1 : 0,
        c.avaliador,
        c.motivo,
      );
    }
    exec(db, 'UPDATE caso_teste SET visivel = 1 WHERE entrega_id = ?', l.id);
    for (const s of r.sugestoesDiario) adicionarSugestao(db, l.id, s.origem, s.texto, quando);
    tocar(db, l.id, 'avaliada');
  });
  return { banca, uso: usoIA(db, l.estudante_id, atrib.turma_id), entrega: entregaPorId(db, l.id) };
}

/* ───────────── Tutor (M7) ───────────── */

export const ETAPAS: EtapaDesafio[] = ['problema', 'especificacao', 'montagem', 'execucao', 'banca', 'diario'];

function etapaPadrao(status: StatusEntrega): EtapaDesafio {
  if (status === 'rascunho') return 'especificacao';
  if (status === 'especificacao_enviada') return 'montagem';
  if (status === 'agente_pronto') return 'execucao';
  return 'banca';
}

function contextoTutor(db: Banco, l: LinhaEntrega, etapa: EtapaDesafio): ContextoTutor {
  const esp = especificacaoDe(l);
  const b = ultimaBancaLinha(db, l.id);
  const ex = ultimaExecucaoLinha(db, l.id);
  const ag = agenteAtual(db, l.id);
  return {
    etapa,
    especificacao: esp,
    especificacaoEnviada: !!l.especificacao_enviada_em,
    focosFalhaBanca: b ? (JSON.parse(b.focos_json) as Foco[]) : null,
    diagnosticoExecucao: ex && ex.diagnostico ? { verificacao: ex.diagnostico as TipoVerificacao, chamadoId: ex.chamado_id } : null,
    validacao: ag ? validarAgente(ag.blocos, esp) : null,
  };
}

function dicasDoFoco(db: Banco, entregaId: string, foco: Foco): number {
  return um<{ n: number }>(db, "SELECT COUNT(*) AS n FROM interacao_tutor WHERE entrega_id = ? AND autor = 'tutor' AND foco = ? AND nivel_dica IS NOT NULL", entregaId, foco)?.n ?? 0;
}

export function estadoTutor(db: Banco, l: LinhaEntrega, etapaPedida?: string | null): TutorEstado {
  const atrib = linhaAtribuicao(db, l.atribuicao_id)!;
  const etapa = ETAPAS.includes(etapaPedida as EtapaDesafio) ? (etapaPedida as EtapaDesafio) : etapaPadrao(l.status);
  const mensagens = todos<{ id: string; autor: 'estudante' | 'tutor'; texto: string; nivel_dica: 1 | 2 | 3 | null; recusa: number; etapa: EtapaDesafio; tokens: number; criada_em: string }>(
    db,
    'SELECT * FROM interacao_tutor WHERE entrega_id = ? ORDER BY seq',
    l.id,
  ).map(
    (m): MensagemTutor => ({ id: m.id, autor: m.autor, texto: m.texto, nivel: m.nivel_dica, recusa: m.recusa === 1, etapa: m.etapa, tokens: m.tokens, criadaEm: m.criada_em }),
  );
  const foco = escolherFoco(contextoTutor(db, l, etapa));
  const usados = dicasDoFoco(db, l.id, foco);
  const max = atrib.nivel_maximo_dica;
  return {
    mensagens,
    dicasUsadas: mensagens.filter((m) => m.autor === 'tutor' && m.nivel !== null).length,
    nivelMaximo: max,
    proximoNivel: usados < max ? ((usados + 1) as 1 | 2 | 3) : null,
  };
}

export const MENSAGEM_DICAS_ESGOTADAS = 'Você já usou as dicas liberadas. Leve a dúvida para a aula ou para a monitoria.';

export function perguntarTutor(db: Banco, l: LinhaEntrega, corpo: unknown): { estado: TutorEstado; uso: UsoIA } {
  const atrib = exigirAberta(db, l);
  const e = (corpo && typeof corpo === 'object' ? corpo : {}) as TutorEntrada;
  if (!ETAPAS.includes(e.etapa)) throw erros.invalido('Informe em qual etapa do desafio você está.');
  if (!etapasLiberadas(!!l.especificacao_enviada_em, !!ultimaBancaLinha(db, l.id))[e.etapa]) {
    throw erros.etapaBloqueada('Esta etapa ainda está bloqueada. O tutor ajuda nas etapas que você já abriu.');
  }
  const pedirDica = e.pedirDica === true;
  const mensagem = typeof e.mensagem === 'string' ? e.mensagem.trim().slice(0, 1000) : '';
  if (!pedirDica && !mensagem) throw erros.invalido('Escreva uma pergunta ou peça uma dica.');

  const foco = escolherFoco(contextoTutor(db, l, e.etapa));
  const bruta = responderTutor(foco, { pedirDica, mensagem }, dicasDoFoco(db, l.id, foco), atrib.nivel_maximo_dica);
  // Dicas esgotadas: mesma frase que a tela mostra. Não existe canal de mensagens, então não sugere um.
  const resp = pedirDica && bruta.nivel === null && !bruta.cobrar ? { ...bruta, texto: MENSAGEM_DICAS_ESGOTADAS } : bruta;
  if (resp.cobrar) verificarCota(db, l.estudante_id, atrib.turma_id, TOKENS_TUTOR);

  const quando = agoraIso();
  transacao(db, () => {
    const seq = um<{ s: number }>(db, 'SELECT COALESCE(MAX(seq), 0) AS s FROM interacao_tutor WHERE entrega_id = ?', l.id)?.s ?? 0;
    const inserir = (autor: 'estudante' | 'tutor', texto: string, nivel: number | null, recusa: boolean, tokens: number, s: number) =>
      exec(
        db,
        'INSERT INTO interacao_tutor (id, entrega_id, autor, texto, nivel_dica, recusa, etapa, foco, tokens, criada_em, seq) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        novoId('msg'),
        l.id,
        autor,
        texto,
        nivel,
        recusa ? 1 : 0,
        e.etapa,
        foco,
        tokens,
        quando,
        s,
      );
    inserir('estudante', pedirDica ? MENSAGEM_PEDIR_DICA : mensagem, null, false, 0, seq + 1);
    inserir('tutor', resp.texto, resp.nivel, resp.recusa, resp.cobrar ? TOKENS_TUTOR : 0, seq + 2);
    if (resp.cobrar) registrarUso(db, { usuarioId: l.estudante_id, turmaId: atrib.turma_id, entregaId: l.id, tipo: 'tutor', modelo: 'medio', tokens: TOKENS_TUTOR }, quando);
    if (resp.nivel) adicionarSugestao(db, l.id, `Tutor · nível ${resp.nivel}`, resp.texto, quando);
    tocar(db, l.id);
  });
  return { estado: estadoTutor(db, l, e.etapa), uso: usoIA(db, l.estudante_id, atrib.turma_id) };
}
