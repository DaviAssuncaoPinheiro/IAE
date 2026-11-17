import { Check, Plus } from '@untitledui/icons';
import type { IdBloco } from '@shared/contrato';
import { cx } from '@/utils/cx';
import { BLOCOS } from './blocos';

export const TIPO_ARRASTO = 'application/x-agentlab-bloco';

/**
 * Paleta de blocos: os 7 tipos com ícone, conceito e botão de adicionar.
 * Cada tipo entra uma vez no quadro. Dá para arrastar para o quadro ou usar o botão.
 */
export function PaletaBlocos({ presentes, aoAdicionar, destaque, className }: { presentes: Set<IdBloco>; aoAdicionar: (t: IdBloco) => void; destaque?: IdBloco | null; className?: string }) {
  return (
    <section aria-labelledby="paleta-h" className={cx('@container rounded-[20px] bg-primary p-4 shadow-xs ring-1 ring-secondary', className)}>
      <h2 id="paleta-h" className="px-1 text-md font-bold text-primary">Blocos</h2>
      <p className="px-1 text-sm text-tertiary">Cada bloco ensina um conceito. Adicione os que o seu agente precisa.</p>
      <ul className="mt-3 grid gap-2 @lg:grid-cols-2 @4xl:grid-cols-4">
        {BLOCOS.map((b) => {
          const noQuadro = presentes.has(b.tipo);
          return (
            <li
              key={b.tipo}
              draggable={!noQuadro}
              onDragStart={(e) => { e.dataTransfer.setData(TIPO_ARRASTO, b.tipo); e.dataTransfer.effectAllowed = 'copy'; }}
              className={cx(
                'flex items-start gap-3 rounded-2xl p-2.5 ring-1 transition',
                noQuadro ? 'ring-transparent bg-secondary' : 'cursor-grab ring-secondary hover:bg-primary_hover active:cursor-grabbing',
                destaque === b.tipo && 'ring-2 ring-brand',
              )}
            >
              <span className={cx('grid size-9 shrink-0 place-items-center rounded-xl', b.tom)}>
                <b.icone className="size-5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-primary">{b.nome}</p>
                <p className="text-xs leading-snug text-tertiary">{b.conceito}</p>
              </div>
              {noQuadro ? (
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success-primary text-fg-success-primary" title="Já está no quadro">
                  <Check className="size-4" aria-hidden />
                  <span className="sr-only">{b.nome}: já está no quadro</span>
                </span>
              ) : (
                <button
                  id={`paleta-add-${b.tipo}`}
                  type="button"
                  onClick={() => aoAdicionar(b.tipo)}
                  aria-label={`Adicionar o bloco ${b.nome}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-fg-quaternary shadow-xs ring-1 ring-primary outline-focus-ring transition hover:bg-primary_hover hover:text-fg-secondary focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
