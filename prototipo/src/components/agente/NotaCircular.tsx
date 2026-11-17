import { cx } from '@/utils/cx';
import { nota as fmtNota } from './formato';

const TAM = {
  sm: { r: 38, traco: 9, valor: 'text-xl font-bold', rotulo: 'text-xs' },
  lg: { r: 66, traco: 14, valor: 'text-display-md font-bold', rotulo: 'text-sm' },
};

/** Cor pela nota: verde aprovado, amarelo atenção, vermelho reprovado (mesmas cores das dicas). */
export function tomNota(n: number) {
  if (n >= 9) return { traco: 'stroke-fg-success-secondary', texto: 'text-success-primary', rotulo: 'ótima' };
  if (n >= 7) return { traco: 'stroke-fg-success-secondary', texto: 'text-success-primary', rotulo: 'boa' };
  if (n >= 5) return { traco: 'stroke-fg-warning-secondary', texto: 'text-warning-primary', rotulo: 'regular' };
  return { traco: 'stroke-fg-error-secondary', texto: 'text-error-primary', rotulo: 'baixa' };
}

/** Nota circular de 0 a 10 com o número no centro. */
export function NotaCircular({ valor, tamanho = 'sm', rotulo, className }: { valor: number; tamanho?: keyof typeof TAM; rotulo: string; className?: string }) {
  const t = TAM[tamanho];
  const d = 2 * (t.r + t.traco / 2);
  const p = Math.max(0, Math.min(100, valor * 10));
  const tom = tomNota(valor);
  return (
    <div
      role="img"
      aria-label={`${rotulo}: nota ${fmtNota(valor)} de 10`}
      className={cx('relative grid shrink-0 place-items-center', className)}
      style={{ width: d, height: d }}
    >
      <svg width={d} height={d} viewBox={`0 0 ${d} ${d}`} className="-rotate-90" aria-hidden>
        <circle cx={d / 2} cy={d / 2} r={t.r} fill="none" strokeWidth={t.traco} className="stroke-bg-quaternary" />
        <circle
          cx={d / 2}
          cy={d / 2}
          r={t.r}
          fill="none"
          strokeWidth={t.traco}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - p}
          className={cx(tom.traco, 'transition-[stroke-dashoffset] duration-700 ease-out')}
        />
      </svg>
      <span aria-hidden className={cx('num absolute leading-none text-primary', t.valor)}>{fmtNota(valor)}</span>
    </div>
  );
}
