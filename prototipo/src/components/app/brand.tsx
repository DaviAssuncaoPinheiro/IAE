import { cx } from '@/utils/cx';

/** Rosto calmo (olhos fechados sorrindo), no espírito dos personagens do Headspace. */
export function Rosto({ x, y, s = 1, cor = '#2e2622' }: { x: number; y: number; s?: number; cor?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={cor} strokeWidth={2.4} strokeLinecap="round">
      <path d="M-9 -2 q3 3.2 6 0" />
      <path d="M3 -2 q3 3.2 6 0" />
      <path d="M-4 6 q4 3.6 8 0" />
    </g>
  );
}

/** Marca do AgentLab: um "blob" laranja sorridente. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cx('size-9 shrink-0', className)} aria-hidden>
      <path d="M20 3c9.5 0 17 6.8 17 16.4C37 29.7 29.8 37 20 37S3 30.2 3 20.5C3 10.6 10.4 3 20 3Z" fill="#f2772a" />
      <path d="M11 9c3-2.6 6.6-3.6 10-3.4" stroke="#ffcaa5" strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <Rosto x={20} y={21} s={0.9} cor="#3d1a07" />
    </svg>
  );
}

export function Logo({ className, subtitulo }: { className?: string; subtitulo?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="grid leading-tight">
        <span className="font-display text-lg font-extrabold tracking-[-0.01em] text-primary">AgentLab</span>
        {subtitulo && <span className="truncate text-xs text-tertiary">{subtitulo}</span>}
      </span>
    </span>
  );
}
