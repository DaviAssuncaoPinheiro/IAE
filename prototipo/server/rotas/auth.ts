/** Rotas de login, sessão e reinício da demonstração (M1). */
import type { Perfil } from '../../shared/contrato.ts';
import { buscarUsuarioPorEmail, conferirSenha, cookieApagado, criarSessao, encerrarSessao, exigirUsuario, usuarioPublico } from '../auth.ts';
import { exec, reiniciarBanco } from '../db.ts';
import { erros, ErroHttp, type Roteador } from '../http.ts';
import { agoraIso } from '../tempo.ts';

const PERFIS: Perfil[] = ['estudante', 'professor', 'monitor'];

export function rotasAuth(r: Roteador): void {
  r.post('/api/auth/login', (ctx) => {
    const o = (ctx.corpo && typeof ctx.corpo === 'object' ? ctx.corpo : {}) as Record<string, unknown>;
    if (o.consentimento !== true) throw erros.invalido('Aceite o termo de uso de dados para continuar.');
    const email = typeof o.email === 'string' ? o.email : '';
    const senha = typeof o.senha === 'string' ? o.senha : '';
    const perfil = o.perfil as Perfil;
    if (!email.trim() || !senha || !PERFIS.includes(perfil)) throw erros.invalido('Preencha e-mail, senha e perfil.');
    const u = buscarUsuarioPorEmail(ctx.db, email);
    if (!u || !conferirSenha(senha, u.senha_hash) || u.perfil !== perfil) {
      throw erros.naoAutenticado('E-mail, senha ou perfil não conferem.');
    }
    if (!u.consentimento_lgpd_em) {
      u.consentimento_lgpd_em = agoraIso();
      exec(ctx.db, 'UPDATE usuario SET consentimento_lgpd_em = ? WHERE id = ?', u.consentimento_lgpd_em, u.id);
    }
    ctx.cabecalhos['Set-Cookie'] = criarSessao(ctx.db, u.id);
    return usuarioPublico(ctx.db, u);
  });

  r.post('/api/auth/sair', (ctx) => {
    if (ctx.usuario) encerrarSessao(ctx.db, ctx.usuario.tokenHash);
    ctx.cabecalhos['Set-Cookie'] = cookieApagado();
    return { ok: true };
  });

  r.get('/api/auth/eu', (ctx) => {
    const { tokenHash: _t, ...publico } = exigirUsuario(ctx);
    void _t;
    return publico;
  });

  // Demonstração: quem está logado pode recriar o banco a partir da semente (as sessões são apagadas).
  // Em produção, só com AGENTLAB_DEMO=1.
  r.post('/api/demo/reiniciar', (ctx) => {
    if (process.env.NODE_ENV === 'production' && process.env.AGENTLAB_DEMO !== '1') {
      throw new ErroHttp(403, 'proibido', 'Reiniciar a demonstração está desligado neste servidor.');
    }
    exigirUsuario(ctx);
    reiniciarBanco(ctx.db);
    ctx.cabecalhos['Set-Cookie'] = cookieApagado();
    return { ok: true };
  });
}
