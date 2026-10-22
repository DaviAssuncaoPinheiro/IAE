import { Fragment, useMemo } from 'react';
import { cx as cn } from '@/utils/cx';

const KEYWORDS = new Set(['import', 'from', 'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'try', 'except', 'raise', 'with', 'as', 'class', 'pass', 'break', 'continue', 'lambda']);
const CONSTS = new Set(['None', 'True', 'False']);
const BUILTINS = new Set(['print', 'len', 'str', 'dict', 'list', 'int', 'float', 'range', 'isinstance', 'ValueError']);
const TOKEN = /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|r?"(?:\\.|[^"\\\n])*"?|r?'(?:\\.|[^'\\\n])*'?|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_À-ú][A-Za-z0-9_À-ú]*\b|->)/g;

/** Realce de sintaxe Python com a paleta tons quentes do AgentLab. */
function destacar(codigo: string) {
  const partes: { t: string; c?: string }[] = [];
  let ultimo = 0;
  for (const m of codigo.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push({ t: codigo.slice(ultimo, i) });
    const tk = m[0];
    let c: string | undefined;
    if (tk.startsWith('#')) c = 'text-code-muted italic';
    else if (/^r?["']/.test(tk)) c = 'text-code-string';
    else if (/^\d/.test(tk) || CONSTS.has(tk)) c = 'text-code-const';
    else if (KEYWORDS.has(tk) || tk === '->') c = 'text-code-keyword';
    else if (BUILTINS.has(tk)) c = 'text-code-builtin';
    else if (/^[A-Z_][A-Z0-9_]+$/.test(tk)) c = 'text-code-const';
    else if (codigo[i + tk.length] === '(') c = 'text-code-func';
    partes.push({ t: tk, c });
    ultimo = i + tk.length;
  }
  if (ultimo < codigo.length) partes.push({ t: codigo.slice(ultimo) });
  return partes;
}

const LH = 22;
const PAD = 14;

export default function CodeEditor({ valor, aoMudar, destaqueLinha, rotulo, className }: { valor: string; aoMudar: (v: string) => void; destaqueLinha?: number; rotulo: string; className?: string }) {
  const partes = useMemo(() => destacar(valor), [valor]);
  const linhas = valor.split('\n').length;
  return (
    <div className={cn('scroll-code relative flex overflow-auto bg-code-bg font-mono text-[12.5px] focus-within:shadow-[inset_0_0_0_2px_#f2772a66]', className)} style={{ lineHeight: `${LH}px` }}>
      <div aria-hidden className="sticky left-0 z-10 select-none bg-code-bg pl-4 pr-4 text-right text-code-gutter" style={{ paddingTop: PAD, paddingBottom: PAD }}>
        {Array.from({ length: linhas }, (_, i) => (
          <div key={i} className={destaqueLinha === i + 1 ? 'text-code-text' : ''}>{i + 1}</div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        {destaqueLinha && (
          <div aria-hidden className="pointer-events-none absolute -left-3 right-0 border-l-2 border-[#f2c25c] bg-[#f2c25c1f]" style={{ top: PAD + (destaqueLinha - 1) * LH, height: LH }} />
        )}
        <pre aria-hidden className="relative m-0 w-max min-w-full whitespace-pre pl-1 pr-8 text-code-text" style={{ paddingTop: PAD, paddingBottom: PAD }}>
          {partes.map((p, i) => (p.c ? <span key={i} className={p.c}>{p.t}</span> : <Fragment key={i}>{p.t}</Fragment>))}
          {'\n '}
        </pre>
        <textarea
          aria-label={rotulo}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={valor}
          onChange={(e) => aoMudar(e.target.value)}
          className="absolute inset-0 resize-none overflow-hidden whitespace-pre bg-transparent pl-1 pr-8 text-transparent caret-[#f3e9df] outline-none selection:bg-[#f2772a55] focus-visible:outline-none"
          style={{ font: 'inherit', lineHeight: 'inherit', paddingTop: PAD, paddingBottom: PAD }}
          wrap="off"
        />
      </div>
    </div>
  );
}
