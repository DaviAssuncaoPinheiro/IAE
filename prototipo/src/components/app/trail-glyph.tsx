import { Bot, Braces, BrainCircuit, ClipboardCheck, Library, Scale, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Iconografia por trilha: cada uma tem um ícone e um matiz próprio (ladrilho com gradiente suave). */
export const trilhaVisual: Record<number, { icone: LucideIcon; hue: number }> = {
  1: { icone: BrainCircuit, hue: 250 },
  2: { icone: Braces, hue: 268 },
  3: { icone: Library, hue: 200 },
  4: { icone: Bot, hue: 160 },
  5: { icone: ClipboardCheck, hue: 60 },
  0: { icone: Scale, hue: 330 },
};

export function TrailGlyph({ id, size = 'md', className }: { id: number; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const v = trilhaVisual[id] ?? trilhaVisual[1];
  const Icone = v.icone;
  const dim = size === 'lg' ? 'size-14 rounded-2xl [&_svg]:size-7' : size === 'sm' ? 'size-8 rounded-lg [&_svg]:size-4' : 'size-11 rounded-xl [&_svg]:size-5';
  return (
    <span
      aria-hidden
      className={cn('relative grid shrink-0 place-items-center overflow-hidden ring-1 ring-inset', dim, className)}
      style={{
        background: `linear-gradient(150deg, oklch(0.97 0.035 ${v.hue}), oklch(0.9 0.08 ${v.hue}))`,
        color: `oklch(0.45 0.16 ${v.hue})`,
        ['--tw-ring-color' as string]: `oklch(0.6 0.12 ${v.hue} / 0.25)`,
      }}
    >
      <span className="absolute -right-3 -top-3 size-8 rounded-full opacity-60" style={{ background: `oklch(1 0 0 / 0.6)` }} />
      <Icone strokeWidth={1.9} className="relative" />
    </span>
  );
}
