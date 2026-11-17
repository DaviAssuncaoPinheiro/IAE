/** Testes das proteções das rotas do estudante: tamanho da especificação, tutor só em etapa liberada e mensagens. */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { abrirBanco, type Banco } from '../db.ts';
import { criarServidor } from '../app.ts';
import { ATRIBUICAO_TRIAGEM_A } from '../seed.ts';
import { MENSAGEM_DICAS_ESGOTADAS } from '../servicos/entregas.ts';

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
  return { status: r.status, corpo: await r.json(), cookie: (r.headers.get('set-cookie') ?? '').split(';')[0] };
}

async function entregaDoLucas(): Promise<{ c: string; id: string }> {
  const login = await chamar('', 'POST', '/auth/login', { email: 'lucas.andrade@aluno.agentlab.edu.br', senha: 'agentlab', perfil: 'estudante', consentimento: true });
  assert.equal(login.status, 200);
  const e = await chamar(login.cookie, 'GET', `/entregas/por-atribuicao/${ATRIBUICAO_TRIAGEM_A}`);
  return { c: login.cookie, id: e.corpo.id };
}

const VAZIA = { objetivo: '', entradas: '', saidas: '', regras: [], etapas: [], criterios: [], riscos: '' };

test('especificação com mais de 20 KB de texto no total é recusada; abaixo do limite salva', async () => {
  const { c, id } = await entregaDoLucas();
  // Nenhum campo passa do corte individual (4.000 e 500 caracteres), mas a soma passa de 20 KB.
  const grande = { ...VAZIA, objetivo: 'a'.repeat(4000), entradas: 'b'.repeat(4000), saidas: 'c'.repeat(4000), riscos: 'd'.repeat(4000), regras: Array(20).fill('r'.repeat(500)) };
  const r = await chamar(c, 'PUT', `/entregas/${id}/especificacao`, grande);
  assert.equal(r.status, 400);
  assert.equal(r.corpo.codigo, 'invalido');
  assert.match(r.corpo.erro, /grande demais/);
  // Acentos contam em bytes: 10.300 "é" são mais de 20 KB.
  assert.equal((await chamar(c, 'PUT', `/entregas/${id}/especificacao`, { ...VAZIA, regras: Array(21).fill('é'.repeat(500)) })).status, 400);
  const ok = await chamar(c, 'PUT', `/entregas/${id}/especificacao`, { ...VAZIA, objetivo: 'a'.repeat(4000), entradas: 'b'.repeat(4000) });
  assert.equal(ok.status, 200);
  assert.equal(ok.corpo.especificacao.objetivo.length, 4000);
});

test('envio lista todas as faltas em uma frase', async () => {
  const { c, id } = await entregaDoLucas();
  await chamar(c, 'PUT', `/entregas/${id}/especificacao`, {
    ...VAZIA,
    objetivo: 'Classificar os chamados da empresa.',
    etapas: ['Ler'],
    criterios: [{ id: 'c1', texto: 'curto', verificacao: 'json_valido' }],
  });
  const r = await chamar(c, 'POST', `/entregas/${id}/especificacao/enviar`);
  assert.equal(r.status, 400);
  assert.equal(
    r.corpo.erro,
    'Para enviar, complete: as entradas (15 caracteres ou mais), as saídas (15 caracteres ou mais), pelo menos 2 passos, pelo menos 2 critérios de aceite e o texto do critério 1 (10 caracteres ou mais).',
  );
});

test('tutor só responde em etapa liberada para a entrega', async () => {
  const { c, id } = await entregaDoLucas();
  for (const etapa of ['montagem', 'execucao', 'banca', 'diario']) {
    const r = await chamar(c, 'POST', `/entregas/${id}/tutor`, { pedirDica: true, etapa });
    assert.equal(r.status, 409, etapa);
    assert.equal(r.corpo.codigo, 'etapa_bloqueada');
  }
  const ok = await chamar(c, 'POST', `/entregas/${id}/tutor`, { mensagem: 'Como começo?', etapa: 'especificacao' });
  assert.equal(ok.status, 200);
});

test('dicas esgotadas usam a mesma frase da tela e não cobram tokens', async () => {
  const { c, id } = await entregaDoLucas();
  let ultima: any;
  for (let i = 0; i < 4; i++) {
    ultima = (await chamar(c, 'POST', `/entregas/${id}/tutor`, { pedirDica: true, etapa: 'problema' })).corpo.estado.mensagens.at(-1);
  }
  assert.equal(ultima.nivel, null);
  assert.equal(ultima.tokens, 0);
  assert.equal(ultima.texto, MENSAGEM_DICAS_ESGOTADAS);
});
