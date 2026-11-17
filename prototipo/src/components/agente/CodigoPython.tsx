import { Fragment, useMemo } from 'react';
import { Code02, Copy01 } from '@untitledui/icons';
import { cx } from '@/utils/cx';

const KEYWORDS = new Set(['import', 'from', 'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'with', 'as', 'class', 'pass', 'lambda']);
const CONSTS = new Set(['None', 'True', 'False']);
const BUILTINS = new Set(['print', 'len', 'str', 'dict', 'list', 'int', 'float']);
const TOKEN = /("""[\s\S]*?(?:"""|$)|"(?:\\.|[^"\\\n])*"?|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_À-ú][A-Za-z0-9_À-ú]*\b|->)/g;

function destacar(codigo: string) {
  const partes: { t: string; c?: string }[] = [];
  let ultimo = 0;
  for (const m of codigo.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push({ t: codigo.slice(ultimo, i) });
    const tk = m[0];
    let c: string | undefined;
    if (tk.startsWith('#')) c = 'text-code-muted italic';
    else if (tk.startsWith('"')) c = 'text-code-string';
    else if (/^\d/.test(tk) || CONSTS.has(tk)) c = 'text-code-const';
    else if (KEYWORDS.has(tk) || tk === '->') c = 'text-code-keyword';
    else if (BUILTINS.has(tk)) c = 'text-code-builtin';
    else if (/^[A-Z][A-Za-z]+$/.test(tk)) c = 'text-code-const';
    else if (codigo[i + tk.length] === '(') c = 'text-code-func';
    partes.push({ t: tk, c });
    ultimo = i + tk.length;
  }
  if (ultimo < codigo.length) partes.push({ t: codigo.slice(ultimo) });
  return partes;
}

/** Painel escuro, somente leitura, com o agente equivalente em Python. */
export function CodigoPython({ codigo, arquivo = 'agente.py', className }: { codigo: string; arquivo?: string; className?: string }) {
  const partes = useMemo(() => destacar(codigo), [codigo]);
  const linhas = codigo.split('\n').length;
  const copiar = () => { void navigator.clipboard?.writeText(codigo).catch(() => {}); };
  return (
    <section aria-label="Agente em Python, somente leitura" className={cx('flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-code-bg shadow-md', className)}>
      <div className="flex shrink-0 items-center gap-2 border-b border-code-border px-4 py-2.5">
        <span className="flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 font-mono text-[13px] text-code-text">
          <Code02 className="size-4 text-code-muted" aria-hidden /> {arquivo}
        </span>
        <span className="text-xs text-code-muted">Somente leitura</span>
        <button
          type="button"
          onClick={copiar}
          className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-code-muted outline-focus-ring transition hover:bg-white/10 hover:text-code-text focus-visible:outline-2"
        >
          <Copy01 className="size-4" aria-hidden /> Copiar
        </button>
      </div>
      <div className="scroll-code flex min-h-0 flex-1 overflow-auto font-mono text-[12.5px] leading-[22px]" tabIndex={0} aria-label="Código do agente">
        <div aria-hidden className="sticky left-0 select-none bg-code-bg py-3.5 pl-4 pr-4 text-right text-code-gutter">
          {Array.from({ length: linhas }, (_, i) => <div key={i}>{i + 1}</div>)}
        </div>
        <pre className="m-0 min-w-0 flex-1 whitespace-pre py-3.5 pl-1 pr-8 text-code-text">
          {partes.map((p, i) => (p.c ? <span key={i} className={p.c}>{p.t}</span> : <Fragment key={i}>{p.t}</Fragment>))}
        </pre>
      </div>
    </section>
  );
}
