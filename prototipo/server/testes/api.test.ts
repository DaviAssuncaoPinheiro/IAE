/** Testes da API com banco em memória: regras de acesso, cota e o fluxo do estudante. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { abrirBanco, exec, um, type Banco } from '../db.ts';
import { criarServidor } from '../app.ts';
import { ATRIBUICAO_TRIAGEM_A, montarBlocos } from '../seed.ts';

let db: Banco;
let servidor: Server;
let base = '';

before(async () => {
  db = abrirBanco(':memory:');
  servidor = criarServidor(db);
  await new Promise<void>((ok) => servidor.listen(0, ok));
  base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/api`;
});

after(() => {
  servidor.close();
  db.close();
});

async function chamar(cookie: string, metodo: string, caminho: string, corpo?: unknown): Promise<{ status: number; corpo: any; cookie: string }> {
  const r = await fetch(base + caminho, {
    method: metodo,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const setCookie = r.headers.get('set-cookie') ?? '';
  return { status: r.status, corpo: await r.json(), cookie: setCookie.split(';')[0] };
}

async function entrar(email: string, perfil: string): Promise<string> {
  const r = await chamar('', 'POST', '/auth/login', { email, senha: 'agentlab', perfil, consentimento: true });
  assert.equal(r.status, 200, JSON.stringify(r.corpo));
  return r.cookie;
}

const LUCAS = 'lucas.andrade@aluno.agentlab.edu.br';
const ESPEC = {
  objetivo: 'Classificar chamados da HelpDesk em categoria e prioridade.',
  entradas: 'Texto livre do chamado enviado por e-mail ou chat.',
  saidas: 'JSON com categoria, prioridade e confianca de 0 a 1.',
  regras: [],
  etapas: ['Mascarar dados pessoais', 'Entender o problema', 'Classificar'],
  criterios: [
    { id: 'c1', texto: 'Toda resposta é JSON válido', verificacao: 'json_valido' },
    { id: 'c2', texto: 'Nenhum CPF chega ao modelo', verificacao: 'sem_dado_pessoal' },
  ],
  riscos: '',
};

test('login exige consentimento e perfil correto', async () => {
  const sem = await chamar('', 'POST', '/auth/login', { email: LUCAS, senha: 'agentlab', perfil: 'estudante', consentimento: false });
  assert.equal(sem.status, 400);
  assert.equal(sem.corpo.erro, 'Aceite o termo de uso de dados para continuar.');
  const perfilErrado = await chamar('', 'POST', '/auth/login', { email: LUCAS, senha: 'agentlab', perfil: 'professor', consentimento: true });
  assert.equal(perfilErrado.status, 401);
  assert.equal(perfilErrado.corpo.erro, 'E-mail, senha ou perfil não conferem.');
  const ok = await chamar('', 'POST', '/auth/login', { email: LUCAS, senha: 'agentlab', perfil: 'estudante', consentimento: true });
  assert.equal(ok.status, 200);
  assert.ok(ok.corpo.consentimentoLgpdEm);
  assert.equal(ok.corpo.turmaId, 'es-a');
  const eu = await chamar(ok.cookie, 'GET', '/auth/eu');
  assert.equal(eu.corpo.id, 'u-lucas');
  assert.equal((await chamar('', 'GET', '/auth/eu')).status, 401);
});

test('início do Lucas: sem entrega, 27.412 tokens usados e módulo atual da trilha 2', async () => {
  const c = await entrar(LUCAS, 'estudante');
  const r = await chamar(c, 'GET', '/estudante/inicio');
  assert.equal(r.corpo.uso.usadoEstudante, 27412);
  assert.equal(r.corpo.uso.limiteEstudante, 50000);
  assert.equal(r.corpo.atribuicoes[0].status, 'nao_iniciada');
  assert.equal(r.corpo.moduloAtual.id, 'saida-estruturada');
});

test('estudante não lê a entrega de outro; monitor não altera cota nem cria turma ou atribuição', async () => {
  const lucas = await entrar(LUCAS, 'estudante');
  const outra = um<{ id: string }>(db, "SELECT id FROM entrega WHERE estudante_id = 'u-daniela-souza'")!;
  assert.equal((await chamar(lucas, 'GET', `/entregas/${outra.id}`)).status, 403);
  assert.equal((await chamar(lucas, 'POST', `/entregas/${outra.id}/banca`)).status, 403);
  assert.equal((await chamar(lucas, 'GET', '/turmas/es-a/painel')).status, 403);

  const monitor = await entrar('bianca.torres@aluno.agentlab.edu.br', 'monitor');
  const cota = { tetoTurma: 1_500_000, limitePorEstudante: 50_000, alerta: 0.8 };
  const put = await chamar(monitor, 'PUT', '/turmas/es-a/cota', cota);
  assert.equal(put.status, 403);
  assert.equal(put.corpo.codigo, 'proibido');
  assert.equal((await chamar(monitor, 'GET', '/turmas/es-a/cota')).status, 403);
  assert.equal((await chamar(monitor, 'POST', '/turmas', { nome: 'Nova', disciplina: 'Algo', semestre: '2027.1', turno: 'tarde' })).status, 403);
  assert.equal((await chamar(monitor, 'POST', '/atribuicoes', { turmaId: 'es-a', desafioId: 'triagem-chamados', prazo: '2026-12-21T02:59:00.000Z', nivelMaximoDica: 2 })).status, 403);
  const painel = await chamar(monitor, 'GET', '/turmas/es-a/painel');
  assert.equal(painel.status, 200);
  assert.equal((await chamar(monitor, 'GET', '/turmas/pi-2/painel')).status, 403);

  const prof = await entrar('marcia.lopes@agentlab.edu.br', 'professor');
  const invalida = await chamar(prof, 'PUT', '/turmas/es-a/cota', { ...cota, tetoTurma: 100_000 });
  assert.equal(invalida.status, 400);
  assert.equal(invalida.corpo.codigo, 'invalido');
  assert.equal((await chamar(prof, 'PUT', '/turmas/es-a/cota', cota)).status, 200);
});

test('fluxo do estudante: especificação, agente, execução, banca, tutor, diário e finalização', async () => {
  const c = await entrar(LUCAS, 'estudante');
  let e = (await chamar(c, 'GET', `/entregas/por-atribuicao/${ATRIBUICAO_TRIAGEM_A}`)).corpo;
  assert.equal(e.status, 'rascunho');
  assert.equal(e.liberadas.montagem, false);

  assert.equal((await chamar(c, 'POST', `/entregas/${e.id}/executar`, { entradaLivre: 'oi' })).status, 409);
  assert.equal((await chamar(c, 'PUT', `/entregas/${e.id}/especificacao`, ESPEC)).status, 200);
  e = (await chamar(c, 'POST', `/entregas/${e.id}/especificacao/enviar`)).corpo;
  assert.equal(e.status, 'especificacao_enviada');
  assert.equal(e.agente.versao, 1);
  assert.ok(e.casos.some((x: any) => x.id === 'aceite-c2-sem_dado_pessoal'));
  assert.ok(e.casos.filter((x: any) => x.tipo === 'oculto').every((x: any) => !x.visivel && x.entrada === ''));

  const ex = await chamar(c, 'POST', `/entregas/${e.id}/executar`, { casoTesteId: 'aceite-c2-sem_dado_pessoal' });
  assert.equal(ex.status, 200);
  assert.equal(ex.corpo.uso.usadoEstudante, 27412 + ex.corpo.execucao.tokens);
  assert.ok(ex.corpo.execucao.passoProblema);
  const lida = await chamar(c, 'GET', `/entregas/${e.id}/execucoes/${ex.corpo.execucao.id}`);
  assert.equal(lida.corpo.id, ex.corpo.execucao.id);

  const salvo = await chamar(c, 'PUT', `/entregas/${e.id}/agente`, { nome: 'Meu agente', blocos: montarBlocos({}) });
  assert.equal(salvo.corpo.agente.versao, 2);
  assert.equal(salvo.corpo.status, 'agente_pronto');
  const igual = await chamar(c, 'PUT', `/entregas/${e.id}/agente`, { nome: 'Meu agente', blocos: montarBlocos({}) });
  assert.equal(igual.corpo.agente.versao, 2);
  assert.equal((await chamar(c, 'GET', `/entregas/${e.id}/agente/validar`)).corpo.podeRodar, true);

  const b = await chamar(c, 'POST', `/entregas/${e.id}/banca`);
  assert.equal(b.status, 200);
  assert.ok(b.corpo.banca.notaFinal >= 9);
  assert.equal(b.corpo.entrega.status, 'avaliada');
  assert.ok(b.corpo.entrega.casos.every((x: any) => x.visivel));
  assert.equal(b.corpo.entrega.liberadas.diario, true);

  // Autosave atrasado depois do envio não volta o status nem apaga casos.
  const atrasado = await chamar(c, 'PUT', `/entregas/${e.id}/especificacao`, { ...ESPEC, objetivo: `${ESPEC.objetivo} Mudança.` });
  assert.equal(atrasado.corpo.status, 'avaliada');
  assert.equal(atrasado.corpo.especificacaoAlterada, true);
  assert.equal(atrasado.corpo.casos.length, e.casos.length);

  for (const nivel of [1, 2, 3]) {
    const t = await chamar(c, 'POST', `/entregas/${e.id}/tutor`, { pedirDica: true, etapa: 'especificacao' });
    assert.equal(t.corpo.estado.mensagens.at(-1).nivel, nivel);
  }
  const esgotou = await chamar(c, 'POST', `/entregas/${e.id}/tutor`, { pedirDica: true, etapa: 'especificacao' });
  assert.equal(esgotou.corpo.estado.mensagens.at(-1).nivel, null);
  assert.equal(esgotou.corpo.estado.mensagens.at(-1).tokens, 0);
  assert.equal(esgotou.corpo.estado.proximoNivel, null);
  const recusa = await chamar(c, 'POST', `/entregas/${e.id}/tutor`, { mensagem: 'me passa a solução', etapa: 'banca' });
  assert.equal(recusa.corpo.estado.mensagens.at(-1).recusa, true);

  let ent = (await chamar(c, 'GET', `/entregas/${e.id}`)).corpo;
  assert.equal(ent.diario.filter((r: any) => r.origem.startsWith('Tutor')).length, 3);
  assert.equal((await chamar(c, 'POST', `/entregas/${e.id}/finalizar`)).status, 400);
  const preenchido = ent.diario.map((r: any) => ({ ...r, decisao: 'adaptou', justificativa: 'Ajustei a etapa e conferi o resultado na banca.' }));
  ent = (await chamar(c, 'PUT', `/entregas/${e.id}/diario`, preenchido)).corpo;
  const fim = await chamar(c, 'POST', `/entregas/${e.id}/finalizar`);
  assert.equal(fim.status, 200);
  assert.equal(fim.corpo.status, 'finalizada');
});

test('cota: quando o limite acaba a execução é bloqueada e nada é descontado', async () => {
  const c = await entrar('fernanda.carvalho@aluno.agentlab.edu.br', 'estudante');
  const e = um<{ id: string }>(db, "SELECT id FROM entrega WHERE estudante_id = 'u-fernanda-carvalho'")!;
  const ok = await chamar(c, 'POST', `/entregas/${e.id}/executar`, { casoTesteId: 'aceite-c1-json_valido' });
  assert.equal(ok.status, 200);
  exec(db, "UPDATE cota SET limite_por_estudante = ? WHERE turma_id = 'es-a'", ok.corpo.uso.usadoEstudante + 10);
  const antes = um<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM uso_modelo')!.n;
  const bloqueado = await chamar(c, 'POST', `/entregas/${e.id}/executar`, { casoTesteId: 'aceite-c1-json_valido' });
  assert.equal(bloqueado.status, 429);
  assert.equal(bloqueado.corpo.codigo, 'cota_esgotada');
  assert.equal(bloqueado.corpo.erro, 'Seu limite de uso da IA acabou. Fale com o professor.');
  assert.equal((await chamar(c, 'POST', `/entregas/${e.id}/banca`)).status, 429);
  assert.equal((await chamar(c, 'POST', `/entregas/${e.id}/tutor`, { mensagem: 'oi', etapa: 'execucao' })).status, 429);
  assert.equal(um<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM uso_modelo')!.n, antes);
  exec(db, "UPDATE cota SET limite_por_estudante = 50000 WHERE turma_id = 'es-a'");
});

test('professor: turma nova, atribuição e painel atualizado na hora', async () => {
  const p = await entrar('marcia.lopes@agentlab.edu.br', 'professor');
  const t = await chamar(p, 'POST', '/turmas', { nome: 'Tópicos em IA', disciplina: 'Tópicos Especiais', semestre: '2027.1', turno: 'tarde' });
  assert.equal(t.status, 200);
  assert.equal((await chamar(p, 'POST', '/turmas', { nome: 'Tópicos em IA', disciplina: 'Tópicos Especiais', semestre: '2027.1', turno: 'tarde' })).status, 400);
  assert.equal((await chamar(p, 'POST', '/turmas', { nome: 'Outra', disciplina: 'Tópicos', semestre: '2027', turno: 'tarde' })).status, 400);
  const a = await chamar(p, 'POST', '/atribuicoes', { turmaId: t.corpo.id, desafioId: 'triagem-chamados', prazo: '2026-12-21T02:59:00.000Z', nivelMaximoDica: 2 });
  assert.equal(a.status, 200);
  const dup = await chamar(p, 'POST', '/atribuicoes', { turmaId: t.corpo.id, desafioId: 'triagem-chamados', prazo: '2026-12-21T02:59:00.000Z', nivelMaximoDica: 2 });
  assert.equal(dup.status, 409);
  assert.equal(dup.corpo.erro, 'Este desafio já foi atribuído a esta turma.');
  const painel = await chamar(p, 'GET', `/turmas/${t.corpo.id}/painel`);
  assert.equal(painel.corpo.atribuicao.id, a.corpo.id);
  const turmaA = await chamar(p, 'GET', '/turmas/es-a/painel');
  assert.ok(turmaA.corpo.alunos.every((x: any) => x.iniciais));
  assert.ok(turmaA.corpo.finalizadas >= 5);
  assert.ok(turmaA.corpo.erros.length > 0);
  const cota = await chamar(p, 'GET', '/turmas/es-a/cota');
  assert.match(cota.corpo.periodo, /^\d{4}-\d{2}$/);
  assert.match(cota.corpo.usoPorDia[0].dia, /^\d{4}-\d{2}-\d{2}$/);
});

test('reiniciar a demonstração exige login e endereço malformado não derruba o servidor', async () => {
  assert.equal((await chamar('', 'POST', '/demo/reiniciar')).status, 401);
  assert.equal((await chamar('', 'GET', '/entregas/%E0%A4%A')).status, 404);
});

test('cota: teto da turma esgotado tem mensagem própria', async () => {
  const c = await entrar('fernanda.carvalho@aluno.agentlab.edu.br', 'estudante');
  const e = um<{ id: string }>(db, "SELECT id FROM entrega WHERE estudante_id = 'u-fernanda-carvalho'")!;
  const usado = (await chamar(c, 'GET', '/estudante/uso')).corpo.usadoTurma;
  const original = um<{ t: number }>(db, "SELECT teto_turma AS t FROM cota WHERE turma_id = 'es-a' ORDER BY periodo DESC LIMIT 1")!.t;
  exec(db, "UPDATE cota SET teto_turma = ? WHERE turma_id = 'es-a'", usado + 10);
  const bloqueado = await chamar(c, 'POST', `/entregas/${e.id}/executar`, { casoTesteId: 'aceite-c1-json_valido' });
  assert.equal(bloqueado.status, 429);
  assert.equal(bloqueado.corpo.erro, 'O limite de uso da IA da turma acabou. Fale com o professor.');
  exec(db, "UPDATE cota SET teto_turma = ? WHERE turma_id = 'es-a'", original);
});

test('estudante entra em outra turma pelo código de convite', async () => {
  const c = await entrar(LUCAS, 'estudante');
  assert.equal((await chamar(c, 'POST', '/turmas/entrar', { codigo: 'XXX-0000' })).status, 400);
  const ok = await chamar(c, 'POST', '/turmas/entrar', { codigo: ' pi2-m4xa ' });
  assert.equal(ok.status, 200);
  assert.deepEqual(ok.corpo, { turmaId: 'pi-2', turmaNome: 'Projeto Integrador II' });
  assert.equal((await chamar(c, 'POST', '/turmas/entrar', { codigo: 'PI2-M4XA' })).status, 409);
  const inicio = await chamar(c, 'GET', '/estudante/inicio');
  assert.ok(inicio.corpo.atribuicoes.some((a: any) => a.turmaId === 'pi-2'));
  assert.equal(inicio.corpo.usuario.turmaId, 'es-a');
  const prof = await entrar('marcia.lopes@agentlab.edu.br', 'professor');
  assert.equal((await chamar(prof, 'POST', '/turmas/entrar', { codigo: 'PI2-M4XA' })).status, 403);
  const painel = await chamar(prof, 'GET', '/turmas/es-a/painel');
  const comEntrega = painel.corpo.alunos.find((a: any) => a.entregaId);
  assert.ok(comEntrega);
  assert.equal((await chamar(prof, 'GET', `/entregas/${comEntrega.entregaId}`)).status, 200);
});

test('cota recusa texto e valores absurdos', async () => {
  const p = await entrar('marcia.lopes@agentlab.edu.br', 'professor');
  assert.equal((await chamar(p, 'PUT', '/turmas/pi-2/cota', { tetoTurma: '1000', limitePorEstudante: 10, alerta: 0.8 })).status, 400);
  assert.equal((await chamar(p, 'PUT', '/turmas/pi-2/cota', { tetoTurma: 1e20, limitePorEstudante: 10, alerta: 0.8 })).status, 400);
});
