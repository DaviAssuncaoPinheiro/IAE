import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Perfil } from '../data/usuarios';
import { especificacaoVazia, type Decisao, type Especificacao } from '../data/desafio';
import { configInicial, sanitizarConfig, type Config } from './montagem';
import type { Execucao } from './avaliacao';
import { cotaInicial, turmasIniciais, type Turma } from '../data/turmas';

export interface MensagemTutor {
  id: string;
  autor: 'tutor' | 'aluno';
  texto: string;
  nivel?: 1 | 2 | 3;
  rotulo?: string;
  criterio?: string;
  recusa?: boolean;
}

export interface RegistroDiario {
  decisao?: Decisao;
  justificativa: string;
}

export interface Atribuicao {
  id: string;
  turmaId: string;
  desafioId: string;
  prazo: string;
  nivelMaximoDica: 1 | 2 | 3;
}

export interface EstadoDemo {
  perfil: Perfil | null;
  consentimentoEm: string | null;
  /** Seções lidas no formato "aulaId:secaoId". */
  secoesLidas: string[];
  aulasConcluidas: number[];
  respostasChecagem: Record<string, string>;
  especificacao: Especificacao;
  especificacaoEnviada: boolean;
  config: Config;
  execucoes: number;
  primeira: Execucao | null;
  ultima: Execucao | null;
  /** Configuração usada no último teste (para saber se o resultado está desatualizado). */
  configTestada: Config | null;
  entrega: Execucao | null;
  notas: number[];
  mensagens: MensagemTutor[];
  /** Nível de dica já revelado por critério (1 a 3). */
  dicasPorCriterio: Record<string, number>;
  tokensUsados: number;
  entregaEnviada: boolean;
  diario: Record<string, RegistroDiario>;
  entregaFinalizada: boolean;
  turmas: Turma[];
  atribuicoes: Atribuicao[];
  cota: { limiteTurma: number; limitePorEstudante: number; alerta: number };
  salvoEm: string | null;
}

/** Relógio fixo da demonstração (quinta-feira, 22/10/2026, à noite), para as telas ficarem coerentes. */
export const RELOGIO_DEMO = '21:48';

export const LIMITE_ESTUDANTE_INICIAL = cotaInicial.limitePorEstudante;

const estadoInicial: EstadoDemo = {
  perfil: null,
  consentimentoEm: null,
  secoesLidas: [],
  aulasConcluidas: [],
  respostasChecagem: {},
  especificacao: especificacaoVazia,
  especificacaoEnviada: false,
  config: configInicial,
  execucoes: 0,
  primeira: null,
  ultima: null,
  configTestada: null,
  entrega: null,
  notas: [],
  mensagens: [],
  dicasPorCriterio: {},
  tokensUsados: 27_412,
  entregaEnviada: false,
  diario: {},
  entregaFinalizada: false,
  turmas: turmasIniciais,
  atribuicoes: [
    { id: 'at-1', turmaId: 'es-a', desafioId: 'triagem-chamados', prazo: '2026-10-31T23:59', nivelMaximoDica: 3 },
  ],
  cota: { limiteTurma: cotaInicial.limiteTurma, limitePorEstudante: cotaInicial.limitePorEstudante, alerta: cotaInicial.alerta },
  salvoEm: null,
};

const CHAVE = 'agentlab-demo-v2';

function carregar(): EstadoDemo {
  try {
    const bruto = window.localStorage.getItem(CHAVE);
    if (!bruto) return estadoInicial;
    const salvo = { ...estadoInicial, ...(JSON.parse(bruto) as Partial<EstadoDemo>) };
    return { ...salvo, config: sanitizarConfig(salvo.config) };
  } catch {
    return estadoInicial;
  }
}

interface Ctx {
  estado: EstadoDemo;
  atualizar: (parcial: Partial<EstadoDemo> | ((e: EstadoDemo) => Partial<EstadoDemo>)) => void;
  reiniciar: () => void;
  salvando: boolean;
  toast: { texto: string; id: number } | null;
  mostrarToast: (texto: string) => void;
}

const DemoContext = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoDemo>(carregar);
  const [salvando, setSalvando] = useState(false);
  const [toast, setToast] = useState<Ctx['toast']>(null);
  const timer = useRef<number | undefined>(undefined);
  const primeira = useRef(true);

  // Autosave (RNF08): grava no navegador com um pequeno atraso e mostra o indicador.
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    // Grava imediatamente (nada se perde ao recarregar); o indicador "Salvando…" é só feedback visual.
    const agora = RELOGIO_DEMO;
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify({ ...estado, salvoEm: agora }));
    } catch {
      /* armazenamento indisponível: segue só em memória */
    }
    setSalvando(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setSalvando(false);
      setEstado((e) => (e.salvoEm === agora ? e : { ...e, salvoEm: agora }));
    }, 600);
    return () => window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify({ ...estado, salvoEm: null })]);

  const atualizar = useCallback<Ctx['atualizar']>((parcial) => {
    setEstado((e) => ({ ...e, ...(typeof parcial === 'function' ? parcial(e) : parcial) }));
  }, []);

  const reiniciar = useCallback(() => {
    try {
      window.localStorage.removeItem(CHAVE);
    } catch {
      /* ignora */
    }
    setEstado(estadoInicial);
  }, []);

  const mostrarToast = useCallback((texto: string) => {
    setToast({ texto, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const valor = useMemo(() => ({ estado, atualizar, reiniciar, salvando, toast, mostrarToast }), [estado, atualizar, reiniciar, salvando, toast, mostrarToast]);
  return <DemoContext.Provider value={valor}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo fora do DemoProvider');
  return ctx;
}

export const fmt = (n: number) => n.toLocaleString('pt-BR');
export const pct = (n: number) => `${Math.round(n * 100)}%`;
