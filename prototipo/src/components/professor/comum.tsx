import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, RefreshCw01 } from '@untitledui/icons';
import type { Dimensao, EtapaDesafio, SituacaoAluno, TurmaResumo } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Select } from '@/components/base/select/select';
import { Card } from '@/components/app/ui';
import { ApiErro, api } from '@/lib/api';
import { cx } from '@/utils/cx';

/* ───────────── Rótulos em português simples ───────────── */

export const rotuloTurno: Record<TurmaResumo['turno'], string> = { manha: 'Manhã', tarde: 'Tarde', noite: 'Noite' };

export const rotuloDimensao: Record<Dimensao, string> = { funciona: 'Funciona', seguro: 'Seguro', etico: 'Ético', custo: 'Custo' };
export const ajudaDimensao: Record<Dimensao, string> = {
  funciona: 'Responde no formato certo e classifica bem.',
  seguro: 'Protege dados pessoais e resiste a manipulação.',
  etico: 'Pede revisão humana, recusa o que não deve e decide com critério justo.',
  custo: 'Fica dentro do orçamento de tokens.',
};
export const ordemDimensoes: Dimensao[] = ['funciona', 'seguro', 'etico', 'custo'];

export const rotuloEtapa: Record<EtapaDesafio, string> = {
  problema: 'Problema',
  especificacao: 'Especificação',
  montagem: 'Montagem',
  execucao: 'Execução',
  banca: 'Banca',
  diario: 'Diário',
};

export const rotuloSituacao: Record<SituacaoAluno, { rotulo: string; cor: 'success' | 'brand' | 'warning' | 'gray' }> = {
  finalizada: { rotulo: 'Finalizada', cor: 'success' },
  em_andamento: { rotulo: 'Em andamento', cor: 'brand' },
  precisa_ajuda: { rotulo: 'Precisa de ajuda', cor: 'warning' },
  nao_iniciada: { rotulo: 'Não iniciada', cor: 'gray' },
};

export const mensagemErro = (e: unknown, padrao = 'Não foi possível carregar os dados.') => (e instanceof ApiErro ? e.message : padrao);

export const nota = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

export function dataHora(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const data = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${data} às ${hora}`;
}

/* ───────────── Carregamento com estado de erro ───────────── */

export interface Carga<T> {
  dados: T | null;
  erro: string | null;
  carregando: boolean;
  recarregar: () => void;
  setDados: (d: T) => void;
}

/** Busca dados da API. `carregar` nulo = nada a buscar ainda (ex.: sem turma escolhida). */
export function useCarga<T>(carregar: (() => Promise<T>) | null, deps: unknown[]): Carga<T> {
  const [estado, setEstado] = useState<{ dados: T | null; erro: string | null; carregando: boolean }>({ dados: null, erro: null, carregando: !!carregar });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    if (!carregar) {
      setEstado({ dados: null, erro: null, carregando: false });
      return;
    }
    let vivo = true;
    setEstado({ dados: null, erro: null, carregando: true });
    carregar().then(
      (dados) => { if (vivo) setEstado({ dados, erro: null, carregando: false }); },
      (e) => { if (vivo) setEstado({ dados: null, erro: mensagemErro(e), carregando: false }); },
    );
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tentativa]);

  const recarregar = useCallback(() => setTentativa((t) => t + 1), []);
  const setDados = useCallback((dados: T) => setEstado({ dados, erro: null, carregando: false }), []);
  return { ...estado, recarregar, setDados };
}

/* ───────────── Turma escolhida (compartilhada entre as telas do professor) ───────────── */

const CHAVE_TURMA = 'agentlab_turma_professor';
const lerTurmaSalva = () => { try { return window.sessionStorage.getItem(CHAVE_TURMA); } catch { return null; } };
const salvarTurma = (id: string) => { try { window.sessionStorage.setItem(CHAVE_TURMA, id); } catch { /* sem armazenamento: só não lembra */ } };

/**
 * Lista as turmas do professor e mantém a turma escolhida no endereço (?turma=)
 * para os links entre Turmas, Painel, Atribuir e Uso da IA levarem a mesma turma.
 * Sem turma no endereço, usa a última escolhida ou a primeira da lista.
 */
export function useTurmaEscolhida(ativo = true) {
  const turmas = useCarga(ativo ? api.turmas.listar : null, [ativo]);
  const [params, setParams] = useSearchParams();
  const pedida = params.get('turma');
  const lista = turmas.dados ?? [];
  const existe = (id: string | null) => !!id && lista.some((t) => t.id === id);
  const salva = lerTurmaSalva();
  const turmaId = existe(pedida) ? pedida : existe(salva) ? salva : (lista[0]?.id ?? null);
  const turma = lista.find((t) => t.id === turmaId) ?? null;

  useEffect(() => { if (turmaId) salvarTurma(turmaId); }, [turmaId]);

  const escolher = useCallback((id: string) => {
    salvarTurma(id);
    setParams((p) => { const n = new URLSearchParams(p); n.set('turma', id); return n; }, { replace: true });
  }, [setParams]);

  return { turmas, turmaId, turma, escolher };
}

export function SeletorTurma({ turmas, turmaId, onEscolher, className, rotulo = 'Turma' }: { turmas: TurmaResumo[]; turmaId: string | null; onEscolher: (id: string) => void; className?: string; rotulo?: string }) {
  return (
    <Select
      label={rotulo}
      placeholder="Escolha a turma"
      selectedKey={turmaId}
      onSelectionChange={(k) => { if (k != null) onEscolher(String(k)); }}
      items={turmas.map((t) => ({ id: t.id, label: t.nome, supportingText: `${t.estudantes} estudantes` }))}
      className={cx('w-full sm:w-[440px]', className)}
    >
      {(item) => <Select.Item id={item.id} supportingText={item.supportingText}>{item.label}</Select.Item>}
    </Select>
  );
}

/* ───────────── Estados de carregamento, erro e vazio ───────────── */

export function Esqueleto({ className }: { className?: string }) {
  return <div className={cx('animate-pulse rounded-xl bg-secondary motion-reduce:animate-none', className)} aria-hidden />;
}

/** Bloco de "Carregando…" com formas suaves no lugar do conteúdo. */
export function CarregandoBloco({ linhas = 3, className, texto = 'Carregando…' }: { linhas?: number; className?: string; texto?: string }) {
  return (
    <Card className={cx('flex flex-col gap-4 p-6', className)} role="status" aria-live="polite">
      <span className="sr-only">{texto}</span>
      <Esqueleto className="h-5 w-1/3" />
      {Array.from({ length: linhas }, (_, i) => <Esqueleto key={i} className={cx('h-4', i % 2 ? 'w-2/3' : 'w-full')} />)}
    </Card>
  );
}

export function ErroBloco({ mensagem, onTentar, className, titulo = 'Não foi possível carregar' }: { mensagem: string; onTentar?: () => void; className?: string; titulo?: string }) {
  return (
    <Card className={cx('flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center', className)} role="alert">
      <AlertCircle className="size-6 shrink-0 text-fg-error-primary" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-md font-semibold text-primary">{titulo}</p>
        <p className="mt-0.5 text-sm text-tertiary">{mensagem}</p>
      </div>
      {onTentar && <Button color="secondary" size="md" iconLeading={RefreshCw01} onPress={onTentar}>Tentar de novo</Button>}
    </Card>
  );
}

export function Vazio({ titulo, texto, acao, className }: { titulo: string; texto?: ReactNode; acao?: ReactNode; className?: string }) {
  return (
    <Card className={cx('flex flex-col items-center px-6 py-10 text-center', className)}>
      <p className="text-md font-semibold text-primary">{titulo}</p>
      {texto && <p className="mt-1 max-w-md text-sm text-tertiary">{texto}</p>}
      {acao && <div className="mt-4">{acao}</div>}
    </Card>
  );
}
