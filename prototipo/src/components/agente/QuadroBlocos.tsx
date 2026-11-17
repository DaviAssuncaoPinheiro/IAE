import { useState, type DragEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDown, ArrowUp, Inbox01, LogOut04, Trash01 } from '@untitledui/icons';
import type { Bloco, DesafioDetalhe, IdBloco, ProblemaAgente } from '@shared/contrato';
import { cx } from '@/utils/cx';
import { COR_ESTADO, estadoBloco, META, resumoBloco, ROTULO_ESTADO } from './blocos';
import { TIPO_ARRASTO } from './PaletaBlocos';

const TIPO_ORDEM = 'application/x-agentlab-ordem';

function Ligacao() {
  return (
    <div aria-hidden className="flex flex-col items-center">
      <span className="h-5 w-0.5 rounded-full bg-border-primary" />
      <svg width="12" height="7" viewBox="0 0 12 7" className="-mt-px text-border-primary"><path d="M1 1l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}

function NoFixo({ icone: Icone, titulo, apoio }: { icone: typeof Inbox01; titulo: string; apoio: string }) {
  return (
    <div className="mx-auto flex w-fit max-w-full items-center gap-2.5 rounded-full bg-primary py-2 pl-2 pr-4 shadow-xs ring-1 ring-secondary">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-fg-tertiary"><Icone className="size-4" aria-hidden /></span>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-primary">{titulo}</span>
        <span className="block truncate text-xs text-tertiary">{apoio}</span>
      </span>
    </div>
  );
}

const botaoCtl = 'grid size-8 place-items-center rounded-full text-fg-quaternary outline-focus-ring transition hover:bg-primary_hover hover:text-fg-secondary focus-visible:outline-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * Quadro de blocos: fundo pontilhado, nó fixo de entrada e de saída,
 * blocos do agente em ordem de fluxo, ligados por linhas.
 */
export function QuadroBlocos({
  blocos, desafio, selecionado, problemas, aoSelecionar, aoMover, aoRemover, aoSoltarTipo,
}: {
  blocos: Bloco[];
  desafio: DesafioDetalhe;
  selecionado: string | null;
  problemas: ProblemaAgente[] | undefined;
  aoSelecionar: (id: string) => void;
  aoMover: (de: number, para: number) => void;
  aoRemover: (id: string) => void;
  aoSoltarTipo: (t: IdBloco, posicao: number) => void;
}) {
  const [alvo, setAlvo] = useState<number | null>(null);

  const soltar = (e: DragEvent, posicao: number) => {
    e.preventDefault();
    setAlvo(null);
    const tipo = e.dataTransfer.getData(TIPO_ARRASTO) as IdBloco;
    if (tipo) return aoSoltarTipo(tipo, posicao);
    const de = Number(e.dataTransfer.getData(TIPO_ORDEM));
    if (Number.isInteger(de) && e.dataTransfer.types.includes(TIPO_ORDEM)) aoMover(de, de < posicao ? posicao - 1 : posicao);
  };
  const sobre = (e: DragEvent, posicao: number) => {
    if (!e.dataTransfer.types.includes(TIPO_ARRASTO) && !e.dataTransfer.types.includes(TIPO_ORDEM)) return;
    e.preventDefault();
    if (alvo !== posicao) setAlvo(posicao);
  };

  return (
    <section
      aria-labelledby="quadro-h"
      className="relative overflow-hidden rounded-[20px] bg-secondary p-4 ring-1 ring-secondary sm:p-6"
      style={{ backgroundImage: 'radial-gradient(circle, var(--color-border-primary) 1px, transparent 1.4px)', backgroundSize: '18px 18px' }}
      onDragOver={(e) => sobre(e, blocos.length)}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setAlvo(null); }}
      onDrop={(e) => soltar(e, blocos.length)}
    >
      <h2 id="quadro-h" className="sr-only">Quadro do agente</h2>
      <NoFixo icone={Inbox01} titulo="Chamado chega" apoio="Texto enviado pelo cliente" />
      <Ligacao />

      <ol className="mx-auto flex w-full max-w-[460px] flex-col" aria-label="Blocos do agente, na ordem do fluxo">
        <AnimatePresence initial={false}>
          {blocos.map((b, i) => {
            const meta = META[b.tipo];
            const estado = estadoBloco(b.tipo, problemas);
            const ativo = b.id === selecionado;
            return (
              <motion.li
                key={b.id}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.18 }}
                onDragOver={(e) => { e.stopPropagation(); sobre(e, i); }}
                onDrop={(e) => { e.stopPropagation(); soltar(e, i); }}
              >
                {alvo === i && <div aria-hidden className="mb-2 h-1 rounded-full bg-brand-solid" />}
                <div
                  draggable
                  onDragStart={(e) => { e.dataTransfer.setData(TIPO_ORDEM, String(i)); e.dataTransfer.effectAllowed = 'move'; }}
                  onDragEnd={() => setAlvo(null)}
                  className={cx(
                    'flex items-stretch rounded-[20px] bg-primary shadow-xs ring-1 transition',
                    ativo ? 'ring-2 ring-brand' : 'ring-secondary hover:ring-primary',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => aoSelecionar(b.id)}
                    aria-pressed={ativo}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-l-[20px] p-3 text-left outline-focus-ring focus-visible:outline-2 focus-visible:-outline-offset-2 sm:p-3.5"
                  >
                    <span className={cx('grid size-10 shrink-0 place-items-center rounded-xl', meta.tom)}>
                      <meta.icone className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-md font-semibold text-primary">{meta.nome}</span>
                        <span className={cx('size-2 shrink-0 rounded-full', COR_ESTADO[estado])} aria-hidden />
                        <span className="sr-only">{ROTULO_ESTADO[estado]}.</span>
                      </span>
                      <span className="line-clamp-2 block text-sm text-tertiary sm:line-clamp-1">{resumoBloco(b, desafio)}</span>
                    </span>
                  </button>
                  <div className="flex shrink-0 items-center gap-0.5 pr-2">
                    <button type="button" className={botaoCtl} onClick={() => aoMover(i, i - 1)} disabled={i === 0} aria-label={`Subir ${meta.nome}`}>
                      <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button type="button" className={botaoCtl} onClick={() => aoMover(i, i + 1)} disabled={i === blocos.length - 1} aria-label={`Descer ${meta.nome}`}>
                      <ArrowDown className="size-4" aria-hidden />
                    </button>
                    <button type="button" className={cx(botaoCtl, 'hover:text-fg-error-primary')} onClick={() => aoRemover(b.id)} aria-label={`Remover ${meta.nome}`}>
                      <Trash01 className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
                <Ligacao />
              </motion.li>
            );
          })}
        </AnimatePresence>
        {blocos.length === 0 && (
          <li className="rounded-[20px] border-2 border-dashed border-primary bg-primary/60 px-5 py-8 text-center">
            <p className="text-md font-semibold text-primary">O quadro está vazio</p>
            <p className="mt-1 text-sm text-tertiary">Adicione blocos pela lista ou arraste um bloco até aqui.</p>
          </li>
        )}
        {blocos.length === 0 && <li aria-hidden><Ligacao /></li>}
      </ol>

      {alvo === blocos.length && blocos.length > 0 && <div aria-hidden className="mx-auto mb-2 h-1 w-full max-w-[460px] rounded-full bg-brand-solid" />}
      <NoFixo icone={LogOut04} titulo="Saída" apoio="Categoria, prioridade e confiança" />
    </section>
  );
}
