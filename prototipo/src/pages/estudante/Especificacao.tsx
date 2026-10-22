import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Building2, Check, CircleCheck, Lock, LockOpen, Plus, Send, ShieldAlert, Target, Ticket, Trash2, Wand2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, CardAction } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { desafio, especificacaoExemplo, type Especificacao as Spec } from '@/data/desafio';

function Secao({ n, titulo, ajuda, feito, ultimo, children }: { n: number; titulo: string; ajuda: string; feito: boolean; ultimo?: boolean; children: ReactNode }) {
  return (
    <section className="relative pl-11">
      {!ultimo && <span aria-hidden className={cn('absolute left-[13px] top-9 bottom-[-28px] w-0.5 rounded-full transition-colors', feito ? 'bg-primary/60' : 'bg-border')} />}
      <span className={cn('absolute left-0 top-0 grid size-7 place-items-center rounded-full text-xs font-semibold transition-colors', feito ? 'bg-primary text-primary-foreground' : 'bg-background text-muted-foreground ring-1 ring-border')}>
        <AnimatePresence mode="wait" initial={false}>
          {feito ? (
            <motion.span key="ok" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="grid"><Check className="size-3.5" strokeWidth={3} aria-label="Seção completa" /></motion.span>
          ) : (
            <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{n}</motion.span>
          )}
        </AnimatePresence>
      </span>
      <h3 className="text-[15px] font-semibold leading-7 tracking-[-0.01em]">{titulo}</h3>
      <p className="mb-3 text-[13px] text-muted-foreground">{ajuda}</p>
      {children}
    </section>
  );
}

const corPrioridade: Record<string, string> = {
  alta: 'border-warning/30 bg-warning-soft text-warning',
  média: 'bg-secondary text-secondary-foreground',
  crítica: 'border-destructive/30 bg-danger-soft text-danger',
  baixa: 'bg-secondary text-secondary-foreground',
};

export default function Especificacao() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const s = estado.especificacao;
  const enviada = estado.especificacaoEnviada;
  const set = (p: Partial<Spec>) => atualizar((e) => ({ especificacao: { ...e.especificacao, ...p } }));

  const ok = {
    objetivo: s.objetivo.trim().length >= 30,
    io: s.entradas.trim().length >= 15 && s.saidas.trim().length >= 15,
    criterios: s.criterios.filter((c) => c.trim().length >= 8).length >= 2,
    uso: s.usoIA.trim().length >= 40,
  };
  const completas = Object.values(ok).filter(Boolean).length;
  const pronta = completas === 4;

  const enviar = () => {
    atualizar({ especificacaoEnviada: true });
    mostrarToast('Especificação enviada. Implementação liberada.');
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Card aria-labelledby="enunciado-h" className="gap-0 py-0 xl:sticky xl:top-20">
        <div className="space-y-5 p-6">
          <div className="flex gap-3 rounded-lg bg-muted/60 p-4">
            <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <p className="eyebrow">Cenário</p>
              <p className="mt-1 text-[14px] leading-relaxed text-foreground/80">{desafio.cenario}</p>
            </div>
          </div>
          <div>
            <h2 id="enunciado-h" className="flex items-center gap-2 text-[17px] font-semibold tracking-[-0.02em]"><Target className="size-4.5 text-primary" aria-hidden /> Enunciado</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed">{desafio.enunciado}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Restrições</h3>
            <ul className="mt-2.5 space-y-2">
              {desafio.restricoes.map((r) => (
                <li key={r} className="flex gap-2.5 text-[13.5px] leading-snug text-muted-foreground"><ShieldAlert className="mt-px size-4 shrink-0 text-primary/80" aria-hidden />{r}</li>
              ))}
            </ul>
          </div>
        </div>
        <Separator />
        <div className="p-6">
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Ticket className="size-4 text-muted-foreground" aria-hidden /> Exemplos de chamados rotulados</h3>
          <ul className="mt-3 divide-y overflow-hidden rounded-lg border">
            {desafio.exemplos.map((ex) => (
              <li key={ex.id} className="bg-background p-3.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-mono text-xs text-muted-foreground">{ex.id}</span>
                  <Badge variant="outline" className="border-primary/25 bg-brand-soft text-brand-ink">{ex.categoria}</Badge>
                  <Badge variant="outline" className={corPrioridade[ex.prioridade]}>{ex.prioridade}</Badge>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-snug text-foreground/80">“{ex.texto}”</p>
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <Card aria-labelledby="spec-h" className="gap-0 py-0">
        <CardHeader className="border-b py-5">
          <CardTitle id="spec-h" className="text-[18px] tracking-[-0.02em]">Sua especificação</CardTitle>
          <CardDescription>Escreva o que vai construir antes de abrir o editor de código.</CardDescription>
          <CardAction className="flex items-center gap-3">
            <div className="flex items-center gap-2" aria-live="polite">
              <span className="flex gap-1" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={cn('h-1.5 w-5 rounded-full transition-colors duration-300', i < completas ? 'bg-primary' : 'bg-muted')} />)}</span>
              <span className="num font-mono text-xs text-muted-foreground">{completas}/4 seções</span>
            </div>
          </CardAction>
        </CardHeader>

        <CardContent className="px-6 py-6">
          {!enviada && (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-dashed border-tutor/30 bg-tutor-soft/50 px-3.5 py-2.5">
              <p className="text-[13px] text-muted-foreground">Atalho para apresentações: preenche os campos com uma especificação de referência.</p>
              <Button type="button" variant="ghost" size="sm" onClick={() => atualizar({ especificacao: especificacaoExemplo })} className="shrink-0 text-tutor hover:bg-tutor-soft hover:text-tutor">
                <Wand2 /> Preencher exemplo
              </Button>
            </div>
          )}
          <fieldset disabled={enviada} className="space-y-7">
            <legend className="sr-only">Campos da especificação</legend>
            <Secao n={1} titulo="Objetivo" ajuda="Que problema do cenário a solução resolve, e para quem?" feito={ok.objetivo}>
              <Label htmlFor="objetivo" className="sr-only">Objetivo</Label>
              <Textarea id="objetivo" rows={2} className="min-h-0 resize-y bg-background text-[14.5px]" placeholder="Ex.: Reduzir o tempo de espera de chamados críticos…" value={s.objetivo} onChange={(e) => set({ objetivo: e.target.value })} />
            </Secao>
            <Secao n={2} titulo="Entradas e saídas" ajuda="Formato do que chega e do que sai. Liste os valores permitidos." feito={ok.io}>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="grid content-start gap-1.5">
                  <Label htmlFor="entradas" className="text-[13px] text-muted-foreground">Entradas</Label>
                  <Textarea id="entradas" rows={4} className="resize-y bg-background text-[14px]" placeholder="Texto do chamado, tamanho máximo…" value={s.entradas} onChange={(e) => set({ entradas: e.target.value })} />
                </div>
                <div className="grid content-start gap-1.5">
                  <Label htmlFor="saidas" className="text-[13px] text-muted-foreground">Saídas</Label>
                  <Textarea id="saidas" rows={4} className="resize-y bg-background font-mono text-[12.5px] leading-snug" placeholder='{ "categoria": …, "prioridade": … }' value={s.saidas} onChange={(e) => set({ saidas: e.target.value })} />
                </div>
              </div>
            </Secao>
            <Secao n={3} titulo="Critérios de aceitação" ajuda="Condições verificáveis. Pelo menos dois." feito={ok.criterios}>
              <ul className="space-y-2">
                {s.criterios.map((c, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CircleCheck className={cn('size-4.5 shrink-0 transition-colors', c.trim().length >= 8 ? 'text-primary' : 'text-border')} aria-hidden />
                    <Label htmlFor={`crit-${i}`} className="sr-only">Critério {i + 1}</Label>
                    <Input id={`crit-${i}`} className="bg-background" placeholder={i === 0 ? 'Ex.: 100% das respostas são JSON válido' : 'Outro critério verificável'} value={c} onChange={(e) => set({ criterios: s.criterios.map((x, j) => (j === i ? e.target.value : x)) })} />
                    {s.criterios.length > 1 && !enviada && (
                      <Button type="button" variant="ghost" size="icon" onClick={() => set({ criterios: s.criterios.filter((_, j) => j !== i) })} className="shrink-0 text-muted-foreground hover:text-danger" aria-label={`Remover critério ${i + 1}`}><Trash2 /></Button>
                    )}
                  </li>
                ))}
              </ul>
              {!enviada && (
                <Button type="button" variant="ghost" size="sm" onClick={() => set({ criterios: [...s.criterios, ''] })} className="mt-2 text-primary hover:text-primary"><Plus /> Adicionar critério</Button>
              )}
            </Secao>
            <Secao n={4} titulo="Como a IA será usada" ajuda="O que o modelo faz, o que ele não decide sozinho e como você confere a resposta." feito={ok.uso} ultimo>
              <Label htmlFor="uso" className="sr-only">Como a IA será usada</Label>
              <Textarea id="uso" rows={3} className="resize-y bg-background text-[14.5px]" placeholder="Ex.: O modelo sugere a classificação; a regra de negócio valida…" value={s.usoIA} onChange={(e) => set({ usoIA: e.target.value })} />
            </Secao>
          </fieldset>
        </CardContent>

        <CardFooter className="gap-3 rounded-b-xl border-t bg-muted/40 py-4">
          {enviada ? (
            <>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success-soft text-success"><LockOpen className="size-4" aria-hidden /></span>
              <p className="flex-1 text-sm"><strong className="font-semibold">Especificação enviada.</strong> <span className="text-muted-foreground">A implementação está liberada e a especificação fica como referência.</span></p>
              <Button onClick={() => navegar('/estudante/desafio/ambiente')}>Ir para implementação <ArrowRight /></Button>
            </>
          ) : (
            <>
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground ring-1 ring-border"><Lock className="size-4" aria-hidden /></span>
              <p className="flex-1 text-sm text-muted-foreground">A aba <strong className="font-medium text-foreground">Implementação</strong> fica bloqueada até você enviar a especificação{pronta ? '.' : `. Faltam ${4 - completas} seç${4 - completas === 1 ? 'ão' : 'ões'}.`}</p>
              <Button onClick={enviar} disabled={!pronta}><Send /> Enviar especificação</Button>
            </>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
