import { cn } from '@/lib/utils';

/** Marca do AgentLab: frasco de laboratório com uma faísca (IA) em um ladrilho ultramar. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'relative grid size-8 shrink-0 place-items-center rounded-[9px] bg-[linear-gradient(145deg,oklch(0.6_0.2_268),oklch(0.45_0.23_272)_55%,oklch(0.42_0.2_290))] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.2)]',
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 3h6M10 3v5.2L5.2 16.8A2.2 2.2 0 0 0 7.1 20h9.8a2.2 2.2 0 0 0 1.9-3.2L14 8.2V3" />
        <path d="M7.8 14.5h8.4" opacity={0.55} />
        <path d="M17.5 2.5v3M16 4h3" strokeWidth={1.6} />
      </svg>
    </span>
  );
}

export function Logo({ className, subtitulo }: { className?: string; subtitulo?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="grid leading-tight">
        <span className="text-[15px] font-semibold tracking-[-0.02em]">AgentLab</span>
        {subtitulo && <span className="truncate text-xs text-muted-foreground">{subtitulo}</span>}
      </span>
    </span>
  );
}
