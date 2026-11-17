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

/** O prazo da atribuição já passou? */
export const prazoEncerrado = (e: Entrega) => new Date(e.atribuicao.prazo).getTime() < Date.now();

/** Entrega finalizada ou com prazo encerrado: tudo fica só para consulta. */
export const entregaTravada = (e: Entrega) => Boolean(e.finalizadaEm) || prazoEncerrado(e);

type Salvar = () => Promise<Entrega>;

interface Ctx {
  entrega: Entrega;
  /** Troca a entrega local pela versão do servidor. Aceita função para não sobrescrever com dados antigos. */
  setEntrega: (e: Entrega | ((anterior: Entrega) => Entrega)) => void;
  recarregar: () => Promise<void>;
  /**
   * Salva com atraso (salvamento automático). Só a última chamada de cada chave dentro da janela vai ao servidor.
   * Se falhar por rede ou servidor, tenta de novo; se o servidor recusar, mostra "Não salvo" com o motivo.
   */
  salvarDepois: (chave: string, fn: Salvar, atrasoMs?: number) => void;
  /** Envia já tudo o que está pendente e espera terminar. Devolve false se algo não foi salvo. */
  salvarAgora: () => Promise<boolean>;
}

const EntregaContext = createContext<Ctx | null>(null);

export function EntregaProvider({ atribuicaoId, children, carregando, erro }: { atribuicaoId: string; children: ReactNode; carregando: ReactNode; erro: (msg: string) => ReactNode }) {
  const [entrega, setEntregaBruta] = useState<Entrega | null>(null);
  const [falha, setFalha] = useState<string | null>(null);
  const { marcarSalvando } = useSessao();
  const timers = useRef<Record<string, number>>({});
  const pendentes = useRef<Record<string, Salvar>>({});
  const emCurso = useRef<Record<string, Promise<boolean>>>({});

  const setEntrega = useCallback<Ctx['setEntrega']>((e) => {
    setEntregaBruta((anterior) => (typeof e === 'function' ? (anterior ? e(anterior) : anterior) : e));
  }, []);

  const recarregar = useCallback(async () => {
    try {
      setEntregaBruta(await api.entregas.porAtribuicao(atribuicaoId));
      setFalha(null);
    } catch (e) {
      setFalha(e instanceof ApiErro ? e.message : 'Não foi possível abrir o desafio.');
    }
  }, [atribuicaoId]);

  useEffect(() => { void recarregar(); }, [recarregar]);

  const executar = useCallback(async (chave: string): Promise<boolean> => {
    window.clearTimeout(timers.current[chave]);
    const anterior = emCurso.current[chave];
    if (anterior) await anterior; // mantém a ordem das gravações da mesma chave
    const fn = pendentes.current[chave];
    if (!fn) return true;
    delete pendentes.current[chave];
    const promessa = (async () => {
      try {
        setEntregaBruta(await fn());
        if (!Object.keys(pendentes.current).length) marcarSalvando(false);
        return true;
      } catch (e) {
        const recusado = e instanceof ApiErro && e.status >= 400 && e.status < 500;
        if (!recusado && !pendentes.current[chave]) {
          // rede ou servidor fora: guarda a gravação e tenta de novo em alguns segundos
          pendentes.current[chave] = fn;
          timers.current[chave] = window.setTimeout(() => { void executar(chave); }, 4000);
          marcarSalvando(false, 'Sem conexão. Tentando de novo.');
        } else if (recusado) {
          marcarSalvando(false, (e as ApiErro).message);
        }
        return false;
      }
    })();
    emCurso.current[chave] = promessa;
    const ok = await promessa;
    if (emCurso.current[chave] === promessa) delete emCurso.current[chave];
    return ok;
  }, [marcarSalvando]);

  const salvarDepois = useCallback<Ctx['salvarDepois']>((chave, fn, atrasoMs = 700) => {
    window.clearTimeout(timers.current[chave]);
    pendentes.current[chave] = fn;
    marcarSalvando(true);
    timers.current[chave] = window.setTimeout(() => { void executar(chave); }, atrasoMs);
  }, [executar, marcarSalvando]);

  const salvarAgora = useCallback(async () => {
    const chaves = new Set([...Object.keys(pendentes.current), ...Object.keys(emCurso.current)]);
    const resultados = await Promise.all([...chaves].map((c) => executar(c)));
    return resultados.every(Boolean);
  }, [executar]);

  // Ao sair do desafio, envia o que ficou pendente.
  useEffect(() => () => { void salvarAgora(); }, [salvarAgora]);

  // Recarregar, fechar a aba ou trocar de app: envia na hora o que ainda espera o atraso do salvamento automático.
  // As gravações saem com keepalive (ver api.ts), então terminam mesmo com a página indo embora.
  useEffect(() => {
    const aoEsconder = () => { if (document.visibilityState === 'hidden') void salvarAgora(); };
    const aoSair = () => { void salvarAgora(); };
    document.addEventListener('visibilitychange', aoEsconder);
    window.addEventListener('pagehide', aoSair);
    return () => {
      document.removeEventListener('visibilitychange', aoEsconder);
      window.removeEventListener('pagehide', aoSair);
    };
  }, [salvarAgora]);

  if (falha) return <>{erro(falha)}</>;
  if (!entrega) return <>{carregando}</>;
  return <EntregaContext.Provider value={{ entrega, setEntrega, recarregar, salvarDepois, salvarAgora }}>{children}</EntregaContext.Provider>;
}

export function useEntrega() {
  const c = useContext(EntregaContext);
  if (!c) throw new Error('useEntrega fora do EntregaProvider');
  return c;
}
