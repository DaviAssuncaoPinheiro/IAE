/** Rotas do estudante: início, módulos, uso da IA e entregas (M3 a M7). */
import type { InicioEstudante, ModuloDetalhe, TrilhaResumo } from '../../shared/contrato.ts';
import { exigirPerfil, exigirUsuario, turmasVisiveis } from '../auth.ts';
import { exec, todos, um, type Banco } from '../db.ts';
import { erros, type Contexto, type Roteador } from '../http.ts';
import { usoIA } from '../servicos/cota.ts';
import {
  enviarEspecificacao,
  estadoTutor,
  executar,
  finalizar,
  linhaEntrega,
  listarAtribuicoes,
  montarEntrega,
  obterAtribuicao,
  obterExecucao,
  obterOuCriarEntrega,
  perguntarTutor,
  rodarBancaDaEntrega,
  salvarAgente,
  salvarDiario,
  salvarEspecificacao,
  validarAgenteDaEntrega,
  type LinhaEntrega,
} from '../servicos/entregas.ts';
import { agora, agoraIso } from '../tempo.ts';

interface LinhaModulo {
  id: string;
  trilha_id: string;
  titulo: string;
  duracao_min: number;
  ordem: number;
  conteudo_json: string;
  trilha_titulo: string;
  transversal: number;
  trilha_ordem: number;
}

const SQL_MODULOS = `SELECT m.*, t.titulo AS trilha_titulo, t.transversal, t.ordem AS trilha_ordem
  FROM modulo m JOIN trilha t ON t.id = m.trilha_id`;

function concluidos(db: Banco, usuarioId: string): Set<string> {
  return new Set(todos<{ modulo_id: string }>(db, "SELECT modulo_id FROM progresso_modulo WHERE usuario_id = ? AND status = 'concluido'", usuarioId).map((r) => r.modulo_id));
}

function moduloDetalhe(db: Banco, m: LinhaModulo, usuarioId: string): ModuloDetalhe {
  const c = JSON.parse(m.conteudo_json) as Pick<ModuloDetalhe, 'secoes' | 'glossario'>;
  return { id: m.id, titulo: m.titulo, trilha: m.trilha_titulo, duracaoMin: m.duracao_min, secoes: c.secoes, glossario: c.glossario, concluido: concluidos(db, usuarioId).has(m.id) };
}

/** Entrega que só o próprio estudante pode alterar. */
function entregaDoDono(ctx: Contexto): LinhaEntrega {
  const u = exigirUsuario(ctx);
  const l = linhaEntrega(ctx.db, ctx.params.id);
  if (!l) throw erros.naoEncontrado('Entrega não encontrada.');
  if (u.perfil !== 'estudante' || l.estudante_id !== u.id) throw erros.proibido('Você não tem acesso a esta entrega.');
  return l;
}

/** Leitura: o dono, ou professor e monitor da turma da atribuição. */
function entregaParaLeitura(ctx: Contexto): LinhaEntrega {
  const u = exigirUsuario(ctx);
  const l = linhaEntrega(ctx.db, ctx.params.id);
  if (!l) throw erros.naoEncontrado('Entrega não encontrada.');
  if (u.perfil === 'estudante') {
    if (l.estudante_id !== u.id) throw erros.proibido('Você não tem acesso a esta entrega.');
    return l;
  }
  const turma = um<{ turma_id: string }>(ctx.db, 'SELECT turma_id FROM atribuicao WHERE id = ?', l.atribuicao_id);
  if (!turma || !turmasVisiveis(ctx.db, u).includes(turma.turma_id)) throw erros.proibido('Você não tem acesso a esta entrega.');
  return l;
}

/**
 * Desafios do estudante na ordem da tela inicial: primeiro o que ainda está aberto, pelo prazo mais próximo;
 * depois os prazos encerrados e as entregas finalizadas.
 */
function atribuicoesDoEstudante(db: Parameters<typeof listarAtribuicoes>[0], u: Parameters<typeof turmasVisiveis>[1]): InicioEstudante['atribuicoes'] {
  const atribuicoes = listarAtribuicoes(db, turmasVisiveis(db, u)).map((a) => {
    const e = um<{ id: string; status: InicioEstudante['atribuicoes'][number]['status'] }>(db, 'SELECT id, status FROM entrega WHERE atribuicao_id = ? AND estudante_id = ?', a.id, u.id);
    return { ...a, status: e ? e.status : ('nao_iniciada' as const), entregaId: e ? e.id : null };
  });
  const agoraMs = agora().getTime();
  const peso = (x: (typeof atribuicoes)[number]) => (x.status === 'finalizada' ? 2 : new Date(x.prazo).getTime() < agoraMs ? 1 : 0);
  return atribuicoes.sort((x, y) => peso(x) - peso(y) || new Date(x.prazo).getTime() - new Date(y.prazo).getTime());
}

export function rotasEstudante(r: Roteador): void {
  r.get('/api/estudante/inicio', (ctx): InicioEstudante => {
    const u = exigirPerfil(ctx, 'estudante');
    const db = ctx.db;
    const feitos = concluidos(db, u.id);
    const modulos = todos<LinhaModulo>(db, `${SQL_MODULOS} ORDER BY t.ordem, m.ordem`);
    const trilhasLinhas = todos<{ id: string; titulo: string }>(db, 'SELECT id, titulo FROM trilha ORDER BY ordem');
    const trilhas: TrilhaResumo[] = trilhasLinhas.map((t) => {
      const ms = modulos.filter((m) => m.trilha_id === t.id);
      return { id: t.id, titulo: t.titulo, modulosTotal: ms.length, modulosConcluidos: ms.filter((m) => feitos.has(m.id)).length };
    });
    const proximo = modulos.find((m) => !m.transversal && !feitos.has(m.id)) ?? modulos.find((m) => !feitos.has(m.id)) ?? null;
    const atribuicoes = atribuicoesDoEstudante(db, u);
    const { tokenHash: _t, ...usuario } = u;
    void _t;
    return {
      usuario,
      trilhas,
      moduloAtual: proximo ? { id: proximo.id, titulo: proximo.titulo, trilha: proximo.trilha_titulo, duracaoMin: proximo.duracao_min, concluido: false } : null,
      atribuicoes,
      uso: usoIA(db, u.id, atribuicoes[0]?.turmaId),
    };
  });

  r.get('/api/estudante/uso', (ctx) => {
    const u = exigirPerfil(ctx, 'estudante');
    // Mesma turma do desafio principal da tela inicial, para o cartão de uso ser igual nos dois lugares.
    return usoIA(ctx.db, u.id, atribuicoesDoEstudante(ctx.db, u)[0]?.turmaId);
  });

  r.get('/api/modulos/:id', (ctx) => {
    const u = exigirUsuario(ctx);
    const m = um<LinhaModulo>(ctx.db, `${SQL_MODULOS} WHERE m.id = ?`, ctx.params.id);
    if (!m) throw erros.naoEncontrado('Módulo não encontrado.');
    return moduloDetalhe(ctx.db, m, u.id);
  });

  r.post('/api/modulos/:id/concluir', (ctx) => {
    const u = exigirPerfil(ctx, 'estudante');
    const m = um<LinhaModulo>(ctx.db, `${SQL_MODULOS} WHERE m.id = ?`, ctx.params.id);
    if (!m) throw erros.naoEncontrado('Módulo não encontrado.');
    exec(
      ctx.db,
      `INSERT INTO progresso_modulo (usuario_id, modulo_id, status, atualizado_em) VALUES (?, ?, 'concluido', ?)
       ON CONFLICT (usuario_id, modulo_id) DO UPDATE SET status = 'concluido', atualizado_em = excluded.atualizado_em`,
      u.id,
      m.id,
      agoraIso(),
    );
    return moduloDetalhe(ctx.db, m, u.id);
  });

  /* ───── Entregas ───── */

  r.get('/api/entregas/por-atribuicao/:atribuicaoId', (ctx) => {
    const u = exigirPerfil(ctx, 'estudante');
    const a = obterAtribuicao(ctx.db, ctx.params.atribuicaoId);
    if (!a) throw erros.naoEncontrado('Atividade não encontrada.');
    if (!turmasVisiveis(ctx.db, u).includes(a.turmaId)) throw erros.proibido('Esta atividade não é da sua turma.');
    return montarEntrega(ctx.db, obterOuCriarEntrega(ctx.db, a.id, u.id));
  });

  r.get('/api/entregas/:id', (ctx) => montarEntrega(ctx.db, entregaParaLeitura(ctx)));
  r.put('/api/entregas/:id/especificacao', (ctx) => salvarEspecificacao(ctx.db, entregaDoDono(ctx), ctx.corpo));
  r.post('/api/entregas/:id/especificacao/enviar', (ctx) => enviarEspecificacao(ctx.db, entregaDoDono(ctx)));
  r.put('/api/entregas/:id/agente', (ctx) => salvarAgente(ctx.db, entregaDoDono(ctx), ctx.corpo));
  r.get('/api/entregas/:id/agente/validar', (ctx) => validarAgenteDaEntrega(ctx.db, entregaParaLeitura(ctx)));
  r.post('/api/entregas/:id/executar', (ctx) => executar(ctx.db, entregaDoDono(ctx), ctx.corpo));
  r.get('/api/entregas/:id/execucoes/:execucaoId', (ctx) => {
    const l = entregaDoDono(ctx);
    const e = obterExecucao(ctx.db, l.id, ctx.params.execucaoId);
    if (!e) throw erros.naoEncontrado('Execução não encontrada.');
    return e;
  });
  r.post('/api/entregas/:id/banca', (ctx) => rodarBancaDaEntrega(ctx.db, entregaDoDono(ctx)));
  r.get('/api/entregas/:id/tutor', (ctx) => estadoTutor(ctx.db, entregaParaLeitura(ctx), ctx.query.get('etapa')));
  r.post('/api/entregas/:id/tutor', (ctx) => perguntarTutor(ctx.db, entregaDoDono(ctx), ctx.corpo));
  r.put('/api/entregas/:id/diario', (ctx) => salvarDiario(ctx.db, entregaDoDono(ctx), ctx.corpo));
  r.post('/api/entregas/:id/finalizar', (ctx) => finalizar(ctx.db, entregaDoDono(ctx)));
}
