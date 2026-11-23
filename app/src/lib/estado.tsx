import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { aulas } from '@/conteudo/aulas';
import { configInicial, sanitizarConfig, type Config } from './montagem';
import type { Execucao } from './avaliacao';

export type Decisao = 'aceitei' | 'adaptei' | 'descartei';

export interface ProgressoAula {
  passo: number;
  concluida: boolean;
  respostas: Record<number, number>;
}

export interface Tentativa {
  nota: number;
  modo: Execucao['modo'];
  em: string;
}

export interface EstadoMissao {
  plano: { risco: string; sucesso: string; humano: string };
  planoEnviado: boolean;
  config: Config;
  tentativas: Tentativa[];
  ultima: Execucao | null;
  dicas: Record<string, number>;
  diario: {
    bloco: string;
    blocoPorque: string;
    dica: { decisao?: Decisao; porque: string };
    limite: string;
  };
  concluida: boolean;
}

export interface Estado {
  nome: string;
  aulas: Record<number, ProgressoAula>;
  missao: EstadoMissao;
  iniciadoEm: string | null;
}

const missaoInicial: EstadoMissao = {
  plano: { risco: '', sucesso: '', humano: '' },
  planoEnviado: false,
  config: configInicial,
  tentativas: [],
  ultima: null,
  dicas: {},
  diario: { bloco: '', blocoPorque: '', dica: { porque: '' }, limite: '' },
  concluida: false,
};

const estadoInicial: Estado = { nome: '', aulas: {}, missao: missaoInicial, iniciadoEm: null };

const CHAVE = 'agentlab-v2';

function carregar(): Estado {
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (!bruto) return estadoInicial;
    const salvo = JSON.parse(bruto) as Partial<Estado>;
    const missao = { ...missaoInicial, ...(salvo.missao ?? {}) };
    missao.config = sanitizarConfig(missao.config);
    return { ...estadoInicial, ...salvo, missao };
  } catch {
    return estadoInicial;
  }
}

interface Ctx {
  estado: Estado;
  definirNome: (nome: string) => void;
  atualizarAula: (id: number, parcial: Partial<ProgressoAula>) => void;
  atualizarMissao: (parcial: Partial<EstadoMissao> | ((m: EstadoMissao) => Partial<EstadoMissao>)) => void;
  reiniciar: () => void;
}

const Contexto = createContext<Ctx | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(carregar);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {
      /* armazenamento indisponível (aba anônima, bloqueio): segue em memória */
    }
  }, [estado]);

  const definirNome = useCallback((nome: string) => {
    setEstado((e) => ({ ...e, nome: nome.trim().slice(0, 40), iniciadoEm: e.iniciadoEm ?? new Date().toISOString() }));
  }, []);

  const atualizarAula = useCallback((id: number, parcial: Partial<ProgressoAula>) => {
    setEstado((e) => {
      const atual = e.aulas[id] ?? { passo: 0, concluida: false, respostas: {} };
      return { ...e, aulas: { ...e.aulas, [id]: { ...atual, ...parcial } } };
    });
  }, []);

  const atualizarMissao = useCallback<Ctx['atualizarMissao']>((parcial) => {
    setEstado((e) => ({ ...e, missao: { ...e.missao, ...(typeof parcial === 'function' ? parcial(e.missao) : parcial) } }));
  }, []);

  const reiniciar = useCallback(() => {
    try {
      window.localStorage.removeItem(CHAVE);
    } catch {
      /* ignora */
    }
    setEstado(estadoInicial);
  }, []);

  const valor = useMemo(() => ({ estado, definirNome, atualizarAula, atualizarMissao, reiniciar }), [estado, definirNome, atualizarAula, atualizarMissao, reiniciar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useEstado() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useEstado fora do EstadoProvider');
  return ctx;
}

export function progressoGeral(e: Estado) {
  const feitas = aulas.filter((a) => e.aulas[a.id]?.concluida).length;
  const total = aulas.length + 1;
  return { feitas, missao: e.missao.concluida, pct: (feitas + (e.missao.concluida ? 1 : 0)) / total };
}

export const melhorNota = (m: EstadoMissao) => m.tentativas.reduce((max, t) => Math.max(max, t.nota), 0);
