import type { ReactNode } from 'react';
import { ChevronDown } from '@untitledui/icons';
import { Tooltip, TooltipTrigger } from '@/components/base/tooltip/tooltip';
import { cx } from '@/utils/cx';

/** Cabeçalho de página (anatomia "page header" do Untitled UI): onde estou + o que fazer agora. */
export function PageHeader({ eyebrow, title, description, actions, className }: { eyebrow?: ReactNode; title: ReactNode; description?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cx('flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}>
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-semibold text-brand-secondary">{eyebrow}</p>}
        <h1 className="text-display-xs font-bold tracking-[-0.01em] text-primary md:text-display-sm">{title}</h1>
        {description && <p className="mt-2 text-lg text-tertiary">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

/** Superfície branca suave, cantos de 20 px, sem bordas duras. */
export function Card({ children, className, as: Tag = 'div', ...rest }: { children: ReactNode; className?: string; as?: 'div' | 'section' | 'article' | 'aside' } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag {...rest} className={cx('rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary', className)}>
      {children}
    </Tag>
  );
}

export function SectionTitle({ children, description, action, id }: { children: ReactNode; description?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="text-lg font-bold text-primary">{children}</h2>
        {description && <p className="mt-0.5 text-sm text-tertiary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** "Ver detalhes": acordeão nativo (details/summary) com o visual do Untitled UI. */
export function Accordion({ title, meta, children, defaultOpen, className }: { title: ReactNode; meta?: ReactNode; children: ReactNode; defaultOpen?: boolean; className?: string }) {
  return (
    <details open={defaultOpen} className={cx('group rounded-2xl bg-primary ring-1 ring-secondary', className)}>
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-4 outline-focus-ring focus-visible:outline-2">
        <span className="flex-1 text-md font-semibold text-primary">{title}</span>
        {meta && <span className="text-sm text-tertiary">{meta}</span>}
        <ChevronDown className="size-5 text-fg-quaternary transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

/** Termo do glossário com o Tooltip do Untitled UI (abre com mouse e com foco do teclado). */
export function Termo({ termo, definicao, children }: { termo: string; definicao: string; children: ReactNode }) {
  return (
    <Tooltip title={termo} description={definicao} placement="top" delay={100}>
      <TooltipTrigger className="cursor-help rounded-sm font-semibold text-brand-secondary underline decoration-brand-300 decoration-dotted decoration-2 underline-offset-[5px] outline-focus-ring hover:bg-brand-primary focus-visible:outline-2">
        {children}
      </TooltipTrigger>
    </Tooltip>
  );
}
