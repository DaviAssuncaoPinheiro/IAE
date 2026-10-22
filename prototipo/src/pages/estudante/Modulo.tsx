import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, BookOpenText, Check, CircleCheck, CircleX, Clock, Copy, FileJson2, ShieldCheck, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Termo } from '@/components/app/termo';
import { ProgressRing } from '@/components/app/progress-ring';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { glossario, moduloAtual } from '@/data/trilhas';

const T = ({ k, children }: { k: keyof typeof glossario | string; children: ReactNode }) => (
  <Termo termo={k} definicao={glossario[k]}>{children}</Termo>
);

const alternativas = [
  { id: 'a', texto: 'Aumentar a temperatura para o modelo “pensar” melhor.', certa: false, explica: 'Temperatura alta deixa a saída mais variada, o oposto do que um contrato precisa.' },
  { id: 'b', texto: 'Conferir os campos contra o schema e tratar o que não bater.', certa: true, explica: 'Isso. O prompt pede, mas é o seu código que garante o contrato.' },
  { id: 'c', texto: 'Pedir no prompt, em letras maiúsculas, para nunca errar.', certa: false, explica: 'Reforçar a instrução ajuda pouco: o modelo continua podendo errar.' },
];

const schema = `{
  "type": "object",
  "required": ["categoria", "prioridade"],
  "properties": {
    "categoria": {
      "enum": ["acesso", "financeiro", "técnico", "comercial", "outros"]
    },
    "prioridade": { "enum": ["baixa", "média", "alta", "crítica"] },
    "confianca":  { "type": "number", "minimum": 0, "maximum": 1 }
  }
}`;

function realceJson(s: string) {
  const re = /("[^"]*")(\s*:)?|\b(\d+)\b/g;
  const out: ReactNode[] = [];
  let ultimo = 0;
  for (const m of s.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > ultimo) out.push(s.slice(ultimo, i));
    if (m[3]) out.push(<span key={i} className="text-code-const">{m[3]}</span>);
    else out.push(<span key={i} className={m[2] ? 'text-code-const' : 'text-code-string'}>{m[1]}</span>, m[2] ?? '');
    ultimo = i + m[0].length;
  }
  out.push(s.slice(ultimo));
  return out;
}

export default function Modulo() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [resposta, setResposta] = useState<string | null>(null);
  const lidas = new Set(estado.secoesLidas);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          if (en.isIntersecting) {
            const id = en.target.id;
            atualizar((e) => (e.secoesLidas.includes(id) ? {} : { secoesLidas: [...e.secoesLidas, id] }));
          }
        });
      },
      { rootMargin: '0px 0px -55% 0px' },
    );
    moduloAtual.secoes.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [atualizar]);

  const progresso = estado.moduloConcluido ? 1 : lidas.size / moduloAtual.secoes.length;
  const concluir = () => {
    atualizar({ moduloConcluido: true, secoesLidas: moduloAtual.secoes.map((s) => s.id) });
    mostrarToast('Módulo concluído. Progresso salvo.');
  };
  const alt = alternativas.find((a) => a.id === resposta);

  return (
    <div className="grid gap-10 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_256px]">
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <div className="flex items-center gap-3">
            <ProgressRing value={progresso} size={44} stroke={4} label={`Progresso no módulo: ${Math.round(progresso * 100)}%`}>
              <span className="num text-[11px] font-semibold">{Math.round(progresso * 100)}%</span>
            </ProgressRing>
            <div className="leading-tight">
              <p className="text-sm font-medium">Seu progresso</p>
              <p className="text-xs text-muted-foreground">Salvo a cada seção</p>
            </div>
          </div>
          <p className="eyebrow mb-2 mt-6">Neste módulo</p>
          <ol className="relative space-y-0.5 border-l pl-0">
            {moduloAtual.secoes.map((s) => {
              const ok = lidas.has(s.id) || estado.moduloConcluido;
              return (
                <li key={s.id} className="relative">
                  {ok && <span aria-hidden className="absolute -left-px top-1.5 bottom-1.5 w-0.5 rounded-full bg-primary" />}
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                    className={cn('flex items-start gap-2 rounded-r-md py-1.5 pl-3.5 pr-2 text-[13.5px] transition-colors hover:text-foreground', ok ? 'text-foreground' : 'text-muted-foreground')}
                  >
                    <span className="flex-1">{s.titulo}</span>
                    {ok && <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-label="lida" />}
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      <article className="min-w-0 max-w-[68ch]">
        <p className="eyebrow">Módulo 0{moduloAtual.ordem} · Leitura guiada</p>
        <h1 className="mt-2.5 text-[34px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[40px]">{moduloAtual.titulo}</h1>
        <div className="mt-5 flex flex-wrap gap-2">
          <Badge variant="outline" className="h-7 px-2.5 text-[12.5px]"><Clock aria-hidden /> {moduloAtual.duracaoMin} min</Badge>
          <Badge variant="outline" className="h-7 px-2.5 text-[12.5px]"><BookOpenText aria-hidden /> 4 seções + checagem</Badge>
          <Badge variant="outline" className="h-7 border-primary/25 bg-brand-soft px-2.5 text-[12.5px] text-brand-ink"><Target aria-hidden /> Prepara para: Triagem de chamados</Badge>
        </div>

        <div className="mt-10 space-y-12 text-[16.5px] leading-[1.75] text-foreground/80 [&_h2]:mb-3 [&_h2]:scroll-mt-24 [&_h2]:text-[23px] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-[-0.025em] [&_h2]:text-foreground [&_strong]:font-semibold [&_strong]:text-foreground">
          <section id="por-que" className="scroll-mt-24">
            <h2>Por que texto livre não basta</h2>
            <p>Quando outro sistema vai consumir a resposta de um modelo, “quase certo” é o mesmo que errado. Um campo com nome diferente, um valor que ninguém previu ou um parágrafo de cortesia antes do JSON quebram a integração em produção.</p>
            <p className="mt-4">O modelo processa e devolve <T k="Token">tokens</T>, não objetos. Ele não sabe que existe um banco de dados esperando a resposta. Quem sabe é você, e por isso o formato precisa ser combinado e conferido.</p>
          </section>

          <section id="contrato" className="scroll-mt-24">
            <h2>O contrato: JSON Schema</h2>
            <p>Antes de escrever o prompt, defina o contrato da saída com um <T k="JSON Schema">JSON Schema</T>. Ele diz quais campos existem, de que tipo são e quais valores são aceitos.</p>
            <figure className="mt-5 overflow-hidden rounded-xl border border-code-border bg-code-bg shadow-sm">
              <figcaption className="flex items-center gap-2 border-b border-code-border bg-code-chrome px-4 py-2 font-mono text-[12px] text-code-muted">
                <FileJson2 className="size-3.5" aria-hidden /> chamado.schema.json
                <button type="button" onClick={() => { navigator.clipboard?.writeText(schema).catch(() => {}); mostrarToast('Schema copiado'); }} className="ml-auto inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-code-muted hover:bg-white/10 hover:text-code-text" aria-label="Copiar schema"><Copy className="size-3.5" /></button>
              </figcaption>
              <pre className="scroll-code overflow-x-auto p-4 font-mono text-[13px] leading-6 text-code-text"><code>{realceJson(schema)}</code></pre>
            </figure>
          </section>

          <section id="prompt" className="scroll-mt-24">
            <h2>Prompt de sistema e exemplos</h2>
            <p>O <T k="Prompt de sistema">prompt de sistema</T> descreve o papel do modelo e repete o formato esperado. Dois ou três exemplos de entrada e saída, a técnica <T k="Few-shot">few-shot</T>, costumam reduzir bastante os desvios.</p>
            <p className="mt-4">Para classificação, use <T k="Temperatura">temperatura</T> 0: você quer a mesma resposta para o mesmo chamado, não criatividade.</p>
          </section>

          <section id="validar" className="scroll-mt-24">
            <h2>Validar antes de confiar</h2>
            <p>Mesmo com tudo isso, o modelo pode inventar um valor plausível e fora do combinado. É uma forma de <T k="Alucinação">alucinação</T>. O prompt pede; <strong>quem garante o contrato é o seu código</strong>.</p>
            <Alert className="mt-5 border-primary/25 bg-brand-soft/70 text-[15px] [&>svg]:text-primary">
              <ShieldCheck aria-hidden />
              <AlertTitle className="text-brand-ink">Uso crítico</AlertTitle>
              <AlertDescription className="text-[14.5px] leading-relaxed text-foreground/75">Decida, antes de implementar, o que acontece quando a validação falha: tentar de novo, usar um valor padrão seguro ou mandar para uma pessoa revisar. Essa decisão vai para o seu diário.</AlertDescription>
            </Alert>
          </section>

          <section id="checagem" className="scroll-mt-24">
            <h2>Checagem rápida</h2>
            <Card className="gap-4 py-5">
              <CardHeader className="px-5">
                <CardTitle className="text-[16px] leading-snug font-medium">O modelo devolveu <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13.5px]">"prioridade": "urgentíssima"</code>. Qual é a melhor reação do seu sistema?</CardTitle>
              </CardHeader>
              <CardContent className="px-5">
                <RadioGroup value={resposta ?? ''} onValueChange={setResposta} aria-label="Pergunta de checagem" className="gap-2">
                  {alternativas.map((a) => {
                    const marcada = resposta === a.id;
                    return (
                      <Label key={a.id} htmlFor={`alt-${a.id}`} className={cn('flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 text-[15px] font-normal leading-snug transition-colors',
                        marcada ? (a.certa ? 'border-success/50 bg-success-soft' : 'border-destructive/40 bg-danger-soft') : 'hover:bg-accent/60')}>
                        <RadioGroupItem value={a.id} id={`alt-${a.id}`} className="mt-0.5" />
                        <span className="flex-1 text-foreground">{a.texto}</span>
                      </Label>
                    );
                  })}
                </RadioGroup>
                <AnimatePresence>
                  {alt && (
                    <motion.p key={alt.id} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status" className={cn('mt-3 flex items-center gap-2 text-sm font-medium', alt.certa ? 'text-success' : 'text-danger')}>
                      {alt.certa ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />} {alt.explica}
                    </motion.p>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>
          </section>
        </div>

        <div className="mt-12 flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center">
          {estado.moduloConcluido ? (
            <>
              <motion.span initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="grid size-10 place-items-center rounded-full bg-success-soft text-success"><Check className="size-5" strokeWidth={3} aria-hidden /></motion.span>
              <p className="flex-1 text-[15px]"><strong className="font-semibold">Módulo concluído.</strong> <span className="text-muted-foreground">Agora aplique no desafio de triagem.</span></p>
              <Button onClick={() => navegar('/estudante/desafio/especificacao')}>Ir para o desafio <ArrowRight /></Button>
            </>
          ) : (
            <>
              <p className="flex-1 text-[15px] text-muted-foreground">Terminou a leitura e a checagem? Marque para liberar o próximo módulo.</p>
              <Button onClick={concluir}><Check /> Marcar como concluído</Button>
            </>
          )}
        </div>
      </article>

      <aside className="hidden xl:block">
        <Card className="sticky top-20 gap-0 py-5">
          <CardHeader className="px-5 pb-3">
            <p className="eyebrow">Glossário do módulo</p>
          </CardHeader>
          <CardContent className="px-5">
            <dl className="space-y-3.5">
              {Object.entries(glossario).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[13.5px] font-medium">{k}</dt>
                  <dd className="mt-0.5 line-clamp-3 text-[12.5px] leading-snug text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
