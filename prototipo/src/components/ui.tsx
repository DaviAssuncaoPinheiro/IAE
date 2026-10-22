import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, X } from 'lucide-react';
import { useDemo } from '../lib/store';

export function Logo({ claro = false, compacto = false }: { claro?: boolean; compacto?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`grid h-9 w-9 place-items-center rounded-[10px] ${claro ? 'bg-marker' : 'bg-brand'}`} aria-hidden>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" stroke={claro ? '#16181D' : '#F6C453'}>
          <path d="M8.5 3h7M10 3v5.5L4.8 17.6A2 2 0 0 0 6.5 20.6h11a2 2 0 0 0 1.7-3L14 8.5V3" />
          <path d="M7.5 14h9" />
        </svg>
      </span>
      {!compacto && (
        <span className={`font-display text-[19px] font-bold tracking-tight ${claro ? 'text-white' : 'text-ink'}`}>
          Agent<span className={claro ? 'text-marker' : 'text-brand'}>Lab</span>
        </span>
      )}
    </span>
  );
}

export function Barra({ valor, cor = 'bg-brand', trilho = 'bg-sunken', altura = 'h-2', rotulo, corHex }: { valor: number; cor?: string; trilho?: string; altura?: string; rotulo?: string; corHex?: string }) {
  const v = Math.max(0, Math.min(1, valor));
  return (
    <div className={`w-full overflow-hidden rounded-full ${trilho} ${altura}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} aria-label={rotulo}>
      <div className={`h-full rounded-full ${cor} transition-[width] duration-700 ease-out`} style={{ width: `${v * 100}%`, background: corHex }} />
    </div>
  );
}

export function Anel({ valor, tamanho = 56, espessura = 6, cor = '#0E5E57', trilho = '#EDE9DF', children }: { valor: number; tamanho?: number; espessura?: number; cor?: string; trilho?: string; children?: ReactNode }) {
  const r = (tamanho - espessura) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid place-items-center" style={{ width: tamanho, height: tamanho }}>
      <svg width={tamanho} height={tamanho} className="-rotate-90" aria-hidden>
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} stroke={trilho} strokeWidth={espessura} fill="none" />
        <circle cx={tamanho / 2} cy={tamanho / 2} r={r} stroke={cor} strokeWidth={espessura} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, valor))} style={{ transition: 'stroke-dashoffset 800ms cubic-bezier(.2,.7,.2,1)' }} />
      </svg>
      <span className="absolute inset-0 grid place-items-center">{children}</span>
    </span>
  );
}

export function Modal({ aberto, aoFechar, titulo, descricao, children, largura = 'max-w-lg' }: { aberto: boolean; aoFechar: () => void; titulo: string; descricao?: string; children: ReactNode; largura?: string }) {
  const id = useId();
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement as HTMLElement | null;
    const foco = caixa.current?.querySelector<HTMLElement>('input, textarea, select, button:not([data-fechar])');
    foco?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar();
      if (e.key === 'Tab' && caixa.current) {
        const focaveis = caixa.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input, textarea, select, [tabindex]:not([tabindex="-1"])');
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
        else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
      }
    };
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('keydown', tecla); anterior?.focus(); };
  }, [aberto, aoFechar]);
  if (!aberto) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <div className="absolute inset-0 bg-ink-950/45 backdrop-blur-[2px] animate-fade" onClick={aoFechar} aria-hidden />
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby={`${id}-t`} aria-describedby={descricao ? `${id}-d` : undefined} className={`relative w-full ${largura} rounded-2xl bg-white shadow-modal animate-pop`}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pb-4 pt-5">
          <div>
            <h2 id={`${id}-t`} className="text-xl font-semibold">{titulo}</h2>
            {descricao && <p id={`${id}-d`} className="mt-1 text-sm text-ink-2">{descricao}</p>}
          </div>
          <button data-fechar onClick={aoFechar} className="btn-ghost btn-sm -mr-2 -mt-1 h-9 w-9 px-0" aria-label="Fechar">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Toast() {
  const { toast } = useDemo();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2">
      {toast && (
        <div key={toast.id} data-toast className="flex items-center gap-2.5 rounded-xl bg-ink-900 px-4 py-3 text-sm font-medium text-white shadow-modal animate-pop">
          <CheckCircle2 className="h-[18px] w-[18px] text-marker" aria-hidden />
          {toast.texto}
        </div>
      )}
    </div>
  );
}

/** Termo do glossário com tooltip acessível por mouse, toque e teclado. */
export function Termo({ termo, definicao, children }: { termo: string; definicao: string; children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-block" onMouseEnter={() => setAberto(true)} onMouseLeave={() => setAberto(false)}>
      <button
        type="button"
        className="cursor-help rounded-sm font-medium text-brand-ink underline decoration-brand/50 decoration-dotted decoration-2 underline-offset-[5px] hover:bg-brand-soft"
        aria-describedby={aberto ? id : undefined}
        onFocus={() => setAberto(true)}
        onBlur={() => setAberto(false)}
        onClick={() => setAberto((a) => !a)}
        onKeyDown={(e) => e.key === 'Escape' && setAberto(false)}
      >
        {children}
      </button>
      {aberto && (
        <span id={id} role="tooltip" className="absolute bottom-full left-1/2 z-30 mb-2.5 w-72 -translate-x-1/2 rounded-xl bg-ink-900 p-3.5 text-left text-[13px] font-normal leading-relaxed text-[#E9E5DA] shadow-lift animate-pop">
          <span className="mb-1 block font-mono text-2xs uppercase text-marker">Glossário · {termo}</span>
          {definicao}
          <span className="absolute left-1/2 top-full -ml-1.5 h-3 w-3 -translate-y-1.5 rotate-45 bg-ink-900" aria-hidden />
        </span>
      )}
    </span>
  );
}

export function Vazio({ icone, titulo, texto, acao }: { icone: ReactNode; titulo: string; texto: string; acao?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-line-strong bg-white/60 px-6 py-10 text-center">
      <span className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-sunken text-ink-2">{icone}</span>
      <p className="font-semibold">{titulo}</p>
      <p className="mt-1 max-w-sm text-sm text-ink-2">{texto}</p>
      {acao && <div className="mt-4">{acao}</div>}
    </div>
  );
}
