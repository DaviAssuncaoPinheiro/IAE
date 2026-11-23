import { Fragment, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ');
}

type Variante = 'primario' | 'secundario' | 'fantasma' | 'amarelo';

const estilos: Record<Variante, string> = {
  primario: 'bg-verde text-white border-2 border-tinta shadow-carimbo-sm hover:-translate-y-0.5 hover:shadow-carimbo active:translate-y-0 active:shadow-none',
  amarelo: 'bg-amarelo text-tinta border-2 border-tinta shadow-carimbo-sm hover:-translate-y-0.5 hover:shadow-carimbo active:translate-y-0 active:shadow-none',
  secundario: 'bg-cartao text-tinta border-2 border-tinta hover:bg-papel-2',
  fantasma: 'text-tinta-2 hover:text-tinta hover:bg-papel-2',
};

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[15px] font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-40 select-none';

export function Botao({ variante = 'primario', className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante }) {
  return <button type="button" className={cx(base, estilos[variante], className)} {...p} />;
}

export function BotaoLink({ to, variante = 'primario', className, children }: { to: string; variante?: Variante; className?: string; children: ReactNode }) {
  return (
    <Link to={to} className={cx(base, estilos[variante], className)}>
      {children}
    </Link>
  );
}

export function Cartao({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('rounded-2xl border-2 border-tinta bg-cartao', className)}>{children}</div>;
}

const coresEtiqueta = {
  verde: 'bg-verde-claro text-verde',
  amarelo: 'bg-amarelo-claro text-[#7a5600]',
  coral: 'bg-coral-claro text-coral',
  azul: 'bg-azul-claro text-azul',
  cinza: 'bg-papel-2 text-tinta-2',
};

export function Etiqueta({ cor = 'cinza', className, children }: { cor?: keyof typeof coresEtiqueta; className?: string; children: ReactNode }) {
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', coresEtiqueta[cor], className)}>{children}</span>;
}

/** Renderiza **negrito** em textos de conteúdo. */
export function Rico({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {partes.map((p, i) =>
        p.startsWith('**') ? (
          <strong key={i} className="font-semibold text-tinta">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight', className)}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#0C5B47" />
        <path d="M11 8h10M13 8v6l-5 9a2 2 0 0 0 1.8 3h12.4a2 2 0 0 0 1.8-3l-5-9V8" fill="none" stroke="#F6C453" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      AgentLab
    </span>
  );
}

export const corAula = {
  verde: { fundo: 'bg-verde', claro: 'bg-verde-claro', texto: 'text-verde' },
  amarelo: { fundo: 'bg-amarelo', claro: 'bg-amarelo-claro', texto: 'text-[#8a6100]' },
  coral: { fundo: 'bg-coral', claro: 'bg-coral-claro', texto: 'text-coral' },
  azul: { fundo: 'bg-azul', claro: 'bg-azul-claro', texto: 'text-azul' },
} as const;
