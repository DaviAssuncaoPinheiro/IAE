import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from 'recharts';
import { BellRing, CircleAlert, CircleCheck, Save, TrendingUp, Users } from 'lucide-react';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { PageHeader } from '@/components/app/page';
import { useDemo, fmt, pct } from '@/lib/store';
import { cn } from '@/lib/utils';
import { cotaInicial, maioresConsumos, usoDiario } from '@/data/turmas';

const ESTUDANTES = 28;
const chartConfig = { tokens: { label: 'Tokens', color: 'var(--chart-1)' } } satisfies ChartConfig;
const iniciais = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

function CampoNumero({ id, rotulo, ajuda, valor, setValor, min, max, passo, sufixo }: { id: string; rotulo: string; ajuda: string; valor: number; setValor: (n: number) => void; min: number; max: number; passo: number; sufixo: string }) {
  return (
    <div className="grid gap-2.5">
      <label htmlFor={id} className="text-sm font-medium">{rotulo}</label>
      <div className="flex items-center gap-4">
        <Slider min={min} max={max} step={passo} value={[Math.min(max, Math.max(min, valor))]} onValueChange={([v]) => setValor(v)} className="flex-1" aria-label={`${rotulo} (controle deslizante)`} />
        <div className="relative w-[148px]">
          <Input id={id} type="text" inputMode="numeric" value={fmt(valor)} onChange={(e) => setValor(Number(e.target.value.replace(/\D/g, '')) || 0)} className="num pr-14 text-right font-mono text-[13.5px]" aria-describedby={`${id}-a`} />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">{sufixo}</span>
        </div>
      </div>
      <p id={`${id}-a`} className="text-[13px] text-muted-foreground">{ajuda}</p>
    </div>
  );
}

export default function Cota() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const [teto, setTeto] = useState(estado.cota.limiteTurma);
  const [porEstudante, setPorEstudante] = useState(estado.cota.limitePorEstudante);
  const [alerta, setAlerta] = useState(Math.round(estado.cota.alerta * 100));
  const usado = cotaInicial.usado;
  const soma = porEstudante * ESTUDANTES;
  const excede = soma > teto;
  const maxIndividual = Math.floor(teto / ESTUDANTES / 1000) * 1000;
  const uso = usado / teto;
  const ritmo = usado / 22;
  const projecao = Math.round(ritmo * 31);
  const mediaPermitida = Math.round(teto / 31);
  const alterado = teto !== estado.cota.limiteTurma || porEstudante !== estado.cota.limitePorEstudante || alerta !== Math.round(estado.cota.alerta * 100);
  const projAlta = projecao / teto >= alerta / 100;

  const salvar = () => {
    atualizar({ cota: { limiteTurma: teto, limitePorEstudante: porEstudante, alerta: alerta / 100 } });
    mostrarToast('Cota atualizada. Estudantes verão o novo limite.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`Cota de uso · ${cotaInicial.periodo}`}
        title="Engenharia de Software · Turma A"
        description="A turma tem um teto mensal de tokens e cada estudante recebe um limite individual dentro dele. Assim o custo fica previsível sem deixar ninguém sem acesso."
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_392px]">
        <Card aria-labelledby="uso-h" className="gap-5">
          <CardHeader>
            <CardDescription id="uso-h">Consumo no mês</CardDescription>
            <CardTitle className="num text-[40px] font-semibold leading-none tracking-[-0.04em]"><NumberTicker value={usado} /></CardTitle>
            <p className="text-sm text-muted-foreground">de {fmt(teto)} tokens · {pct(uso)} do teto</p>
            <CardAction>
              <div className={cn('rounded-lg border px-3.5 py-2.5 text-[13px]', projAlta ? 'border-warning/30 bg-warning-soft text-warning' : 'border-success/30 bg-success-soft text-success')}>
                <p className="flex items-center gap-1.5 font-medium"><TrendingUp className="size-3.5" aria-hidden /> Projeção para 31/10</p>
                <p className="mt-0.5 text-foreground/80"><span className="num font-mono font-semibold text-foreground">{fmt(projecao)}</span> tokens ({pct(projecao / teto)})</p>
              </div>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-7">
            <div className="relative pt-1">
              <div className="h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(uso * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Consumo do teto da turma">
                <div className="h-full rounded-full bg-[linear-gradient(90deg,oklch(0.62_0.17_258),var(--primary))] transition-[width] duration-700" style={{ width: `${Math.min(1, uso) * 100}%` }} />
              </div>
              <div className="absolute top-0 h-5 w-0.5 rounded bg-warning" style={{ left: `${alerta}%` }} aria-hidden />
              <p className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>0</span>
                <span className="inline-flex items-center gap-1 text-warning" style={{ marginLeft: `calc(${alerta}% - 120px)` }}><BellRing className="size-3.5" aria-hidden /> alerta em {alerta}%</span>
                <span>{fmt(teto)}</span>
              </p>
            </div>

            <div>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium">Uso diário da turma</h3>
                <span className="flex items-center gap-2 text-[12.5px] text-muted-foreground"><span className="h-0 w-5 border-t-2 border-dashed border-warning" aria-hidden /> ritmo sustentável: {fmt(mediaPermitida)} por dia</span>
              </div>
              <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full" role="img" aria-label={`Gráfico de barras do uso diário em outubro. Pico de ${fmt(72300)} tokens no dia 21.`}>
                <BarChart accessibilityLayer data={usoDiario} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="barra-uso" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-tokens)" stopOpacity={0.95} />
                      <stop offset="100%" stopColor="var(--color-tokens)" stopOpacity={0.55} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="dia" tickLine={false} axisLine={false} tickMargin={8} interval={2} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v / 1000}k`} width={44} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent labelFormatter={(_, p) => `${p?.[0]?.payload?.dia} de outubro`} formatter={(v) => (<span className="flex w-full justify-between gap-4"><span className="text-muted-foreground">Uso</span><span className="num font-medium">{fmt(v as number)} tokens</span></span>)} />} />
                  <ReferenceLine y={mediaPermitida} stroke="var(--warning)" strokeDasharray="5 4" strokeWidth={1.5} />
                  <Bar dataKey="tokens" fill="url(#barra-uso)" radius={[4, 4, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ChartContainer>
            </div>
          </CardContent>
        </Card>

        <Card aria-labelledby="config-h" className="gap-0 py-0 xl:sticky xl:top-20">
          <CardHeader className="border-b py-5">
            <CardTitle id="config-h" className="text-[17px]">Limites</CardTitle>
            <CardDescription>Valem para o período de {cotaInicial.periodo.toLowerCase()}.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 py-6">
            <CampoNumero id="teto" rotulo="Teto da turma" ajuda={`${fmt(teto)} tokens: o máximo que a turma inteira pode usar no mês.`} valor={teto} setValor={setTeto} min={200000} max={3000000} passo={50000} sufixo="tokens" />
            <CampoNumero id="individual" rotulo="Limite por estudante" ajuda={`Até ${fmt(maxIndividual)} para caber no teto com ${ESTUDANTES} estudantes.`} valor={porEstudante} setValor={setPorEstudante} min={5000} max={120000} passo={1000} sufixo="tokens" />
            <div className="grid gap-2.5">
              <div className="flex items-baseline justify-between">
                <label htmlFor="alerta" className="text-sm font-medium">Avisar quando o uso chegar a</label>
                <span className="num font-mono text-[15px] font-semibold">{alerta}%</span>
              </div>
              <Slider id="alerta" min={50} max={95} step={5} value={[alerta]} onValueChange={([v]) => setAlerta(v)} aria-label="Avisar quando o uso chegar a" aria-valuetext={`${alerta}%`} />
              <p className="text-[13px] text-muted-foreground">Você e o estudante recebem um aviso ao atingir esse ponto.</p>
            </div>
            <Alert role="status" className={cn(excede ? 'border-destructive/30 bg-danger-soft [&>svg]:text-danger' : 'border-success/30 bg-success-soft [&>svg]:text-success')}>
              {excede ? <CircleAlert aria-hidden /> : <CircleCheck aria-hidden />}
              <AlertTitle className="num line-clamp-none font-mono text-[13px]">{ESTUDANTES} × {fmt(porEstudante)} = {fmt(soma)} <span className="font-sans font-medium">· {excede ? 'passa do teto' : 'cabe no teto'}</span></AlertTitle>
              <AlertDescription className="text-foreground/75">{excede ? `Passa o teto em ${fmt(soma - teto)} tokens. Reduza o limite individual para até ${fmt(maxIndividual)}.` : `Folga de ${fmt(teto - soma)} tokens no teto da turma.`}</AlertDescription>
            </Alert>
          </CardContent>
          <CardFooter className="justify-end gap-2 rounded-b-xl border-t bg-muted/40 py-4">
            {alterado && <span className="mr-auto flex items-center gap-1.5 text-[13px] text-muted-foreground"><span className="size-1.5 rounded-full bg-warning" aria-hidden /> Alterações não salvas</span>}
            <Button onClick={salvar} disabled={excede || !alterado}><Save /> Salvar limites</Button>
          </CardFooter>
        </Card>
      </div>

      <Card aria-labelledby="top-h" className="gap-5">
        <CardHeader>
          <CardTitle id="top-h" className="flex items-center gap-2 text-[15px]"><Users className="size-4 text-muted-foreground" aria-hidden /> Maiores consumos individuais</CardTitle>
          <CardDescription>em relação ao limite de {fmt(porEstudante)} por estudante</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
            {maioresConsumos.map((m) => {
              const r = m.tokens / porEstudante;
              const cor = r >= 1 ? 'var(--danger)' : r >= alerta / 100 ? 'var(--warning)' : 'var(--primary)';
              return (
                <li key={m.nome} className="flex items-center gap-3">
                  <Avatar className="size-8"><AvatarFallback className="text-[11px] font-medium">{iniciais(m.nome)}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1.5 flex justify-between text-[13.5px]"><span className="font-medium">{m.nome}</span><span className="num font-mono text-[12.5px] text-muted-foreground">{fmt(m.tokens)} · <strong className={cn('font-semibold', r >= alerta / 100 ? 'text-warning' : 'text-foreground')}>{pct(r)}</strong></span></div>
                    <div className="relative h-1.5 rounded-full bg-muted">
                      <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${Math.min(1, r) * 100}%`, background: cor }} />
                      <span className="absolute -top-1 h-3.5 w-0.5 rounded bg-warning" style={{ left: `${alerta}%` }} aria-hidden />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
