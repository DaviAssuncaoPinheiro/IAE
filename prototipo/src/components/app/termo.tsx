import { useState, type ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

/** Termo do glossário: abre com mouse, foco (teclado) e toque. */
export function Termo({ termo, definicao, children }: { termo: string; definicao: string; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  return (
    <Tooltip open={aberto} onOpenChange={setAberto} delayDuration={80}>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => setAberto((a) => !a)}
          className="cursor-help rounded-sm font-medium text-brand-ink underline decoration-primary/40 decoration-dotted decoration-2 underline-offset-[5px] transition-colors hover:bg-brand-soft hover:decoration-primary"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" sideOffset={6} className="max-w-72 px-3.5 py-3 text-left text-[13px] leading-relaxed">
        <span className="mb-1 block font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-70">Glossário · {termo}</span>
        {definicao}
      </TooltipContent>
    </Tooltip>
  );
}
