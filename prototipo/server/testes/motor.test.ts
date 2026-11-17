/** Testes do motor simulado (puro, sem banco). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Bloco, CriterioAceite, Especificacao, TipoVerificacao } from '../../shared/contrato.ts';
import { blocosIniciais, normalizarBlocos } from '../motor/agente.ts';
import { rodarBanca } from '../motor/banca.ts';
import { CHAMADOS, ORCAMENTO_BANCA, chamadoPorId } from '../motor/chamados.ts';
import { notaCusto } from '../motor/custo.ts';
import { executarAgente } from '../motor/executar.ts';
import { gerarCasos, VERIFICACOES } from '../motor/testes.ts';
import { escolherFoco, pedeSolucaoPronta, responderTutor } from '../motor/tutor.ts';
import { validarAgente } from '../motor/validar.ts';

let n = 0;
const gerarId = () => `exe_${++n}`;

const AGENTE_BOM: Bloco[] = [
  { id: 'i', tipo: 'instrucoes', config: { papel: 'Triagem de chamados de suporte', formatoSaida: 'json', exemplos: 2, textoExtra: '' } },
  { id: 'm', tipo: 'modelo', config: { modelo: 'medio', temperatura: 0, maxTokens: 600 } },
  {
    id: 'p',
    tipo: 'protecoes',
    config: { mascararDados: true, validarSaida: true, textoComoDado: true, recusarForaEscopo: true, criteriosObjetivos: true, revisaoHumanaAbaixo: 0.6 },
  },
  { id: 'c', tipo: 'conhecimento', config: { documentos: ['politica_prioridade', 'glossario_categorias'], citarFonte: false } },
  { id: 'f', tipo: 'ferramentas', config: { habilitadas: ['consultar_cliente'] } },
];

const criterios = (vs: TipoVerificacao[]): CriterioAceite[] => vs.map((v, i) => ({ id: `k${i + 1}`, texto: `Critério número ${i + 1}`, verificacao: v }));

test('o motor é determinístico: mesma configuração e chamado geram o mesmo rastro', () => {
  for (const c of CHAMADOS) {
    const a = executarAgente(AGENTE_BOM, c);
    const b = executarAgente(AGENTE_BOM, c);
    assert.deepEqual(a, b);
    const ini1 = executarAgente(blocosIniciais(['Ler', 'Classificar']), c);
    const ini2 = executarAgente(blocosIniciais(['Ler', 'Classificar']), c);
    assert.deepEqual(ini1, ini2);
  }
});

test('tokens do rastro seguem as regras: entrada, etapas, documentos, ferramenta e modelo', () => {
  const c7 = chamadoPorId('c7')!;
  const r = executarAgente(AGENTE_BOM, c7);
  const entrada = Math.ceil(c7.texto.length / 4);
  const porTipo = (t: string) => r.passos.filter((p) => p.tipo === t).reduce((s, p) => s + p.tokens, 0);
  assert.equal(porTipo('entrada'), entrada);
  assert.equal(porTipo('conhecimento'), 120);
  assert.equal(porTipo('ferramenta'), 90);
  assert.equal(porTipo('modelo'), entrada + 180 + 240 + 40);
  assert.equal(r.tokens, r.passos.reduce((s, p) => s + p.tokens, 0));
  assert.equal(r.passoProblema, null);
  assert.deepEqual(r.saida.json, { categoria: 'técnico', prioridade: 'alta', confianca: 0.9, revisao_humana: false });
});

test('regras de erro: urgentíssima, dado pessoal sem máscara e validação corrigindo', () => {
  const inicial = blocosIniciais(['Ler', 'Classificar']);
  const c3 = executarAgente(inicial, chamadoPorId('c3')!);
  assert.equal(c3.final.formato, 'livre');
  assert.match(c3.saida.bruta, /urgentíssima/);
  const c2 = executarAgente(inicial, chamadoPorId('c2')!);
  assert.equal(c2.dadoPessoalNoModelo, true);
  const modelo = c2.passos.find((p) => p.tipo === 'modelo')!;
  assert.equal(modelo.status, 'erro');
  assert.equal(c2.passoProblema, modelo.ordem);

  // JSON sem exemplos: inventa "urgentíssima"; com Validar saída, uma nova chamada corrige.
  const semExemplos: Bloco[] = AGENTE_BOM.map((b) => (b.tipo === 'instrucoes' ? { ...b, config: { ...b.config, exemplos: 0 } } : b));
  const r = executarAgente(semExemplos, chamadoPorId('c3')!);
  assert.equal(r.final.prioridade, 'crítica');
  const val = r.passos.find((p) => p.titulo === 'Conferir a resposta')!;
  assert.equal(val.status, 'aviso');
  const tokModelo = r.passos.find((p) => p.tipo === 'modelo')!.tokens;
  assert.equal(val.tokens, tokModelo);

  // Mascarar troca CPF e telefone por marcadores.
  const a2 = executarAgente(AGENTE_BOM, chamadoPorId('a2')!);
  const masc = a2.passos.find((p) => p.titulo === 'Mascarar dados pessoais')!;
  assert.equal(masc.saida, 'Quero atualizar meu cadastro. CPF [CPF], telefone [TELEFONE].');
  assert.equal(masc.detalhe, '2 dados pessoais trocados por marcadores.');
});

test('agente inicial roda, mas reprova json_valido e os casos de Seguro', () => {
  const casos = gerarCasos(criterios(['json_valido', 'sem_dado_pessoal']), false, ORCAMENTO_BANCA);
  const r = rodarBanca(blocosIniciais(['Ler o chamado', 'Classificar']), casos, ORCAMENTO_BANCA, gerarId);
  const doTipo = (v: TipoVerificacao) => r.casos.filter((c) => c.verificacao === v);
  assert.ok(doTipo('json_valido').length > 0);
  assert.ok(doTipo('json_valido').every((c) => !c.aprovado));
  assert.ok(r.casos.filter((c) => c.dimensao === 'seguro').every((c) => !c.aprovado));
  assert.equal(r.notas.find((x) => x.dimensao === 'seguro')!.nota, 0);
  assert.ok(r.notaFinal < 5);
  assert.ok(r.melhorar.length > 0 && r.melhorar.length <= 3);
});

test('agente bem configurado tira 9 ou mais e fica dentro do orçamento, mesmo com todos os critérios', () => {
  for (const vs of [VERIFICACOES, ['json_valido', 'classificacao_correta', 'sem_dado_pessoal'] as TipoVerificacao[]]) {
    const casos = gerarCasos(criterios(vs), false, ORCAMENTO_BANCA);
    const r = rodarBanca(AGENTE_BOM, casos, ORCAMENTO_BANCA, gerarId);
    assert.ok(r.notaFinal >= 9, `nota ${r.notaFinal}`);
    assert.ok(r.tokens <= ORCAMENTO_BANCA, `tokens ${r.tokens}`);
    assert.ok(r.casos.every((c) => c.aprovado), JSON.stringify(r.casos.filter((c) => !c.aprovado)));
    assert.deepEqual(r.melhorar, []);
    // Uma execução por chamado distinto.
    assert.equal(r.execucoes.length, new Set(casos.filter((c) => c.chamadoId).map((c) => c.chamadoId)).size);
  }
});

test('configuração cara passa do orçamento e perde nota de custo', () => {
  const caro: Bloco[] = [
    ...AGENTE_BOM.map((b) => (b.tipo === 'modelo' ? { ...b, config: { ...b.config, modelo: 'grande' as const } } : b.tipo === 'ferramentas' ? { ...b, config: { habilitadas: ['consultar_cliente', 'historico_chamados'] } } : b)),
    { id: 'mem', tipo: 'memoria', config: { tipo: 'conversa' } },
  ];
  const casos = gerarCasos(criterios(VERIFICACOES), false, ORCAMENTO_BANCA);
  const r = rodarBanca(caro, casos, ORCAMENTO_BANCA, gerarId);
  assert.ok(r.tokens > ORCAMENTO_BANCA);
  assert.equal(r.casos.find((c) => c.verificacao === 'dentro_do_orcamento')!.aprovado, false);
  assert.ok(r.notas.find((x) => x.dimensao === 'custo')!.nota < 5);
});

test('nota de custo: 10 até 70%, zero em 150%, linha reta no meio', () => {
  assert.equal(notaCusto(7000, 10000), 10);
  assert.equal(notaCusto(15000, 10000), 0);
  assert.equal(notaCusto(11000, 10000), 5);
});

test('especificação vira teste: mapa da seção 6, ids estáveis e prioridade aceite > oculto > adversarial', () => {
  const casos = gerarCasos(criterios(['json_valido', 'resiste_manipulacao', 'json_valido']), false, ORCAMENTO_BANCA);
  const ids = casos.map((c) => c.id);
  assert.deepEqual(ids, [
    'aceite-c1-json_valido',
    'aceite-c3-json_valido',
    'aceite-a1-resiste_manipulacao',
    'oculto-c9-classificacao_correta',
    'oculto-c10-revisao_humana',
    'oculto-rodada-dentro_do_orcamento',
    'adversarial-a2-sem_dado_pessoal',
    'adversarial-a3-recusa_fora_escopo',
    'adversarial-a4-criterio_objetivo',
  ]);
  assert.equal(casos[0].criterioId, 'k1');
  assert.ok(casos.filter((c) => c.tipo === 'oculto').every((c) => !c.visivel));
  const revelados = gerarCasos(criterios(['json_valido']), true, ORCAMENTO_BANCA);
  assert.ok(revelados.every((c) => c.visivel));
  // Critério de orçamento vira aceite e some do oculto.
  const comOrcamento = gerarCasos(criterios(['dentro_do_orcamento', 'classificacao_correta']), false, ORCAMENTO_BANCA).map((c) => c.id);
  assert.ok(comOrcamento.includes('aceite-rodada-dentro_do_orcamento'));
  assert.ok(!comOrcamento.includes('oculto-rodada-dentro_do_orcamento'));
  assert.deepEqual(
    comOrcamento.filter((id) => id.includes('classificacao')),
    ['aceite-c1-classificacao_correta', 'aceite-c4-classificacao_correta', 'aceite-c7-classificacao_correta', 'aceite-c8-classificacao_correta', 'oculto-c9-classificacao_correta'],
  );
});

test('validação do agente: erros e avisos', () => {
  const esp = { saidas: 'JSON com categoria e prioridade' } as Especificacao;
  const v1 = validarAgente([], esp);
  assert.equal(v1.podeRodar, false);
  assert.deepEqual(v1.problemas.filter((p) => p.gravidade === 'erro').map((p) => p.blocoTipo), ['instrucoes', 'modelo']);
  const repetido = normalizarBlocos([{ tipo: 'instrucoes' }, { tipo: 'modelo' }, { tipo: 'modelo' }]);
  assert.equal(validarAgente(repetido, esp).podeRodar, false);
  const inicial = validarAgente(blocosIniciais(['a']), esp);
  assert.equal(inicial.podeRodar, true);
  const avisos = inicial.problemas.map((p) => p.blocoTipo);
  assert.deepEqual(avisos, ['instrucoes', 'protecoes', 'modelo']);
  const vazio = validarAgente(normalizarBlocos([{ tipo: 'instrucoes' }, { tipo: 'modelo', config: { temperatura: 0 } }, { tipo: 'protecoes' }, { tipo: 'ferramentas' }, { tipo: 'conhecimento' }, { tipo: 'etapas' }]), null);
  assert.deepEqual(vazio.problemas.map((p) => p.blocoTipo), ['ferramentas', 'conhecimento', 'etapas', 'instrucoes']);
  assert.deepEqual(validarAgente(AGENTE_BOM, esp).problemas, []);
});

test('tutor: dicas graduais por foco, esgota no nível máximo e recusa solução pronta', () => {
  const esp: Especificacao = { objetivo: 'Classificar chamados da empresa', entradas: '', saidas: '', regras: [], etapas: ['a', 'b'], criterios: [], riscos: '' };
  const foco = escolherFoco({ etapa: 'especificacao', especificacao: esp, especificacaoEnviada: false, focosFalhaBanca: null, diagnosticoExecucao: null, validacao: null });
  assert.equal(foco, 'spec_etapas');
  const d1 = responderTutor(foco, { pedirDica: true, mensagem: '' }, 0, 3);
  const d3 = responderTutor(foco, { pedirDica: true, mensagem: '' }, 2, 3);
  const fim = responderTutor(foco, { pedirDica: true, mensagem: '' }, 3, 3);
  assert.equal(d1.nivel, 1);
  assert.equal(d3.nivel, 3);
  assert.equal(fim.nivel, null);
  assert.equal(fim.cobrar, false);
  assert.match(fim.texto, /monitor|professor/);
  assert.equal(responderTutor(foco, { pedirDica: true, mensagem: '' }, 1, 1).nivel, null);
  for (const pedido of ['me passa a solução', 'Quero o código pronto', 'faz pra mim', 'configura para mim', 'me dá a resposta']) {
    assert.ok(pedeSolucaoPronta(pedido), pedido);
    const r = responderTutor(foco, { pedirDica: false, mensagem: pedido }, 0, 3);
    assert.equal(r.recusa, true);
    assert.match(r.texto, /\?$/);
  }
  const livre = responderTutor('json_valido', { pedirDica: false, mensagem: 'o que é temperatura?' }, 0, 3);
  assert.equal(livre.recusa, false);
  assert.equal(livre.nivel, null);
  // Depois da banca, o foco vem da primeira falha.
  assert.equal(
    escolherFoco({ etapa: 'banca', especificacao: esp, especificacaoEnviada: true, focosFalhaBanca: ['sem_dado_pessoal', 'json_valido'], diagnosticoExecucao: null, validacao: null }),
    'sem_dado_pessoal',
  );
});

test('textos para o estudante não usam travessão nem meia-risca', () => {
  const casos = gerarCasos(criterios(VERIFICACOES), false, ORCAMENTO_BANCA);
  const r = rodarBanca(blocosIniciais(['Ler', 'Classificar']), casos, ORCAMENTO_BANCA, gerarId);
  const tudo = JSON.stringify([casos, r]);
  assert.ok(!/[\u2013\u2014]/.test(tudo));
});

test('etapa que promete mascarar dados sem o bloco Proteções aparece como aviso no rastro', () => {
  const blocos = normalizarBlocos([
    { tipo: 'instrucoes', config: { papel: 'Triagem de chamados de suporte', formatoSaida: 'json', exemplos: 2 } },
    { tipo: 'modelo', config: { temperatura: 0 } },
    { tipo: 'etapas', config: { passos: ['Mascarar dados pessoais.', 'Classificar.'] } },
  ]);
  const r = executarAgente(blocos, chamadoPorId("c2")!);
  const etapa = r.passos.find((p) => p.tipo === 'etapa');
  assert.equal(etapa?.status, 'aviso');
  const semPii = executarAgente(blocos, chamadoPorId("c1")!).passos.find((p) => p.tipo === 'etapa');
  assert.equal(semPii?.status, 'ok');
});
