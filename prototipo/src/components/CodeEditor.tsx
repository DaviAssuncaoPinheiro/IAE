import { Fragment, useMemo } from 'react';

const KEYWORDS = new Set(['import', 'from', 'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'None', 'True', 'False', 'try', 'except', 'raise', 'with', 'as', 'class', 'pass', 'break', 'continue', 'lambda']);
const BUILTINS = new Set(['print', 'len', 'str', 'dict', 'list', 'int', 'float', 'range', 'isinstance', 'ValueError']);
const TOKEN = /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|r?"(?:\\.|[^"\\\n])*"?|r?'(?:\\.|[^'\\\n])*'?|#[^\n]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_À-ú][A-Za-z0-9_À-ú]*\b)/g;

function destacar(codigo: string) {
  const partes: { t: string; c?: string }[] = [];
  let ultimo = 0;
  for (const m of codigo.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push({ t: codigo.slice(ultimo, i) });
    const tk = m[0];
    let c: string | undefined;
    if (tk.startsWith('#')) c = 'text-[#8A919C] italic';
    else if (/^r?["']/.test(tk)) c = 'text-[#8FD6B4]';
    else if (/^\d/.test(tk)) c = 'text-[#F59E8B]';
    else if (KEYWORDS.has(tk)) c = 'text-[#F6C453]';
    else if (BUILTINS.has(tk)) c = 'text-[#C7B5FF]';
    else if (/^[A-Z_][A-Z0-9_]+$/.test(tk)) c = 'text-[#F59E8B]';
    else if (codigo[i + tk.length] === '(') c = 'text-[#9DB8FF]';
    partes.push({ t: tk, c });
    ultimo = i + tk.length;
  }
  if (ultimo < codigo.length) partes.push({ t: codigo.slice(ultimo) });
  return partes;
}

export default function CodeEditor({ valor, aoMudar, destaqueLinha, rotulo }: { valor: string; aoMudar: (v: string) => void; destaqueLinha?: number; rotulo: string }) {
  const partes = useMemo(() => destacar(valor), [valor]);
  const linhas = valor.split('\n').length;
  return (
    <div className="scroll-dark relative flex max-h-[384px] min-h-[300px] overflow-auto bg-ink-900 font-mono focus-within:shadow-[inset_0_0_0_2px_rgba(246,196,83,0.55)] text-[13px] leading-6">
      <div aria-hidden className="sticky left-0 z-10 select-none bg-ink-900 py-4 pl-4 pr-3 text-right text-[#596070]">
        {Array.from({ length: linhas }, (_, i) => (
          <div key={i} className={destaqueLinha === i + 1 ? 'text-marker' : ''}>{i + 1}</div>
        ))}
      </div>
      <div className="relative min-w-0 flex-1">
        {destaqueLinha && <div aria-hidden className="pointer-events-none absolute left-0 right-0 bg-marker/[0.09]" style={{ top: 16 + (destaqueLinha - 1) * 24, height: 24 }} />}
        <pre aria-hidden className="relative m-0 w-max min-w-full whitespace-pre py-4 pl-1 pr-6 text-[#E6E1D6]">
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
          className="absolute inset-0 resize-none overflow-hidden whitespace-pre bg-transparent py-4 pl-1 pr-6 text-transparent caret-marker outline-none selection:bg-marker/30 focus-visible:outline-none"
          style={{ font: 'inherit', lineHeight: 'inherit' }}
          wrap="off"
        />
      </div>
    </div>
  );
}
