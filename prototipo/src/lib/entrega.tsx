import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Entrega, EtapaDesafio } from '@shared/contrato';
import { api, ApiErro } from './api';
import { useSessao } from './sessao';

export const ETAPAS: { slug: EtapaDesafio; rotulo: string; titulo: string; apoio: string }[] = [
  { slug: 'problema', rotulo: 'Problema', titulo: 'Entenda o problema', apoio: 'Leia o caso da empresa, os dados de exemplo e as regras.' },
  { slug: 'especificacao', rotulo: 'Especificação', titulo: 'Escreva a especificação', apoio: 'Cada critério de aceite vira um caso de teste.' },
  { slug: 'montagem', rotulo: 'Montagem', titulo: 'Monte seu agente', apoio: 'Ligue os blocos e configure cada um.' },
  { slug: 'execucao', rotulo: 'Execução', titulo: 'Rode e veja por dentro', apoio: 'Escolha um caso e acompanhe cada passo do agente.' },
  { slug: 'banca', rotulo: 'Banca', titulo: 'Passe pela banca', apoio: 'Todos os testes de uma vez: funciona, seguro, ético e custo.' },
  { slug: 'diario', rotulo: 'Diário', titulo: 'Registre suas decisões', apoio: 'Diga o que aceitou, adaptou ou descartou da IA.' },
];

interface Ctx {
  entrega: Entrega;
  /** Troca a entrega local pela versão devolvida pelo servidor. */
  setEntrega: (e: Entrega) => void;
  recarregar: () => Promise<void>;
  /**
   * Salva com atraso (salvamento automático). Chame a cada mudança; só a última chamada
   * dentro da janela vai ao servidor. Atualiza o indicador "Salvando… / Salvo às".
   */
  salvarDepois: (chave: string, fn: () => Promise<Entrega>, atrasoMs?: number) => void;
}

const EntregaContext = createContext<Ctx | null>(null);

export function EntregaProvider({ atribuicaoId, children, carregando, erro }: { atribuicaoId: string; children: ReactNode; carregando: ReactNode; erro: (msg: string) => ReactNode }) {
  const [entrega, setEntrega] = useState<Entrega | null>(null);
  const [falha, setFalha] = useState<string | null>(null);
  const { marcarSalvando } = useSessao();
  const timers = useRef<Record<string, number>>({});

  const recarregar = useCallback(async () => {
    try {
      setEntrega(await api.entregas.porAtribuicao(atribuicaoId));
      setFalha(null);
    } catch (e) {
      setFalha(e instanceof ApiErro ? e.message : 'Não foi possível abrir o desafio.');
    }
  }, [atribuicaoId]);

  useEffect(() => { void recarregar(); }, [recarregar]);

  const salvarDepois = useCallback<Ctx['salvarDepois']>((chave, fn, atrasoMs = 700) => {
    window.clearTimeout(timers.current[chave]);
    marcarSalvando(true);
    timers.current[chave] = window.setTimeout(async () => {
      try {
        setEntrega(await fn());
      } catch {
        /* o próximo salvamento tenta de novo */
      } finally {
        marcarSalvando(false);
      }
    }, atrasoMs);
  }, [marcarSalvando]);

  if (falha) return <>{erro(falha)}</>;
  if (!entrega) return <>{carregando}</>;
  return <EntregaContext.Provider value={{ entrega, setEntrega, recarregar, salvarDepois }}>{children}</EntregaContext.Provider>;
}

export function useEntrega() {
  const c = useContext(EntregaContext);
  if (!c) throw new Error('useEntrega fora do EntregaProvider');
  return c;
}
