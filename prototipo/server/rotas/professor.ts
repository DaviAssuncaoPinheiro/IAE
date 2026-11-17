/** Rotas do professor e do monitor: turmas, desafios, atribuições, painel e cota. */
import type { AtribuicaoResumo, DesafioCatalogo } from '../../shared/contrato.ts';
import { exigirPerfil, exigirTurmaVisivel, exigirUsuario, turmasVisiveis } from '../auth.ts';
import { exec, todos, um } from '../db.ts';
import { ErroHttp, erros, type Roteador } from '../http.ts';
import { listarAtribuicoes, obterAtribuicao } from '../servicos/entregas.ts';
import { novoId } from '../servicos/ids.ts';
import { atualizarCota, cotaTurma, criarTurma, entrarNaTurma, listarTurmas, painelTurma } from '../servicos/turmas.ts';
import { agora, agoraIso } from '../tempo.ts';

export function rotasProfessor(r: Roteador): void {
  r.get('/api/turmas', (ctx) => {
    const u = exigirPerfil(ctx, 'professor', 'monitor');
    return listarTurmas(ctx.db, turmasVisiveis(ctx.db, u));
  });

  r.post('/api/turmas', (ctx) => {
    const u = exigirPerfil(ctx, 'professor');
    return criarTurma(ctx.db, u.id, ctx.corpo);
  });

  r.post('/api/turmas/entrar', (ctx) => {
    const u = exigirPerfil(ctx, 'estudante');
    return entrarNaTurma(ctx.db, u.id, ctx.corpo);
  });

  r.get('/api/desafios', (ctx): DesafioCatalogo[] => {
    exigirUsuario(ctx);
    const desafios = todos<{ id: string; titulo: string; trilha_rotulo: string; resumo: string; duracao: string; disponivel: number }>(
      ctx.db,
      'SELECT id, titulo, trilha_rotulo, resumo, duracao, disponivel FROM desafio ORDER BY disponivel DESC, rowid',
    );
    return desafios.map((d) => ({
      id: d.id,
      titulo: d.titulo,
      trilha: d.trilha_rotulo,
      resumo: d.resumo,
      duracao: d.duracao,
      competencias: todos<{ nome: string }>(
        ctx.db,
        'SELECT c.nome FROM desafio_competencia dc JOIN competencia c ON c.id = dc.competencia_id WHERE dc.desafio_id = ? ORDER BY dc.peso DESC',
        d.id,
      ).map((c) => c.nome),
      disponivel: d.disponivel === 1,
    }));
  });

  r.get('/api/atribuicoes', (ctx): AtribuicaoResumo[] => {
    const u = exigirUsuario(ctx);
    const visiveis = turmasVisiveis(ctx.db, u);
    const turmaId = ctx.query.get('turmaId');
    if (turmaId) {
      if (!um(ctx.db, 'SELECT id FROM turma WHERE id = ?', turmaId)) throw erros.naoEncontrado('Turma não encontrada.');
      if (!visiveis.includes(turmaId)) throw erros.proibido('Você não tem acesso a esta turma.');
      return listarAtribuicoes(ctx.db, [turmaId]);
    }
    return listarAtribuicoes(ctx.db, visiveis);
  });

  r.post('/api/atribuicoes', (ctx) => {
    exigirPerfil(ctx, 'professor');
    const o = (ctx.corpo && typeof ctx.corpo === 'object' ? ctx.corpo : {}) as Record<string, unknown>;
    const turmaId = typeof o.turmaId === 'string' ? o.turmaId : '';
    if (!turmaId) throw erros.invalido('Escolha a turma.');
    exigirTurmaVisivel(ctx, turmaId, ['professor']);
    const desafio = um<{ id: string; disponivel: number }>(ctx.db, 'SELECT id, disponivel FROM desafio WHERE id = ?', typeof o.desafioId === 'string' ? o.desafioId : '');
    if (!desafio) throw erros.invalido('Escolha um desafio do catálogo.');
    if (!desafio.disponivel) throw erros.invalido('Este desafio ainda não está disponível.');
    const prazo = typeof o.prazo === 'string' ? o.prazo.trim() : '';
    const prazoData = new Date(prazo);
    if (!prazo || Number.isNaN(prazoData.getTime()) || !/(Z|[+-]\d{2}:?\d{2})$/.test(prazo)) throw erros.invalido('Informe um prazo válido, com fuso horário.');
    if (prazoData.getTime() <= agora().getTime()) throw erros.invalido('Escolha um prazo no futuro.');
    const nivel = o.nivelMaximoDica;
    if (nivel !== 1 && nivel !== 2 && nivel !== 3) throw erros.invalido('Escolha o nível máximo de dica: 1, 2 ou 3.');
    if (um(ctx.db, 'SELECT id FROM atribuicao WHERE turma_id = ? AND desafio_id = ?', turmaId, desafio.id)) {
      throw new ErroHttp(409, 'invalido', 'Este desafio já foi atribuído a esta turma.');
    }
    const id = novoId('atr');
    exec(ctx.db, 'INSERT INTO atribuicao (id, turma_id, desafio_id, prazo, nivel_maximo_dica, criada_em) VALUES (?, ?, ?, ?, ?, ?)', id, turmaId, desafio.id, prazoData.toISOString(), nivel, agoraIso());
    return obterAtribuicao(ctx.db, id);
  });

  r.get('/api/turmas/:id/painel', (ctx) => {
    exigirTurmaVisivel(ctx, ctx.params.id, ['professor', 'monitor']);
    return painelTurma(ctx.db, ctx.params.id, ctx.query.get('atribuicaoId'));
  });

  r.get('/api/turmas/:id/cota', (ctx) => {
    exigirTurmaVisivel(ctx, ctx.params.id, ['professor']);
    return cotaTurma(ctx.db, ctx.params.id);
  });

  r.put('/api/turmas/:id/cota', (ctx) => {
    exigirTurmaVisivel(ctx, ctx.params.id, ['professor']);
    return atualizarCota(ctx.db, ctx.params.id, ctx.corpo);
  });
}
