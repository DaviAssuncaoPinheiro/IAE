import { useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarClock, Check, Clock, GraduationCap, Lightbulb, Lock, NotebookPen, Send, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/app/page';
import { TrailGlyph } from '@/components/app/trail-glyph';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { catalogoDesafios } from '@/data/turmas';

const HOJE = '2026-10-22';

function somarDias(dias: number) {
  const d = new Date(`${HOJE}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function dataLonga(data: string, hora: string) {
  if (!data) return '—';
  const d = new Date(`${data}T${hora || '23:59'}:00`);
  return `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}, ${hora}`;
}

function trilhaId(trilha: string) {
  const m = trilha.match(/Trilha (\d)/);
  return m ? Number(m[1]) : 0;
}

function Passo({ n, titulo, descricao, children }: { n: number; titulo: string; descricao: string; children: ReactNode }) {
  return (
    <Card className="gap-0 py-0">
      <fieldset>
        <legend className="sr-only">{titulo}</legend>
        <CardHeader className="flex items-center gap-3 border-b py-4">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground font-mono text-xs font-semibold text-background">{n}</span>
          <div>
            <CardTitle className="text-[15px]" aria-hidden>{titulo}</CardTitle>
            <p className="text-[13px] text-muted-foreground">{descricao}</p>
          </div>
        </CardHeader>
        <CardContent className="p-6">{children}</CardContent>
      </fieldset>
    </Card>
  );
}

const choice = 'cursor-pointer rounded-lg! transition-colors hover:bg-accent/50';
const nivelInfo = { 1: 'Só perguntas orientadoras.', 2: 'Perguntas e pistas.', 3: 'Até a indicação concreta de onde olhar. Nunca código.' } as const;
const nivelCor = { 1: 'data-[state=on]:bg-hint-1-soft data-[state=on]:text-hint-1', 2: 'data-[state=on]:bg-hint-2-soft data-[state=on]:text-hint-2', 3: 'data-[state=on]:bg-hint-3-soft data-[state=on]:text-hint-3' } as const;

export default function Atribuir() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const loc = useLocation() as { state?: { turmaId?: string } };
  const [turmaId, setTurmaId] = useState(loc.state?.turmaId ?? 'pi-2');
  const [desafioId, setDesafioId] = useState('triagem-chamados');
  const [data, setData] = useState('2026-11-07');
  const [hora, setHora] = useState('23:59');
  const [nivel, setNivel] = useState<1 | 2 | 3>(3);
  const [diario, setDiario] = useState(true);
  const turma = estado.turmas.find((t) => t.id === turmaId)!;
  const desafio = catalogoDesafios.find((d) => d.id === desafioId)!;
  const dataInvalida = !data || data <= HOJE;
  const jaAtribuido = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === desafioId);

  const atribuir = (e: FormEvent) => {
    e.preventDefault();
    if (dataInvalida || jaAtribuido) return;
    atualizar((s) => ({
      atribuicoes: [...s.atribuicoes, { id: `at-${Date.now()}`, turmaId, desafioId, prazo: `${data}T${hora}`, nivelMaximoDica: nivel }],
      turmas: s.turmas.map((t) => (t.id === turmaId ? { ...t, desafiosAtivos: t.desafiosAtivos + 1 } : t)),
    }));
    mostrarToast(`Desafio atribuído a ${turma.estudantes} estudantes`);
    navegar('/professor/painel');
  };

  return (
    <form onSubmit={atribuir} className="space-y-6" noValidate>
      <PageHeader eyebrow="Atribuição" title="Atribuir desafio" description="Escolha a turma, o desafio e o prazo. Os estudantes são avisados na hora." />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Passo n={1} titulo="Turma" descricao="Quem recebe o desafio">
            <RadioGroup value={turmaId} onValueChange={setTurmaId} className="grid gap-2.5 md:grid-cols-3" aria-label="Turma">
              {estado.turmas.map((t) => (
                <FieldLabel key={t.id} htmlFor={`turma-${t.id}`} className={choice}>
                  <Field orientation="horizontal" className="p-3.5!">
                    <FieldContent>
                      <FieldTitle className="leading-snug">{t.nome}</FieldTitle>
                      <FieldDescription className="flex items-center gap-1.5 text-[12.5px]"><Users className="size-3.5" aria-hidden /> {t.estudantes} estudantes · {t.turno}</FieldDescription>
                    </FieldContent>
                    <RadioGroupItem value={t.id} id={`turma-${t.id}`} />
                  </Field>
                </FieldLabel>
              ))}
            </RadioGroup>
          </Passo>

          <Passo n={2} titulo="Desafio" descricao="Catálogo alinhado às trilhas">
            <RadioGroup value={desafioId} onValueChange={setDesafioId} className="gap-2" aria-label="Desafio">
              {catalogoDesafios.map((d) => {
                const ativo = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === d.id);
                return (
                  <FieldLabel key={d.id} htmlFor={`des-${d.id}`} className={choice}>
                    <Field orientation="horizontal" className="items-start! gap-3.5 p-3.5!">
                      <TrailGlyph id={trilhaId(d.trilha)} size="sm" className="mt-0.5" />
                      <FieldContent className="gap-1">
                        <FieldTitle className="flex flex-wrap items-center gap-2 text-[14.5px]">
                          {d.titulo}
                          {ativo && <Badge variant="outline" className="border-warning/30 bg-warning-soft font-normal text-warning">Já atribuído a esta turma</Badge>}
                        </FieldTitle>
                        <FieldDescription className="text-[13px]">{d.descricao}</FieldDescription>
                        <span className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
                          <span>{d.trilha}</span>
                          <span className="inline-flex items-center gap-1"><GraduationCap className="size-3.5" aria-hidden />{d.bloom}</span>
                          <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{d.duracao}</span>
                        </span>
                      </FieldContent>
                      <RadioGroupItem value={d.id} id={`des-${d.id}`} className="mt-1" />
                    </Field>
                  </FieldLabel>
                );
              })}
            </RadioGroup>
          </Passo>

          <Passo n={3} titulo="Prazo e regras" descricao="Entrega e limites do tutor">
            <div className="grid gap-4 md:grid-cols-[1fr_160px]">
              <Field data-invalid={dataInvalida}>
                <FieldLabel htmlFor="data">Data de entrega</FieldLabel>
                <Input id="data" type="date" min={somarDias(1)} value={data} onChange={(e) => setData(e.target.value)} aria-invalid={dataInvalida} aria-describedby="data-ajuda" />
              </Field>
              <Field>
                <FieldLabel htmlFor="hora">Horário</FieldLabel>
                <Input id="hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
              </Field>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5" id="data-ajuda">
              {dataInvalida ? <p className="mr-1 text-[13px] font-medium text-danger">Escolha uma data a partir de amanhã.</p> : <span className="mr-1 text-[13px] text-muted-foreground">Atalhos:</span>}
              {[['+7 dias', 7], ['+14 dias', 14], ['+21 dias', 21]].map(([r, d]) => (
                <Button key={r} type="button" variant="outline" size="sm" onClick={() => setData(somarDias(d as number))} className={cn('h-7 rounded-full px-3 text-[12.5px]', data === somarDias(d as number) && 'border-primary/40 bg-brand-soft text-brand-ink')}>{r}</Button>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="grid gap-6 md:grid-cols-2">
              <Field>
                <FieldLabel id="nivel-l" className="flex items-center gap-1.5"><Lightbulb className="size-4 text-tutor" aria-hidden /> Nível máximo de dica do tutor</FieldLabel>
                <ToggleGroup type="single" variant="outline" value={String(nivel)} onValueChange={(v) => v && setNivel(Number(v) as 1 | 2 | 3)} aria-labelledby="nivel-l" className="w-full">
                  {([1, 2, 3] as const).map((n) => <ToggleGroupItem key={n} value={String(n)} className={cn('flex-1', nivelCor[n])}>Nível {n}</ToggleGroupItem>)}
                </ToggleGroup>
                <FieldDescription>{nivelInfo[nivel]}</FieldDescription>
              </Field>
              <div className="space-y-2.5">
                <FieldLabel htmlFor="diario" className={choice}>
                  <Field orientation="horizontal" className="p-3!">
                    <FieldContent>
                      <FieldTitle>Diário de decisões obrigatório</FieldTitle>
                      <FieldDescription className="text-[12.5px]">A entrega só finaliza com o diário completo.</FieldDescription>
                    </FieldContent>
                    <Switch id="diario" checked={diario} onCheckedChange={setDiario} />
                  </Field>
                </FieldLabel>
                <div className="flex items-start gap-3 rounded-lg border border-dashed bg-muted/40 p-3">
                  <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="text-sm"><span className="font-medium">Especificação antes do código</span><span className="block text-[12.5px] text-muted-foreground">Regra da plataforma, sempre ativa.</span></span>
                </div>
              </div>
            </div>
          </Passo>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20">
          <Card className="gap-0 overflow-hidden py-0 shadow-md">
            <div className="relative bg-[linear-gradient(140deg,oklch(0.5_0.215_268),oklch(0.42_0.2_285))] p-5 text-white">
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/70">Resumo</p>
              <p className="mt-2 text-[17px] font-semibold leading-snug tracking-[-0.015em]">{desafio.titulo}</p>
              <p className="mt-1 text-[13px] text-white/75">{desafio.trilha}</p>
            </div>
            <dl className="space-y-3.5 p-5 text-sm">
              <div className="flex gap-3"><Users className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Turma</dt><dd className="font-medium">{turma.nome}<span className="block text-[13px] font-normal text-muted-foreground">{turma.estudantes} estudantes serão avisados</span></dd></div></div>
              <div className="flex gap-3"><CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Prazo</dt><dd className={cn('first-letter:uppercase', dataInvalida && 'text-danger')}>{dataInvalida ? 'Prazo inválido' : dataLonga(data, hora)}</dd></div></div>
              <div className="flex gap-3"><Lightbulb className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Tutor</dt><dd>Dicas até o nível {nivel}</dd></div></div>
              <div className="flex gap-3"><NotebookPen className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden /><div><dt className="sr-only">Diário</dt><dd>{diario ? 'Diário obrigatório' : 'Diário opcional'}</dd></div></div>
            </dl>
            <div className="border-t p-4">
              <Button type="submit" size="lg" disabled={dataInvalida || jaAtribuido} className="w-full">
                {jaAtribuido ? <><Check /> Já atribuído</> : <><Send /> Atribuir desafio</>}
              </Button>
            </div>
          </Card>
          <Card className="gap-3 py-5">
            <CardHeader className="px-5"><CardTitle className="text-sm">Atribuições ativas</CardTitle></CardHeader>
            <CardContent className="px-5">
              <ul className="space-y-3">
                {estado.atribuicoes.map((a) => {
                  const t = estado.turmas.find((x) => x.id === a.turmaId);
                  const d = catalogoDesafios.find((x) => x.id === a.desafioId);
                  return (
                    <li key={a.id} className="flex gap-2.5 text-[13px] leading-snug">
                      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                      <span><span className="font-medium">{d?.titulo}</span><span className="block text-muted-foreground">{t?.nome} · até {new Date(a.prazo).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span></span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </form>
  );
}
