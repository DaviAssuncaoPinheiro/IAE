import { useEffect, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, BookOpen01, CheckCircle, ChevronDown, CpuChip01, Database01, Dataflow03, Inbox01, LogOut04, ShieldTick, Tool02 } from '@untitledui/icons';
import type { Execucao, PassoRastro, TipoPasso } from '@shared/contrato';
import { cx } from '@/utils/cx';
import { reais, tempo, tokens } from './formato';
import type { Icone } from './blocos';

export const PASSO: Record<TipoPasso, { icone: Icone; nome: string }> = {
  entrada: { icone: Inbox01, nome: 'Entrada' },
  protecao: { icone: ShieldTick, nome: 'Proteção' },
  etapa: { icone: Dataflow03, nome: 'Etapa' },
  conhecimento: { icone: BookOpen01, nome: 'Conhecimento' },
  ferramenta: { icone: Tool02, nome: 'Ferramenta' },
  memoria: { icone: Database01, nome: 'Memória' },
  modelo: { icone: CpuChip01, nome: 'Modelo' },
  validacao: { icone: CheckCircle, nome: 'Validação' },
  saida: { icone: LogOut04, nome: 'Saída' },
};

const COR: Record<PassoRastro['status'], { texto: string; icone: string; anel: string; rotulo: string }> = {
  ok: { texto: 'text-code-text', icone: 'text-code-muted bg-white/5 ring-code-border', anel: '', rotulo: 'ok' },
  aviso: { texto: 'text-code-warn', icone: 'text-code-warn bg-[#f2c25c1a] ring-[#f2c25c55]', anel: 'bg-[#f2c25c12]', rotulo: 'aviso' },
  erro: { texto: 'text-code-err', icone: 'text-code-err bg-[#ff8f7a1a] ring-[#ff8f7a55]', anel: 'bg-[#ff8f7a12]', rotulo: 'erro' },
};

const reduzido = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Linha do tempo do rastro: uma linha por passo; o passo problemático vem destacado e aberto. */
export function LinhaTempoRastro({ execucao, className }: { execucao: Execucao; className?: string }) {
  const lista = useRef<HTMLOListElement>(null);
  const problema = useRef<HTMLLIElement>(null);
  const [abertos, setAbertos] = useState<Set<number>>(() => new Set(execucao.passoProblema != null ? [execucao.passoProblema] : []));

  useEffect(() => {
    setAbertos(new Set(execucao.passoProblema != null ? [execucao.passoProblema] : []));
    const el = problema.current;
    const caixa = lista.current;
    if (!el || !caixa) return;
    // Rola só a lista (não a página) até o passo com problema.
    const id = window.requestAnimationFrame(() => {
      const topo = el.offsetTop - caixa.offsetTop - 12;
      caixa.scrollTo({ top: Math.max(0, topo), behavior: reduzido() ? 'auto' : 'smooth' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [execucao.id, execucao.passoProblema]);

  const alternar = (o: number) => setAbertos((s) => { const n = new Set(s); if (n.has(o)) n.delete(o); else n.add(o); return n; });

  return (
    <ol ref={lista} className={cx('scroll-code relative overflow-y-auto px-3 py-3 sm:px-4', className)} aria-label="Passos da execução">
      {execucao.passos.map((p, i) => {
        const cor = COR[p.status];
        const tipo = PASSO[p.tipo];
        const ehProblema = execucao.passoProblema === p.ordem;
        const aberto = abertos.has(p.ordem);
        const temDetalhe = !!(p.entrada || p.saida);
        const ultimo = i === execucao.passos.length - 1;
        const Linha = temDetalhe ? 'button' : 'div';
        return (
          <li key={p.ordem} ref={ehProblema ? problema : undefined} className="relative">
            {!ultimo && <span aria-hidden className="absolute bottom-0 left-[23.5px] top-[42px] w-px bg-code-border" />}
            <div className={cx('rounded-2xl', ehProblema && cx(cor.anel, 'ring-1', p.status === 'erro' ? 'ring-[#ff8f7a66]' : 'ring-[#f2c25c66]'))}>
              <Linha
                {...(temDetalhe ? { type: 'button' as const, onClick: () => alternar(p.ordem), 'aria-expanded': aberto } : {})}
                className={cx(
                  'flex w-full items-start gap-3 rounded-2xl px-2 py-2.5 text-left outline-focus-ring focus-visible:outline-2 sm:gap-3.5',
                  temDetalhe ? 'cursor-pointer hover:bg-white/5' : 'cursor-default',
                )}
              >
                <span className={cx('relative z-10 grid size-8 shrink-0 place-items-center rounded-full ring-1', cor.icone)}>
                  <tipo.icone className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-mono text-xs text-code-gutter">{String(p.ordem).padStart(2, '0')}</span>
                    <span className={cx('text-sm font-semibold', cor.texto)}>{p.titulo}</span>
                    <span className="sr-only">. Tipo: {tipo.nome}. Situação: {cor.rotulo}.</span>
                    {ehProblema && (
                      <span className={cx('inline-flex items-center gap-1 self-center rounded-full px-2 py-px text-xs font-semibold', p.status === 'erro' ? 'bg-[#ff8f7a26] text-code-err' : 'bg-[#f2c25c26] text-code-warn')}>
                        {p.status === 'erro' ? <AlertCircle className="size-3.5" aria-hidden /> : <AlertTriangle className="size-3.5" aria-hidden />}
                        Aqui algo deu errado
                      </span>
                    )}
                  </span>
                  <span className="mt-0.5 block text-sm leading-snug text-code-muted">{p.detalhe}</span>
                  <span className="mt-1 flex gap-3 font-mono text-xs text-code-muted sm:hidden">
                    <span>{tokens(p.tokens)}</span><span>{tempo(p.ms)}</span>
                  </span>
                </span>
                <span className="hidden shrink-0 items-center gap-4 pt-0.5 font-mono text-xs text-code-muted sm:flex">
                  <span className="w-20 text-right">{tokens(p.tokens)}</span>
                  <span className="w-14 text-right">{tempo(p.ms)}</span>
                </span>
                <ChevronDown aria-hidden className={cx('mt-1 size-4 shrink-0 text-code-muted transition-transform', aberto && 'rotate-180', !temDetalhe && 'invisible')} />
              </Linha>
              {aberto && temDetalhe && (
                <div className="flex flex-col gap-2 pb-3 pl-12 pr-2 sm:pl-14">
                  {p.entrada != null && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-code-gutter">Entrada</p>
                      <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-code-chrome px-3 py-2 font-mono text-xs leading-relaxed text-code-text">{p.entrada}</pre>
                    </div>
                  )}
                  {p.saida != null && (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-code-gutter">Saída</p>
                      <pre className={cx('mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-code-chrome px-3 py-2 font-mono text-xs leading-relaxed', p.status === 'ok' ? 'text-code-string' : cor.texto)}>{p.saida}</pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const ROTULOS_JSON: Record<string, string> = { categoria: 'Categoria', prioridade: 'Prioridade', confianca: 'Confiança', revisao_humana: 'Revisão humana', fonte: 'Fonte' };

function valorJson(k: string, v: unknown) {
  if (typeof v === 'boolean') return v ? 'sim' : 'não';
  if (typeof v === 'number' && k === 'confianca') return v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return String(v);
}

/** Saída do agente e números da execução (tokens, custo, tempo). */
export function ResumoExecucao({ execucao }: { execucao: Execucao }) {
  const j = execucao.saida.json;
  const campos = j ? Object.entries(j).filter(([, v]) => v !== undefined && v !== null) : [];
  return (
    <div className="border-t border-code-border bg-code-chrome">
      <div className="px-4 pt-3 sm:px-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-code-gutter">Saída do agente</p>
        {j ? (
          <dl className="mt-2 flex flex-wrap gap-1.5">
            {campos.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-1.5 rounded-full bg-white/5 px-3 py-1 text-sm ring-1 ring-code-border">
                <dt className="text-code-muted">{ROTULOS_JSON[k] ?? k}</dt>
                <dd className="font-mono font-semibold text-code-text">{valorJson(k, v)}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-code-warn"><AlertTriangle className="size-4" aria-hidden /> A saída não é um JSON válido. Veja o texto devolvido:</p>
        )}
        <pre className="scroll-code mt-2 max-h-32 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-code-bg px-3 py-2 font-mono text-xs leading-relaxed text-code-string">{j ? JSON.stringify(j, null, 2) : execucao.saida.bruta || '(vazio)'}</pre>
      </div>
      <dl className="mt-3 grid grid-cols-3 border-t border-code-border text-center">
        {[
          ['Tokens', execucao.tokens.toLocaleString('pt-BR')],
          ['Custo', reais(execucao.custo)],
          ['Tempo', tempo(execucao.ms)],
        ].map(([r, v]) => (
          <div key={r} className="px-2 py-2.5 not-last:border-r not-last:border-code-border">
            <dt className="text-xs text-code-muted">{r}</dt>
            <dd className="num font-mono text-sm font-semibold text-code-text">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Painel escuro completo: cabeçalho, linha do tempo e resumo. Usado na Execução e no "Ver rastro" da banca. */
export function PainelRastro({ execucao, titulo = 'Rastro da execução', acoes, className, classeLista }: { execucao: Execucao; titulo?: string; acoes?: React.ReactNode; className?: string; classeLista?: string }) {
  const n = execucao.passos.length;
  const problema = execucao.passos.find((p) => p.ordem === execucao.passoProblema);
  return (
    <section aria-label={titulo} className={cx('flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-code-bg shadow-md', className)}>
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-code-border px-4 py-3 sm:px-5">
        <h2 className="text-sm font-semibold text-code-text">{titulo}</h2>
        <span className="text-xs text-code-muted">{n} passos · agente versão {execucao.agenteVersao}</span>
        <span className={cx('text-xs font-semibold', problema ? (problema.status === 'erro' ? 'text-code-err' : 'text-code-warn') : 'text-code-ok')}>
          {problema ? `Problema no passo ${problema.ordem}` : 'Sem problemas no caminho'}
        </span>
        {acoes && <div className="ml-auto">{acoes}</div>}
      </div>
      <div className="shrink-0 border-b border-code-border px-4 py-2.5 sm:px-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-code-gutter">Chamado</p>
        <p className="mt-0.5 line-clamp-3 font-mono text-xs leading-relaxed text-code-text">{execucao.entrada}</p>
      </div>
      <LinhaTempoRastro execucao={execucao} className={cx('min-h-0 flex-1', classeLista)} />
      <ResumoExecucao execucao={execucao} />
    </section>
  );
}
