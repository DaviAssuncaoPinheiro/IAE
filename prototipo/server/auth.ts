/** Senhas (scrypt), sessões por cookie e regras de acesso por perfil (M1). */
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Perfil, UsuarioPublico } from '../shared/contrato.ts';
import { exec, todos, um, type Banco } from './db.ts';
import { erros, type Contexto, type UsuarioSessao } from './http.ts';
import { agora } from './tempo.ts';

export const COOKIE_SESSAO = 'agentlab_sessao';
const DURACAO_SESSAO_S = 7 * 24 * 3600;

export function gerarHashSenha(senha: string, sal = randomBytes(16).toString('hex')): string {
  const hash = scryptSync(senha, sal, 32).toString('hex');
  return `${sal}:${hash}`;
}

export function conferirSenha(senha: string, guardado: string): boolean {
  const [sal, hash] = guardado.split(':');
  if (!sal || !hash) return false;
  const calculado = scryptSync(senha, sal, 32);
  const esperado = Buffer.from(hash, 'hex');
  return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function iniciais(nome: string): string {
  const partes = nome
    .replace(/^(profa?\.|prof\.|dra?\.)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .filter((p) => !['da', 'de', 'do', 'das', 'dos', 'e'].includes(p.toLowerCase()));
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

interface LinhaUsuario {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
  consentimento_lgpd_em: string | null;
  senha_hash: string;
}

export function usuarioPublico(db: Banco, u: LinhaUsuario): UsuarioPublico {
  let turma: { id: string; nome: string } | null;
  if (u.perfil === 'professor') {
    turma = um(db, 'SELECT id, nome FROM turma WHERE professor_id = ? ORDER BY criada_em, id LIMIT 1', u.id);
  } else {
    turma = um(
      db,
      'SELECT t.id, t.nome FROM matricula m JOIN turma t ON t.id = m.turma_id WHERE m.usuario_id = ? ORDER BY m.criada_em, t.id LIMIT 1',
      u.id,
    );
  }
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    perfil: u.perfil,
    iniciais: iniciais(u.nome),
    consentimentoLgpdEm: u.consentimento_lgpd_em,
    turmaId: turma?.id ?? null,
    turmaNome: turma?.nome ?? null,
  };
}

export function buscarUsuarioPorEmail(db: Banco, email: string): LinhaUsuario | null {
  return um<LinhaUsuario>(db, 'SELECT * FROM usuario WHERE lower(email) = lower(?)', email.trim());
}

export function buscarUsuario(db: Banco, id: string): LinhaUsuario | null {
  return um<LinhaUsuario>(db, 'SELECT * FROM usuario WHERE id = ?', id);
}

/** Cria a sessão e devolve o valor do cabeçalho Set-Cookie. */
export function criarSessao(db: Banco, usuarioId: string): string {
  const token = randomBytes(32).toString('hex');
  const criada = agora();
  const expira = new Date(criada.getTime() + DURACAO_SESSAO_S * 1000);
  exec(db, 'INSERT INTO sessao (token_hash, usuario_id, criada_em, expira_em) VALUES (?, ?, ?, ?)', hashToken(token), usuarioId, criada.toISOString(), expira.toISOString());
  return cookieSessao(token, DURACAO_SESSAO_S);
}

function cookieSessao(valor: string, maxAge: number): string {
  const seguro = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
  return `${COOKIE_SESSAO}=${valor}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${seguro}`;
}

export function cookieApagado(): string {
  return cookieSessao('', 0);
}

export function encerrarSessao(db: Banco, tokenHash: string): void {
  exec(db, 'DELETE FROM sessao WHERE token_hash = ?', tokenHash);
}

/** Lê o cookie e devolve o usuário da sessão, ou null. */
export function usuarioDaRequisicao(db: Banco, cookies: Record<string, string>): UsuarioSessao | null {
  const token = cookies[COOKIE_SESSAO];
  if (!token) return null;
  const th = hashToken(token);
  const s = um<{ usuario_id: string; expira_em: string }>(db, 'SELECT usuario_id, expira_em FROM sessao WHERE token_hash = ?', th);
  if (!s) return null;
  if (s.expira_em <= agora().toISOString()) {
    encerrarSessao(db, th);
    return null;
  }
  const u = buscarUsuario(db, s.usuario_id);
  if (!u) return null;
  return { ...usuarioPublico(db, u), tokenHash: th };
}



/* ───── Guardas de acesso ───── */

export function exigirUsuario(ctx: Contexto): UsuarioSessao {
  if (!ctx.usuario) throw erros.naoAutenticado();
  return ctx.usuario;
}

export function exigirPerfil(ctx: Contexto, ...perfis: Perfil[]): UsuarioSessao {
  const u = exigirUsuario(ctx);
  if (!perfis.includes(u.perfil)) throw erros.proibido();
  return u;
}

/** Turmas que o usuário pode ver: professor as próprias, monitor e estudante as matriculadas. */
export function turmasVisiveis(db: Banco, u: UsuarioSessao): string[] {
  if (u.perfil === 'professor') return todos<{ id: string }>(db, 'SELECT id FROM turma WHERE professor_id = ? ORDER BY criada_em, id', u.id).map((t) => t.id);
  return todos<{ turma_id: string }>(db, 'SELECT turma_id FROM matricula WHERE usuario_id = ? ORDER BY criada_em', u.id).map((t) => t.turma_id);
}

/** Garante que a turma existe e que o usuário pode ver (professor dono ou monitor matriculado). */
export function exigirTurmaVisivel(ctx: Contexto, turmaId: string, perfis: Perfil[] = ['professor', 'monitor']): UsuarioSessao {
  const u = exigirPerfil(ctx, ...perfis);
  const t = um<{ id: string }>(ctx.db, 'SELECT id FROM turma WHERE id = ?', turmaId);
  if (!t) throw erros.naoEncontrado('Turma não encontrada.');
  if (!turmasVisiveis(ctx.db, u).includes(turmaId)) throw erros.proibido('Você não tem acesso a esta turma.');
  return u;
}
