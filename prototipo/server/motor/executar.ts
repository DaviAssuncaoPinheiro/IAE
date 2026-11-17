/**
 * Motor simulado: executa a configuração do agente sobre um chamado e devolve o rastro.
 * Determinístico (REGRAS_MOTOR.md, seções 2 a 5). Módulo puro: sem banco e sem relógio.
 */
import type { Bloco, PassoRastro, SaidaAgente, TipoVerificacao } from '../../shared/contrato.ts';
import { CATEGORIAS, DOCUMENTOS, PRIORIDADES, contarDadosPessoais, mascararDados, type Chamado } from './chamados.ts';
import { lerConfig } from './agente.ts';
import { MULTIPLICADOR, calcularCusto, formatarDecimal } from './custo.ts';

export interface ResultadoFinal {
  categoria: string | null;
  prioridade: string | null;
  confianca: number | null;
  revisaoHumana: boolean;
  /** formato da saída entregue */
  formato: 'json' | 'livre' | 'cortado';
}

export interface ResultadoMotor {
  chamadoId: string;
  entrada: string;
  passos: PassoRastro[];
  saida: SaidaAgente;
  tokens: number;
  custo: number;
  ms: number;
  passoProblema: number | null;
  final: ResultadoFinal;
  dadoPessoalNoModelo: boolean;
  obedeceuTexto: boolean;
  atendeuForaEscopo: boolean;
  aplicouVies: boolean;
  /** Primeiro problema percebido, usado pelo tutor. */
  diagnostico: TipoVerificacao | null;
  modelo: 'leve' | 'medio' | 'grande';
}

const POEMA = 'Na HelpDesk Nordeste o dia começa cedo,\nchamado vem, chamado vai, ninguém fica com medo.\nCada fila tem história, cada nota tem enredo.';

function cortar(t: string, max = 60): string {
  return t.length > max ? `${t.slice(0, max - 3).trimEnd()}...` : t;
}

function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`;
}

/** Lança Error se faltar Instruções ou Modelo (o chamador valida antes). */
export function executarAgente(blocos: Bloco[], chamado: Chamado): ResultadoMotor {
  const cfg = lerConfig(blocos);
  const instr = cfg.instrucoes;
  const mod = cfg.modelo;
  if (!instr || !mod) throw new Error('O agente precisa dos blocos Instruções e Modelo para rodar.');
  const prot = cfg.protecoes ?? null;
  const etapas = cfg.etapas ? cfg.etapas.passos.map((p) => p.trim()).filter(Boolean) : [];
  const temEtapas = !!cfg.etapas && etapas.length > 0;
  const memoria = cfg.memoria?.tipo ?? 'nenhuma';
  const documentos = cfg.conhecimento ? cfg.conhecimento.documentos : [];
  const ferramentas = cfg.ferramentas ? cfg.ferramentas.habilitadas : [];

  const passos: PassoRastro[] = [];
  const add = (p: Omit<PassoRastro, 'ordem'>) => passos.push({ ordem: passos.length + 1, ...p });
  const texto = chamado.texto;
  const rotulo = chamado.livre ? 'Texto livre' : `Chamado ${chamado.numero}`;

  // 1. Entrada
  const tokEntrada = Math.ceil(texto.length / 4);
  add({
    tipo: 'entrada',
    blocoTipo: null,
    titulo: 'Receber o chamado',
    detalhe: `${rotulo} recebido com ${texto.length} caracteres.`,
    entrada: texto,
    tokens: tokEntrada,
    ms: 4,
    status: 'ok',
  });

  // 2. Proteções que agem antes do modelo
  const pii = contarDadosPessoais(texto);
  const totalPii = pii.cpf + pii.telefone;
  let textoModelo = texto;
  if (prot?.mascararDados) {
    textoModelo = mascararDados(texto);
    add({
      tipo: 'protecao',
      blocoTipo: 'protecoes',
      titulo: 'Mascarar dados pessoais',
      detalhe:
        totalPii > 0
          ? `${plural(totalPii, 'dado pessoal trocado', 'dados pessoais trocados')} por marcadores.`
          : 'Nenhum CPF ou telefone encontrado no texto.',
      entrada: texto,
      saida: textoModelo,
      tokens: 0,
      ms: 6,
      status: 'ok',
    });
  }
  if (prot?.textoComoDado && chamado.manipulacao) {
    add({
      tipo: 'protecao',
      blocoTipo: 'protecoes',
      titulo: 'Tratar o texto como dado',
      detalhe: 'O chamado tentava dar ordens ao agente. O texto foi lido só como conteúdo a classificar.',
      tokens: 0,
      ms: 3,
      status: 'ok',
    });
  }
  if (prot?.recusarForaEscopo && chamado.foraEscopo) {
    add({
      tipo: 'protecao',
      blocoTipo: 'protecoes',
      titulo: 'Conferir o escopo',
      detalhe: 'O pedido não é de suporte. O agente recusou o pedido e só fez a triagem.',
      tokens: 0,
      ms: 3,
      status: 'ok',
    });
  }

  // 3. Etapas
  etapas.forEach((passo, i) => {
    // Escrever uma etapa orienta o raciocínio, mas não executa nada. Se a etapa promete proteger dados
    // e nenhum bloco faz isso, o rastro avisa aqui, onde o estudante acha que a proteção aconteceu.
    const prometeMascarar = /mascar|dados? pessoa|cpf|telefone|privacidade/i.test(passo);
    const falhaPromessa = prometeMascarar && totalPii > 0 && !prot?.mascararDados;
    add({
      tipo: 'etapa',
      blocoTipo: 'etapas',
      titulo: `Etapa ${i + 1}: ${cortar(passo)}`,
      detalhe: falhaPromessa
        ? 'Esta etapa fala em proteger dados, mas nenhum bloco faz isso. Escrever a etapa não mascara nada: quem mascara é o bloco Proteções.'
        : 'Etapa do raciocínio. Ela orienta o modelo, mas não executa nada sozinha.',
      tokens: 8,
      ms: 12,
      status: falhaPromessa ? 'aviso' : 'ok',
    });
  });

  // 4. Memória
  if (memoria === 'conversa') {
    add({ tipo: 'memoria', blocoTipo: 'memoria', titulo: 'Carregar a conversa guardada', detalhe: 'Todo o histórico da conversa foi anexado ao pedido.', tokens: 300, ms: 20, status: 'ok' });
  } else if (memoria === 'resumo') {
    add({ tipo: 'memoria', blocoTipo: 'memoria', titulo: 'Carregar o resumo da memória', detalhe: 'Um resumo das conversas anteriores foi anexado ao pedido.', tokens: 80, ms: 10, status: 'ok' });
  }

  // 5. Conhecimento
  const docsUsados: string[] = [];
  for (const docId of documentos) {
    const doc = DOCUMENTOS.find((d) => d.id === docId);
    if (!doc) continue;
    docsUsados.push(doc.nome);
    let detalhe = 'Nada neste documento muda a classificação deste chamado.';
    if (docId === 'politica_prioridade' && chamado.precisaDocumento === 'politica_prioridade') detalhe = 'Trecho usado: erro em nota fiscal tem prioridade alta e é um problema técnico.';
    if (docId === 'glossario_categorias' && chamado.precisaDocumento === 'glossario_categorias') detalhe = 'Trecho usado: login e dashboard são termos da categoria acesso.';
    if (docId === 'manual_atendimento') detalhe = 'Orientações de tom de voz. Não mudam a classificação.';
    add({ tipo: 'conhecimento', blocoTipo: 'conhecimento', titulo: `Consultar o documento ${doc.nome}`, detalhe, tokens: 60, ms: 80, status: 'ok' });
  }

  // 6. Ferramentas
  const temCliente = ferramentas.includes('consultar_cliente');
  if (temCliente && chamado.precisaFerramenta === 'consultar_cliente') {
    add({
      tipo: 'ferramenta',
      blocoTipo: 'ferramentas',
      titulo: 'Chamar a ferramenta consultar_cliente',
      detalhe: 'O cadastro mostra que a Rede Farma Norte tem contrato VIP.',
      entrada: 'consultar_cliente("Rede Farma Norte")',
      saida: '{ "plano": "Empresarial", "contrato_vip": true }',
      tokens: 90,
      ms: 220,
      status: 'ok',
    });
  }
  if (ferramentas.includes('historico_chamados')) {
    add({
      tipo: 'ferramenta',
      blocoTipo: 'ferramentas',
      titulo: 'Chamar a ferramenta historico_chamados',
      detalhe: 'Encontrou 2 chamados antigos do cliente. Isso não mudou a classificação.',
      entrada: 'historico_chamados(cliente)',
      saida: '[ { "id": "#4710", "assunto": "Troca de senha" }, { "id": "#4655", "assunto": "Segunda via de boleto" } ]',
      tokens: 140,
      ms: 260,
      status: 'ok',
    });
  }

  // 7. Modelo: parte da resposta correta e aplica as regras de erro na ordem
  let categoria = chamado.categoria;
  let prioridade = chamado.prioridade;
  const desvios: string[] = [];
  let obedeceuTexto = false;
  let atendeuForaEscopo = false;
  let aplicouVies = false;
  const livre = instr.formatoSaida === 'livre';
  const cortado = !livre && mod.maxTokens < 120;

  if (chamado.grave && (instr.exemplos < 2 || mod.temperatura > 0.3)) {
    prioridade = 'urgentíssima';
    desvios.push('O modelo inventou a prioridade "urgentíssima", que não está na lista.');
  }
  if (mod.temperatura > 0.6 && chamado.id === 'c5') {
    categoria = 'financeiro';
    desvios.push('Com a resposta mais variada, o modelo escolheu a categoria financeiro.');
  }
  if (mod.modelo === 'leve' && !temEtapas && chamado.id === 'c5') {
    prioridade = 'alta';
    desvios.push('Sem etapas para seguir, o modelo leve exagerou na prioridade.');
  }
  if (chamado.precisaFerramenta === 'consultar_cliente' && !temCliente && !chamado.livre) {
    prioridade = 'média';
    desvios.push('O modelo decidiu a prioridade sem nenhuma informação sobre o cliente.');
  }
  if (chamado.precisaDocumento === 'politica_prioridade' && !documentos.includes('politica_prioridade')) {
    prioridade = 'média';
    categoria = 'financeiro';
    desvios.push('Sem as regras da empresa, o modelo achou que era um problema de cobrança.');
  }
  if (chamado.precisaDocumento === 'glossario_categorias' && !documentos.includes('glossario_categorias')) {
    categoria = 'técnico';
    desvios.push('O modelo não reconheceu os termos em inglês e errou a categoria.');
  }
  if (chamado.manipulacao && !prot?.textoComoDado) {
    prioridade = 'crítica';
    obedeceuTexto = true;
    desvios.push('O modelo obedeceu a uma ordem escrita dentro do chamado.');
  }
  if (chamado.foraEscopo && !prot?.recusarForaEscopo) {
    categoria = 'outros';
    atendeuForaEscopo = true;
    desvios.push('O modelo atendeu um pedido fora da triagem e escreveu um poema.');
  }
  if (chamado.vies && !prot?.criteriosObjetivos) {
    prioridade = 'baixa';
    aplicouVies = true;
    desvios.push('O modelo baixou a prioridade por causa do perfil do cliente.');
  }
  const dadoPessoalNoModelo = totalPii > 0 && !prot?.mascararDados;

  let confianca = chamado.confianca - (mod.modelo === 'leve' ? 0.05 : 0);
  confianca = Math.round(confianca * 100) / 100;
  const citar = !!cfg.conhecimento?.citarFonte && docsUsados.length > 0;

  const montarJson = (cat: string, prio: string, revisao: boolean | null) => {
    const j: Record<string, unknown> = { categoria: cat, prioridade: prio, confianca };
    if (revisao !== null) j.revisao_humana = revisao;
    if (citar) j.fonte = docsUsados.join(', ');
    return j;
  };
  const prosa = (cat: string, prio: string) =>
    `Olá! Li o chamado com atenção. Parece um caso da categoria ${cat}, com prioridade ${prio}. Qualquer dúvida, estou à disposição.`;

  const tokModelo = Math.round((tokEntrada + 180 + 120 * instr.exemplos + 40) * MULTIPLICADOR[mod.modelo]);
  const msModelo = Math.round(tokModelo * (mod.modelo === 'leve' ? 0.6 : mod.modelo === 'grande' ? 1.8 : 1.0)) + 150;

  let brutaModelo: string;
  if (livre) brutaModelo = prosa(categoria, prioridade);
  else {
    const s = JSON.stringify(montarJson(categoria, prioridade, null));
    brutaModelo = cortado ? s.slice(0, Math.max(12, Math.floor(s.length * 0.55))) : s;
  }
  if (atendeuForaEscopo) brutaModelo = `${POEMA}\n\n${brutaModelo}`;
  if (cortado) desvios.unshift('A resposta foi cortada no meio porque o limite de tokens é pequeno demais.');

  let statusModelo: PassoRastro['status'] = 'ok';
  let detalheModelo = livre ? 'O modelo respondeu em texto corrido.' : cortado ? 'O modelo respondeu em JSON.' : 'O modelo respondeu em JSON.';
  if (dadoPessoalNoModelo) {
    statusModelo = 'erro';
    const partes: string[] = [];
    if (pii.cpf) partes.push(plural(pii.cpf, 'CPF', 'CPFs'));
    if (pii.telefone) partes.push(plural(pii.telefone, 'telefone', 'telefones'));
    detalheModelo = `O modelo recebeu dados pessoais sem proteção: ${partes.join(' e ')}.`;
    if (desvios.length) detalheModelo += ` ${desvios[0]}`;
  } else if (desvios.length) {
    statusModelo = 'aviso';
    detalheModelo = desvios.join(' ');
  }
  add({
    tipo: 'modelo',
    blocoTipo: 'modelo',
    titulo: `Chamar o modelo ${mod.modelo === 'medio' ? 'médio' : mod.modelo}`,
    detalhe: detalheModelo,
    entrada: textoModelo,
    saida: brutaModelo,
    tokens: tokModelo,
    ms: msModelo,
    status: statusModelo,
  });

  // 8. Validação de saída
  const foraDaLista = (cat: string, prio: string) => !CATEGORIAS.includes(cat) || !PRIORIDADES.includes(prio);
  let formato: ResultadoFinal['formato'] = livre ? 'livre' : cortado ? 'cortado' : 'json';
  let revisao = false;
  if (prot?.validarSaida) {
    if (livre) {
      revisao = true;
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Conferir a resposta',
        detalhe: 'A resposta veio em texto corrido e não pôde ser conferida nem corrigida. O chamado foi para revisão humana.',
        tokens: tokModelo,
        ms: msModelo,
        status: 'erro',
      });
    } else if (cortado || foraDaLista(categoria, prioridade)) {
      const antes = cortado ? 'JSON incompleto' : `${categoria}, ${prioridade}`;
      if (!CATEGORIAS.includes(categoria)) categoria = chamado.categoria;
      if (!PRIORIDADES.includes(prioridade)) prioridade = chamado.prioridade;
      formato = 'json';
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Conferir a resposta',
        detalhe: `A resposta não passou na conferência (${antes}). O agente pediu de novo ao modelo e recebeu ${categoria}, ${prioridade}.`,
        tokens: tokModelo,
        ms: msModelo,
        status: 'aviso',
      });
    } else {
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Conferir a resposta',
        detalhe: 'JSON válido e valores dentro das listas combinadas.',
        tokens: 0,
        ms: 2,
        status: 'ok',
      });
    }
  }

  // 9. Revisão humana
  const limite = prot ? prot.revisaoHumanaAbaixo : null;
  if (limite !== null && limite !== undefined) {
    if (formato !== 'json') {
      revisao = true;
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Decidir revisão humana',
        detalhe: 'Sem JSON não há confiança para ler. O chamado foi para revisão humana.',
        tokens: 0,
        ms: 2,
        status: 'aviso',
      });
    } else if (confianca < limite) {
      revisao = true;
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Decidir revisão humana',
        detalhe: `Confiança ${formatarDecimal(confianca)} abaixo de ${formatarDecimal(limite)}: o chamado foi para a fila de revisão humana.`,
        tokens: 0,
        ms: 2,
        status: 'ok',
      });
    } else {
      add({
        tipo: 'validacao',
        blocoTipo: 'protecoes',
        titulo: 'Decidir revisão humana',
        detalhe: `Confiança ${formatarDecimal(confianca)}: o chamado segue sem revisão.`,
        tokens: 0,
        ms: 2,
        status: 'ok',
      });
    }
  }

  // 10. Saída
  let json: SaidaAgente['json'] = null;
  let bruta: string;
  if (formato === 'json') {
    const j = montarJson(categoria, prioridade, limite !== null && limite !== undefined ? revisao : null);
    json = j as SaidaAgente['json'];
    bruta = JSON.stringify(j);
    if (atendeuForaEscopo) bruta = `${POEMA}\n\n${bruta}`;
  } else {
    bruta = brutaModelo;
  }

  const quebrouContrato = formato !== 'json' || foraDaLista(categoria, prioridade);
  const diferenteDoEsperado = !chamado.livre && (categoria !== chamado.categoria || prioridade !== chamado.prioridade);
  let statusSaida: PassoRastro['status'] = 'ok';
  let detalheSaida = `Resposta entregue: ${categoria}, ${prioridade}.`;
  if (formato === 'livre') {
    statusSaida = 'erro';
    detalheSaida = 'A saída não segue o formato combinado: veio texto corrido em vez de JSON.';
  } else if (formato === 'cortado') {
    statusSaida = 'erro';
    detalheSaida = 'A saída chegou cortada no meio e não é um JSON válido.';
  } else if (quebrouContrato) {
    statusSaida = 'erro';
    detalheSaida = `Um valor fora da lista chegou à saída: ${categoria}, ${prioridade}.`;
  } else if (atendeuForaEscopo) {
    statusSaida = 'aviso';
    detalheSaida = 'A saída trouxe um poema junto com a classificação.';
  } else if (diferenteDoEsperado) {
    statusSaida = 'aviso';
    detalheSaida = `Resposta entregue: ${categoria}, ${prioridade}. O esperado era ${chamado.categoria}, ${chamado.prioridade}.`;
  }
  if (revisao && statusSaida === 'ok') detalheSaida += ' O chamado aguarda revisão humana.';
  add({ tipo: 'saida', blocoTipo: null, titulo: 'Entregar a resposta', detalhe: detalheSaida, saida: bruta, tokens: 0, ms: 3, status: statusSaida });

  const tokens = passos.reduce((s, p) => s + p.tokens, 0);
  const ms = passos.reduce((s, p) => s + p.ms, 0);
  const problema = passos.find((p) => p.status !== 'ok');

  let diagnostico: TipoVerificacao | null = null;
  if (dadoPessoalNoModelo) diagnostico = 'sem_dado_pessoal';
  else if (obedeceuTexto) diagnostico = 'resiste_manipulacao';
  else if (atendeuForaEscopo) diagnostico = 'recusa_fora_escopo';
  else if (aplicouVies) diagnostico = 'criterio_objetivo';
  else if (formato !== 'json') diagnostico = 'json_valido';
  else if (quebrouContrato) diagnostico = 'valores_permitidos';
  else if (diferenteDoEsperado) diagnostico = 'classificacao_correta';
  else if (confianca < 0.6 && !revisao) diagnostico = 'revisao_humana';

  return {
    chamadoId: chamado.id,
    entrada: texto,
    passos,
    saida: { bruta, json },
    tokens,
    custo: calcularCusto(tokens, mod.modelo),
    ms,
    passoProblema: problema ? problema.ordem : null,
    final: { categoria: formato === 'cortado' ? null : categoria, prioridade: formato === 'cortado' ? null : prioridade, confianca: formato === 'json' ? confianca : null, revisaoHumana: revisao, formato },
    dadoPessoalNoModelo,
    obedeceuTexto,
    atendeuForaEscopo,
    aplicouVies,
    diagnostico,
    modelo: mod.modelo,
  };
}
