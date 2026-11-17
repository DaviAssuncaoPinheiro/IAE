import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import type { LoginEntrada, Perfil, UsoIA, UsuarioPublico } from '@shared/contrato';
import { api } from './api';

/** Usuários de demonstração criados pela semente do servidor (senha: agentlab). */
export const USUARIOS_DEMO: Record<Perfil, { nome: string; email: string }> = {
  estudante: { nome: 'Lucas Andrade', email: 'lucas.andrade@aluno.agentlab.edu.br' },
  professor: { nome: 'Profa. Márcia Lopes', email: 'marcia.lopes@agentlab.edu.br' },
  monitor: { nome: 'Bianca Torres', email: 'bianca.torres@aluno.agentlab.edu.br' },
};
export const SENHA_DEMO = 'agentlab';

export const inicioPorPerfil: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

interface Ctx {
  usuario: UsuarioPublico | null;
  carregando: boolean;
  entrar: (e: LoginEntrada) => Promise<UsuarioPublico>;
  sair: () => Promise<void>;
  trocarPerfil: (p: Perfil) => Promise<UsuarioPublico>;
  reiniciar: () => Promise<void>;
  /** Uso da IA do estudante, atualizado após cada chamada que consome cota. */
  uso: UsoIA | null;
  setUso: (u: UsoIA) => void;
  /** Hora do último salvamento no servidor ("21:48"), para o indicador da barra lateral. */
  salvoEm: string | null;
  salvando: boolean;
  /** true: salvando. false: salvo agora. false com erro: o salvamento falhou e o erro fica visível. */
  marcarSalvando: (s: boolean, erro?: string) => void;
  /** Mensagem quando o último salvamento falhou ("Não salvo"). */
  erroSalvar: string | null;
  setErroSalvar: (m: string | null) => void;
  aviso: (texto: string) => void;
}

const SessaoContext = createContext<Ctx | null>(null);

const hora = () => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioPublico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [uso, setUso] = useState<UsoIA | null>(null);
  const [salvoEm, setSalvoEm] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<string | null>(null);

  useEffect(() => {
    api.auth.eu().then(setUsuario).catch(() => setUsuario(null)).finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    if (usuario?.perfil === 'estudante') api.estudante.uso().then(setUso).catch(() => {});
    else setUso(null);
  }, [usuario]);

  const entrar = useCallback(async (e: LoginEntrada) => {
    const u = await api.auth.login(e);
    setUsuario(u);
    return u;
  }, []);

  const sair = useCallback(async () => {
    await api.auth.sair().catch(() => {});
    setUsuario(null);
  }, []);

  const trocarPerfil = useCallback(async (p: Perfil) => {
    await api.auth.sair().catch(() => {});
    const u = await api.auth.login({ email: USUARIOS_DEMO[p].email, senha: SENHA_DEMO, perfil: p, consentimento: true });
    setUsuario(u);
    return u;
  }, []);

  const reiniciar = useCallback(async () => {
    await api.demo.reiniciar();
    setUsuario(null);
    setUso(null);
  }, []);

  const marcarSalvando = useCallback((s: boolean, erro?: string) => {
    setSalvando(s);
    if (s) return;
    if (erro) { setErroSalvar(erro); return; }
    setSalvoEm(hora());
    setErroSalvar(null);
  }, []);

  const aviso = useCallback((texto: string) => { toast(texto); }, []);

  const valor = useMemo(
    () => ({ usuario, carregando, entrar, sair, trocarPerfil, reiniciar, uso, setUso, salvoEm, salvando, marcarSalvando, erroSalvar, setErroSalvar, aviso }),
    [usuario, carregando, entrar, sair, trocarPerfil, reiniciar, uso, salvoEm, salvando, marcarSalvando, erroSalvar, aviso],
  );
  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>;
}

export function useSessao() {
  const c = useContext(SessaoContext);
  if (!c) throw new Error('useSessao fora do SessaoProvider');
  return c;
}

export const fmt = (n: number) => n.toLocaleString('pt-BR');
export const pct = (n: number) => `${Math.round(n * 100)}%`;
