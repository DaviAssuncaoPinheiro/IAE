import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, CheckCircle, Save01 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Slider } from '@/components/base/slider/slider';
import { Avatar } from '@/components/base/avatar/avatar';
import { ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { ChartTooltipContent } from '@/components/application/charts/charts-base';
import { Accordion, Card, PageHeader } from '@/components/app/ui';
import { useDemo, fmt, pct } from '@/lib/store';
import { cx } from '@/utils/cx';
import { cotaInicial, maioresConsumos, usoDiario } from '@/data/turmas';

const ESTUDANTES = 28;
const iniciais = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

function CampoNumero({ id, rotulo, ajuda, valor, setValor, min, max, passo }: { id: string; rotulo: string; ajuda: string; valor: number; setValor: (n: number) => void; min: number; max: number; passo: number }) {
  return (
    <div className="flex flex-col gap-3">
      <Input id={id} label={rotulo} inputMode="numeric" value={fmt(valor)} onChange={(v) => setValor(Number(v.replace(/\D/g, '')) || 0)} hint={ajuda} size="md" />
      <Slider aria-label={`${rotulo} (controle deslizante)`} minValue={min} maxValue={max} step={passo} value={Math.min(max, Math.max(min, valor))} onChange={(v) => setValor(Array.isArray(v) ? v[0] : v)} />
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
  const projecao = Math.round((usado / 22) * 31);
  const mediaPermitida = Math.round(teto / 31);
  const alterado = teto !== estado.cota.limiteTurma || porEstudante !== estado.cota.limitePorEstudante || alerta !== Math.round(estado.cota.alerta * 100);

  const salvar = () => {
    atualizar({ cota: { limiteTurma: teto, limitePorEstudante: porEstudante, alerta: alerta / 100 } });
    mostrarToast('Limites atualizados. Os estudantes já veem o novo valor.');
  };

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow={`Uso da IA · ${cotaInicial.periodo}`} title="Uso da IA na Turma A" description="A turma tem um limite no mês e cada estudante tem o seu, dentro dele. Assim o custo fica previsível e ninguém fica sem acesso." />

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card as="section" aria-labelledby="uso-h" className="p-6">
            <h2 id="uso-h" className="text-sm font-medium text-tertiary">Usado até hoje</h2>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
              <p className="font-display text-display-md font-bold text-primary">{pct(uso)}</p>
              <p className="text-md text-tertiary">do limite da turma ({fmt(usado)} de {fmt(teto)})</p>
            </div>
            <div className="relative mt-5">
              <ProgressBarBase value={Math.min(100, uso * 100)} className="h-3" />
              <span className="absolute -top-1.5 h-5 w-0.5 rounded bg-fg-warning-secondary" style={{ left: `${alerta}%` }} aria-hidden />
            </div>
            <p className={cx('mt-4 flex items-start gap-2 text-md', projecao / teto >= alerta / 100 ? 'text-warning-primary' : 'text-success-primary')}>
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
              No ritmo atual, a turma chega a {pct(projecao / teto)} até 31/10. O aviso dispara em {alerta}%.
            </p>

            <div className="mt-8">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-md font-semibold text-primary">Uso por dia em outubro</h3>
                <span className="flex items-center gap-2 text-sm text-tertiary"><span className="h-0 w-5 border-t-2 border-dashed border-fg-warning-secondary" aria-hidden /> ritmo que cabe no mês</span>
              </div>
              <div role="img" aria-label="Gráfico de barras do uso diário da IA em outubro. Pico no dia 21.">
                <ResponsiveContainer initialDimension={{ width: 1, height: 1 }} className="h-60!">
                  <BarChart data={usoDiario} className="text-tertiary [&_.recharts-text]:text-xs" margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="currentColor" className="text-utility-neutral-100" />
                    <XAxis dataKey="dia" fill="currentColor" axisLine={false} tickLine={false} interval={2} tickMargin={8} />
                    <YAxis fill="currentColor" axisLine={false} tickLine={false} width={40} tickFormatter={(v: number) => `${v / 1000}k`} />
                    <Tooltip content={<ChartTooltipContent />} formatter={(v) => fmt(Number(v))} labelFormatter={(d) => `${d} de outubro`} cursor={{ className: 'fill-utility-neutral-200/30' }} />
                    <ReferenceLine y={mediaPermitida} stroke="var(--color-fg-warning-secondary)" strokeDasharray="5 4" strokeWidth={1.5} />
                    <Bar isAnimationActive={false} dataKey="tokens" name="Uso" fill="currentColor" className="text-utility-brand-300" radius={[6, 6, 0, 0]} maxBarSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>

          <Accordion title="Quem mais usou" meta="5 estudantes">
            <ul className="flex flex-col gap-4">
              {maioresConsumos.map((m) => {
                const r = m.tokens / porEstudante;
                return (
                  <li key={m.nome} className="flex items-center gap-3">
                    <Avatar size="sm" initials={iniciais(m.nome)} />
                    <span className="w-40 shrink-0 text-md text-secondary">{m.nome}</span>
                    <ProgressBarBase value={Math.min(100, r * 100)} />
                    <span className={cx('w-12 text-right text-sm tabular-nums', r >= alerta / 100 ? 'font-semibold text-warning-primary' : 'text-tertiary')}>{pct(r)}</span>
                  </li>
                );
              })}
            </ul>
          </Accordion>
        </div>

        <Card as="section" aria-labelledby="limites-h" className="xl:sticky xl:top-8">
          <div className="border-b border-secondary px-6 py-5">
            <h2 id="limites-h" className="text-lg font-bold text-primary">Limites</h2>
            <p className="text-sm text-tertiary">Valem para {cotaInicial.periodo.toLowerCase()}.</p>
          </div>
          <div className="flex flex-col gap-6 px-6 py-5">
            <CampoNumero id="teto" rotulo="Limite da turma" ajuda="O máximo da turma inteira no mês." valor={teto} setValor={setTeto} min={200000} max={3000000} passo={50000} />
            <CampoNumero id="individual" rotulo="Limite por estudante" ajuda={`Até ${fmt(maxIndividual)} para caber no limite.`} valor={porEstudante} setValor={setPorEstudante} min={5000} max={120000} passo={1000} />
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between"><span className="text-sm font-medium text-secondary">Avisar quando chegar a</span><span className="text-md font-semibold text-primary tabular-nums">{alerta}%</span></div>
              <Slider aria-label="Avisar quando o uso chegar a" minValue={50} maxValue={95} step={5} value={alerta} onChange={(v) => setAlerta(Array.isArray(v) ? v[0] : v)} />
            </div>
            <div role="status" className={cx('flex gap-3 rounded-2xl p-4', excede ? 'bg-error-primary' : 'bg-success-primary')}>
              {excede ? <AlertCircle className="mt-0.5 size-5 shrink-0 text-fg-error-primary" aria-hidden /> : <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden />}
              <div className="text-md">
                <p className={cx('font-semibold', excede ? 'text-error-primary' : 'text-success-primary')}>{ESTUDANTES} × {fmt(porEstudante)} = {fmt(soma)} · {excede ? 'passa do limite' : 'cabe no limite'}</p>
                <p className="text-secondary">{excede ? `Passa o teto em ${fmt(soma - teto)}. Use até ${fmt(maxIndividual)} por estudante.` : `Sobram ${fmt(teto - soma)} no limite da turma.`}</p>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-3 rounded-b-[20px] border-t border-secondary bg-secondary px-6 py-4">
            {alterado && <span className="mr-auto text-sm text-tertiary">Alterações não salvas</span>}
            <Button size="lg" iconLeading={Save01} isDisabled={excede || !alterado} onPress={salvar}>Salvar limites</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
