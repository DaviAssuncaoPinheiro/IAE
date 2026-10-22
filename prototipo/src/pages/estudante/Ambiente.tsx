import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as KE } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Braces, FileText, Lightbulb, Loader2, Play, ShieldCheck, Sparkles, Terminal, Upload, Lock } from 'lucide-react';
import CodeEditor from '@/components/CodeEditor';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Kbd } from '@/components/ui/kbd';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useDemo, fmt, type MensagemTutor } from '@/lib/store';
import { cn } from '@/lib/utils';
import {
  dicas, jsonExecucao, pedeResposta, respostaGenerica, respostaRecusa, saidaExecucao, TOKENS_POR_DICA, TOKENS_POR_EXECUCAO, type LinhaConsole,
} from '@/data/desafio';

const corLinha: Record<LinhaConsole['tipo'], string> = {
  info: 'text-code-muted', ok: 'text-code-ok', warn: 'text-code-warn', erro: 'text-code-err', saida: 'text-code-text',
};

/** Cores por nível de dica: 1 pergunta (azul), 2 pista (âmbar), 3 indicação concreta (rosa). */
const nivelCor: Record<1 | 2 | 3, { chip: string; barra: string; texto: string }> = {
  1: { chip: 'bg-hint-1-soft text-hint-1 border-hint-1/25', barra: 'bg-hint-1', texto: 'text-hint-1' },
  2: { chip: 'bg-hint-2-soft text-hint-2 border-hint-2/25', barra: 'bg-hint-2', texto: 'text-hint-2' },
  3: { chip: 'bg-hint-3-soft text-hint-3 border-hint-3/25', barra: 'bg-hint-3', texto: 'text-hint-3' },
};

function AvatarTutor({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn('grid size-7 shrink-0 place-items-center rounded-full bg-[conic-gradient(from_210deg,oklch(0.7_0.15_240),oklch(0.62_0.2_290),oklch(0.7_0.18_350),oklch(0.7_0.15_240))] text-white shadow-sm', className)}>
      <Sparkles className="size-3.5" />
    </span>
  );
}

function Tutor() {
  const { estado, atualizar } = useDemo();
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const reveladas = estado.dicasReveladas;
  const proxima = dicas[reveladas];
  const executou = estado.execucoes > 0;

  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [estado.mensagens.length, digitando]);

  const responder = (msg: Omit<MensagemTutor, 'id'>, extra: Partial<typeof estado> = {}) => {
    setDigitando(true);
    window.setTimeout(() => {
      setDigitando(false);
      atualizar((e) => ({ ...extra, mensagens: [...e.mensagens, { ...msg, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }], tokensUsados: e.tokensUsados + TOKENS_POR_DICA }));
    }, 650);
  };

  const pedirDica = () => {
    if (!proxima) return;
    responder({ autor: 'tutor', texto: proxima.texto, nivel: proxima.nivel, rotulo: proxima.rotulo }, { dicasReveladas: reveladas + 1 });
  };

  const enviar = (e?: FormEvent) => {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || digitando) return;
    setTexto('');
    atualizar((s) => ({ mensagens: [...s.mensagens, { id: String(Date.now()), autor: 'aluno', texto: t }] }));
    responder(pedeResposta(t) ? { autor: 'tutor', texto: respostaRecusa, recusa: true } : { autor: 'tutor', texto: respostaGenerica });
  };
  const tecla = (e: KE<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); enviar(); }
  };

  return (
    <section aria-labelledby="tutor-h" className="flex min-h-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      <div className="border-b px-4 pb-3.5 pt-3.5">
        <div className="flex items-center gap-2.5">
          <AvatarTutor className="size-8" />
          <div className="min-w-0 flex-1">
            <h2 id="tutor-h" className="text-[14.5px] font-semibold leading-tight">Tutor</h2>
            <p className="truncate text-xs text-muted-foreground">Sem código pronto · ~{TOKENS_POR_DICA} tokens por dica</p>
          </div>
          <Badge variant="outline" className="gap-1 text-[11px] text-muted-foreground"><ShieldCheck className="text-success" aria-hidden /> Socrático</Badge>
        </div>
        <ol className="mt-3.5 grid grid-cols-3 gap-1.5" aria-label={`Dicas reveladas: ${reveladas} de 3`}>
          {dicas.map((d) => {
            const on = d.nivel <= reveladas;
            const c = nivelCor[d.nivel];
            return (
              <li key={d.nivel}>
                <span className="block h-1 overflow-hidden rounded-full bg-muted">
                  <motion.span className={cn('block h-full rounded-full', c.barra)} initial={false} animate={{ width: on ? '100%' : '0%' }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                </span>
                <span className={cn('mt-1.5 flex items-baseline gap-1 text-[11.5px] leading-tight', on ? c.texto : 'text-muted-foreground')}>
                  <span className="font-mono text-[10px] opacity-80">N{d.nivel}</span>
                  <span className="font-medium">{d.rotulo.split(' ')[0]}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      <div ref={lista} className="scroll-thin min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4" aria-live="polite">
        {estado.mensagens.length === 0 && (
          <div className="flex flex-col items-center px-4 py-8 text-center">
            <AvatarTutor className="size-11 [&_svg]:size-5" />
            <p className="mt-3 text-sm font-medium">{executou ? 'Travou em algum ponto?' : 'Execute o código primeiro'}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {executou
                ? 'Peça uma dica. Elas começam com uma pergunta e ficam mais concretas a cada nível.'
                : 'O tutor usa a saída da execução para orientar as dicas.'}
            </p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {estado.mensagens.map((m) =>
            m.autor === 'aluno' ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2 text-[13.5px] leading-snug text-secondary-foreground">{m.texto}</p>
              </motion.div>
            ) : (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex gap-2.5">
                <AvatarTutor className="mt-0.5" />
                <div className={cn('min-w-0 flex-1', m.recusa && 'rounded-lg border-l-2 border-hint-2 bg-hint-2-soft/50 py-2 pl-3 pr-2')}>
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[13px] font-semibold">Tutor</span>
                    {m.nivel && <Badge variant="outline" className={cn('h-5 px-1.5 text-[11px]', nivelCor[m.nivel].chip)}>Nível {m.nivel} · {m.rotulo}</Badge>}
                    {m.recusa && <Badge variant="outline" className="h-5 border-hint-2/25 bg-hint-2-soft px-1.5 text-[11px] text-hint-2"><ShieldCheck aria-hidden /> Sem respostas prontas</Badge>}
                  </div>
                  <p className="text-[13.5px] leading-[1.6] text-foreground/85">{m.texto}</p>
                </div>
              </motion.div>
            ),
          )}
        </AnimatePresence>
        {digitando && (
          <div className="flex items-center gap-2.5" aria-label="Tutor digitando">
            <AvatarTutor />
            <span className="inline-flex gap-1 rounded-full bg-muted px-3 py-2.5">
              {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-muted-foreground" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />)}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2.5 border-t p-3">
        <Button
          variant="outline"
          onClick={pedirDica}
          disabled={!proxima || !executou || digitando}
          className={cn('h-9 w-full justify-start gap-2 rounded-lg text-[13px]', proxima && executou && nivelCor[proxima.nivel].chip)}
        >
          <Lightbulb />
          {proxima ? `Pedir dica nível ${proxima.nivel} · ${proxima.rotulo.toLowerCase()}` : 'Todas as dicas reveladas'}
          {proxima && <span className="ml-auto font-mono text-[11px] opacity-70">−{TOKENS_POR_DICA}</span>}
        </Button>
        <form onSubmit={enviar} className="rounded-xl border bg-background shadow-xs transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30">
          <label htmlFor="pergunta" className="sr-only">Pergunte ao tutor</label>
          <textarea id="pergunta" rows={2} className="block w-full resize-none bg-transparent px-3 pt-2.5 text-[13.5px] outline-none placeholder:text-muted-foreground focus-visible:outline-none" placeholder="Pergunte ao tutor…" value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={tecla} />
          <div className="flex items-center justify-between px-2 pb-2">
            <span className="pl-1 text-[11px] text-muted-foreground">Enter envia · o tutor não escreve a solução</span>
            <Button type="submit" size="icon-sm" className="size-7 rounded-lg" aria-label="Enviar pergunta" disabled={!texto.trim() || digitando}><ArrowUp /></Button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default function Ambiente() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [aba, setAba] = useState<'codigo' | 'spec'>('codigo');
  const [saida, setSaida] = useState<'console' | 'json'>('console');
  const [linhas, setLinhas] = useState<LinhaConsole[]>(estado.execucoes > 0 ? saidaExecucao : []);
  const [rodando, setRodando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);

  const executar = () => {
    if (rodando) return;
    setRodando(true);
    setLinhas([]);
    setSaida('console');
    saidaExecucao.forEach((l, i) => {
      window.setTimeout(() => {
        setLinhas((ls) => [...ls, l]);
        if (i === saidaExecucao.length - 1) {
          setRodando(false);
          atualizar((e) => ({ execucoes: e.execucoes + 1, tokensUsados: e.tokensUsados + TOKENS_POR_EXECUCAO }));
        }
      }, 260 + i * 230);
    });
  };

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); executar(); } };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  });

  const enviarEntrega = () => {
    setConfirmar(false);
    atualizar({ entregaEnviada: true });
    mostrarToast('Entrega enviada. Testes automáticos concluídos.');
    navegar('/estudante/desafio/resultado');
  };

  const s = estado.especificacao;
  const abaCls = (on: boolean) => cn('relative flex h-full items-center gap-2 border-r border-code-border px-3.5 font-mono text-[12.5px] transition-colors', on ? 'bg-code-bg text-code-text' : 'text-code-muted hover:text-code-text');

  return (
    <div className="grid gap-4 xl:h-[calc(100svh-9rem)] xl:min-h-[600px] xl:grid-cols-[minmax(0,1fr)_368px]">
      <section aria-label="Editor de código" className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-code-border bg-code-bg shadow-lg shadow-black/10">
        <div className="flex h-11 shrink-0 items-stretch border-b border-code-border bg-code-chrome">
          <div role="tablist" aria-label="Arquivos" className="flex">
            <button role="tab" aria-selected={aba === 'codigo'} onClick={() => setAba('codigo')} className={abaCls(aba === 'codigo')}>
              {aba === 'codigo' && <span className="absolute inset-x-0 top-0 h-0.5 bg-[#f78166]" aria-hidden />}
              <span className="grid size-4 place-items-center rounded-[3px] bg-[#3572A5] text-[8px] font-bold text-white" aria-hidden>py</span> triagem.py
            </button>
            <button role="tab" aria-selected={aba === 'spec'} onClick={() => setAba('spec')} className={abaCls(aba === 'spec')}>
              {aba === 'spec' && <span className="absolute inset-x-0 top-0 h-0.5 bg-[#f78166]" aria-hidden />}
              <FileText className="size-3.5 text-code-const" aria-hidden /> especificacao.md <Lock className="size-3 opacity-60" aria-label="somente leitura" />
            </button>
          </div>
          <div className="ml-auto flex items-center gap-2 px-2.5">
            <span className="hidden font-mono text-[11px] text-code-muted 2xl:inline">≈ {fmt(TOKENS_POR_EXECUCAO)} tokens por execução</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button size="sm" onClick={executar} disabled={rodando} aria-keyshortcuts="Control+Enter" className="h-7 gap-1.5 rounded-md bg-[#238636] px-3 text-[13px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-[#2ea043] disabled:opacity-80">
                  {rodando ? <Loader2 className="animate-spin" aria-hidden /> : <Play className="fill-current" aria-hidden />}
                  {rodando ? 'Executando…' : 'Executar'}
                </Button>
              </TooltipTrigger>
              <TooltipContent className="flex items-center gap-1.5">Executar <Kbd>Ctrl</Kbd><Kbd>Enter</Kbd></TooltipContent>
            </Tooltip>
            <Button size="sm" variant="outline" onClick={() => setConfirmar(true)} disabled={estado.execucoes === 0 || rodando} title={estado.execucoes === 0 ? 'Execute ao menos uma vez antes de enviar' : undefined} className="h-7 gap-1.5 rounded-md border-code-border bg-[#21262d] px-3 text-[13px] text-code-text hover:bg-[#30363d] hover:text-white dark:border-code-border dark:bg-[#21262d] dark:hover:bg-[#30363d]">
              <Upload aria-hidden /> Enviar entrega
            </Button>
          </div>
        </div>

        <div className="min-h-[300px] flex-1 basis-0 overflow-hidden">
          {aba === 'codigo' ? (
            <CodeEditor className="h-full" valor={estado.codigo} aoMudar={(v) => atualizar({ codigo: v })} rotulo="Código do arquivo triagem.py" destaqueLinha={estado.dicasReveladas >= 3 ? 24 : undefined} />
          ) : (
            <div className="scroll-code h-full space-y-4 overflow-auto px-6 py-5 font-mono text-[13px] leading-relaxed text-code-text">
              <p className="text-code-muted"># Especificação enviada · somente leitura</p>
              <div><p className="text-code-func">## Objetivo</p><p>{s.objetivo}</p></div>
              <div><p className="text-code-func">## Entradas</p><p>{s.entradas}</p></div>
              <div><p className="text-code-func">## Saídas</p><p className="text-code-string">{s.saidas}</p></div>
              <div><p className="text-code-func">## Critérios de aceitação</p><ul>{s.criterios.filter(Boolean).map((c) => <li key={c}><span className="text-code-keyword">- </span>{c}</li>)}</ul></div>
              <div><p className="text-code-func">## Uso da IA</p><p>{s.usoIA}</p></div>
            </div>
          )}
        </div>

        <div className="flex h-[38%] min-h-[190px] shrink-0 flex-col border-t border-code-border bg-code-chrome" aria-label="Saída da execução">
          <div className="flex h-9 shrink-0 items-center gap-1 border-b border-code-border px-2">
            {([['console', 'Console', Terminal], ['json', 'Saída JSON', Braces]] as const).map(([id, rot, Ic]) => (
              <button key={id} onClick={() => setSaida(id)} aria-pressed={saida === id} className={cn('flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] font-medium transition-colors', saida === id ? 'bg-white/[0.08] text-code-text' : 'text-code-muted hover:text-code-text')}>
                <Ic className="size-3.5" aria-hidden /> {rot}
              </button>
            ))}
            <span className="ml-auto inline-flex items-center gap-1.5 pr-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-code-muted"><ShieldCheck className="size-3.5 text-code-ok" aria-hidden /> sandbox · rede bloqueada</span>
          </div>
          <div className="scroll-code min-h-0 flex-1 overflow-auto px-4 py-2.5 font-mono text-[12.5px] leading-[21px]" role="log" aria-live="polite">
            {linhas.length === 0 && !rodando && <p className="text-code-muted">Nenhuma execução ainda. Clique em Executar ou use Ctrl + Enter.</p>}
            {saida === 'console'
              ? linhas.map((l, i) => <motion.div key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} className={cn('whitespace-pre', corLinha[l.tipo])}>{l.texto}</motion.div>)
              : linhas.length > 0 && <pre className="whitespace-pre text-code-text">{jsonExecucao}</pre>}
            {rodando && <span className="inline-block h-4 w-2 translate-y-0.5 bg-code-text animate-caret" aria-hidden />}
          </div>
          <div className="flex h-7 shrink-0 items-center gap-4 border-t border-code-border bg-[#0b0f14] px-3 font-mono text-[11px] text-code-muted">
            <span className="flex items-center gap-1.5"><span className={cn('size-1.5 rounded-full', rodando ? 'bg-code-warn' : 'bg-code-ok')} aria-hidden /> Python 3.12</span>
            <span>Execuções: <span className="text-code-text">{estado.execucoes}</span></span>
            <span className="hidden sm:inline">Última: <span className="text-code-text">{estado.execucoes > 0 ? `${fmt(TOKENS_POR_EXECUCAO)} tokens` : '—'}</span></span>
            <span className="ml-auto flex items-center gap-2">
              Cota: <span className="text-code-text">{fmt(restante)}</span> de {fmt(limite)}
              <span className="h-1 w-20 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={Math.round((estado.tokensUsados / limite) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Uso da cota individual">
                <span className="block h-full rounded-full bg-[#58a6ff] transition-[width] duration-700" style={{ width: `${Math.min(100, (estado.tokensUsados / limite) * 100)}%` }} />
              </span>
            </span>
          </div>
        </div>
      </section>

      <Tutor />

      <Dialog open={confirmar} onOpenChange={setConfirmar}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enviar entrega?</DialogTitle>
            <DialogDescription>Os testes automáticos vão rodar nos 20 chamados do conjunto de avaliação.</DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Depois do envio você vê o resultado e registra o <strong className="font-medium text-foreground">diário de decisões</strong>. A entrega só é finalizada quando o diário estiver completo.</p>
          <dl className="grid grid-cols-3 divide-x rounded-lg border bg-muted/40 text-center">
            {[['Execuções', estado.execucoes], ['Dicas usadas', `${estado.dicasReveladas} de 3`], ['Tokens restantes', fmt(restante)]].map(([k, v]) => (
              <div key={k as string} className="px-2 py-2.5"><dt className="text-[11px] text-muted-foreground">{k}</dt><dd className="num mt-0.5 text-sm font-semibold">{v}</dd></div>
            ))}
          </dl>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmar(false)}>Continuar editando</Button>
            <Button onClick={enviarEntrega}><Upload /> Enviar e rodar testes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
