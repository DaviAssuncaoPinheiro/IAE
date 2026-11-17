import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, CheckCircle, Save01 } from '@untitledui/icons';
import type { CotaEntrada, CotaTurma } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Slider } from '@/components/base/slider/slider';
import { Avatar } from '@/components/base/avatar/avatar';
import { ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { ChartTooltipContent } from '@/components/application/charts/charts-base';
import { Card, PageHeader } from '@/components/app/ui';
import { CarregandoBloco, ErroBloco, SeletorTurma, Vazio, mensagemErro, useCarga, useTurmaEscolhida } from '@/components/professor/comum';
import { api } from '@/lib/api';
import { fmt, pct, useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const iniciais = (n: string) => n.split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();

function infoPeriodo(periodo: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(periodo);
  if (!m) return { nome: periodo, dias: 30 };
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  return { nome: `${meses[mes - 1] ?? m[2]} de ${ano}`, dias: new Date(ano, mes, 0).getDate() };
}
/** "2026-11-03" vira "03/11"; outro formato fica como veio. */
function rotuloDia(dia: string) {
  const m = /^\d{4}-(\d{2})-(\d{2})/.exec(dia);
  return m ? `${m[2]}/${m[1]}` : dia;
}
const milhar = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi` : v >= 1000 ? `${Math.round(v / 1000)} mil` : String(v));

function CampoNumero({ id, rotulo, ajuda, valor, setValor, min, max, passo, invalido }: {
  id: string; rotulo: string; ajuda: string; valor: number; setValor: (n: number) => void; min: number; max: number; passo: number; invalido?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Input
        id={id}
        label={rotulo}
        inputMode="numeric"
        value={fmt(valor)}
        onChange={(v) => setValor(Number(v.replace(/\D/g, '')) || 0)}
        hint={ajuda}
        isInvalid={invalido}
      />
      <Slider
        aria-label={`${rotulo}, controle deslizante`}
        minValue={min}
        maxValue={max}
        step={passo}
        formatOptions={{ style: 'decimal' }}
        value={Math.min(max, Math.max(min, valor))}
        onChange={(v) => setValor(Array.isArray(v) ? v[0] : v)}
      />
    </div>
  );
}

function Uso({ c, alerta }: { c: CotaTurma; alerta: number }) {
  const periodo = infoPeriodo(c.periodo);
  const fracao = c.tetoTurma > 0 ? c.usadoTurma / c.tetoTurma : 0;
  const ritmoMes = Math.round(c.tetoTurma / periodo.dias);
  const dados = c.usoPorDia.map((d) => ({ ...d, rotulo: rotuloDia(d.dia) }));
  const pico = dados.reduce<{ rotulo: string; tokens: number } | null>((m, d) => (!m || d.tokens > m.tokens ? d : m), null);
  const atingiuAlerta = fracao >= alerta;

  return (
    <Card as="section" aria-labelledby="uso-h" className="p-5 sm:p-6">
      <h2 id="uso-h" className="text-sm font-medium text-tertiary">Usado em {periodo.nome}</h2>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <p className="font-display text-display-sm font-bold text-primary sm:text-display-md">{pct(fracao)}</p>
        <p className="text-md text-tertiary">do limite da turma ({fmt(c.usadoTurma)} de {fmt(c.tetoTurma)} tokens)</p>
      </div>
      <div className="relative mt-5">
        <ProgressBarBase value={Math.min(100, fracao * 100)} className="h-3" progressClassName={cx(atingiuAlerta && 'bg-fg-warning-secondary')} />
        <span className="absolute -top-1.5 h-6 w-0.5 rounded bg-fg-warning-secondary" style={{ left: `${Math.min(100, alerta * 100)}%` }} aria-hidden />
      </div>
      <p className={cx('mt-4 flex items-start gap-2 text-md', atingiuAlerta ? 'text-warning-primary' : 'text-tertiary')}>
        {atingiuAlerta ? <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden /> : <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden />}
        {atingiuAlerta
          ? `A turma já passou do aviso de ${pct(alerta)}. Restam ${fmt(Math.max(0, c.tetoTurma - c.usadoTurma))} tokens no mês.`
          : `O aviso aparece quando a turma chegar a ${pct(alerta)} do limite.`}
      </p>

      <div className="mt-8">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-md font-semibold text-primary">Uso por dia</h3>
          <span className="flex items-center gap-2 text-sm text-tertiary">
            <span className="h-0 w-5 border-t-2 border-dashed border-fg-warning-secondary" aria-hidden /> ritmo que cabe no mês ({fmt(ritmoMes)} por dia)
          </span>
        </div>
        {dados.length === 0 ? (
          <p className="py-8 text-center text-md text-tertiary">Ainda não houve uso da IA neste mês.</p>
        ) : (
          <div role="img" aria-label={`Gráfico de barras do uso diário da IA em ${periodo.nome}.${pico ? ` Maior uso em ${pico.rotulo}, com ${fmt(pico.tokens)} tokens.` : ''}`}>
            <ResponsiveContainer initialDimension={{ width: 1, height: 1 }} className="h-60!">
              <BarChart data={dados} className="text-tertiary [&_.recharts-text]:text-xs" margin={{ left: 0, right: 0, top: 8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="currentColor" className="text-utility-neutral-100" />
                <XAxis dataKey="rotulo" fill="currentColor" axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={12} tickMargin={8} />
                <YAxis fill="currentColor" axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => milhar(v)} />
                <Tooltip content={<ChartTooltipContent />} formatter={(v) => `${fmt(Number(v))} tokens`} labelFormatter={(d) => `Dia ${d}`} cursor={{ className: 'fill-utility-neutral-200/30' }} />
                <ReferenceLine y={ritmoMes} ifOverflow="extendDomain" stroke="var(--color-fg-warning-secondary)" strokeDasharray="5 4" strokeWidth={1.5} />
                <Bar isAnimationActive={false} dataKey="tokens" name="Uso" fill="currentColor" className="text-utility-brand-400" radius={[6, 6, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Card>
  );
}

function MaioresConsumos({ c, alerta }: { c: CotaTurma; alerta: number }) {
  return (
    <Card as="section" aria-labelledby="maiores-h" className="p-5 sm:p-6">
      <h2 id="maiores-h" className="text-lg font-bold text-primary">Quem mais usou</h2>
      <p className="mt-0.5 text-sm text-tertiary">Uso de cada estudante comparado ao limite dele.</p>
      {c.maioresConsumos.length === 0 ? (
        <p className="mt-5 text-md text-tertiary">Ninguém usou a IA ainda neste mês.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-5">
          {c.maioresConsumos.map((m) => {
            const r = m.limite > 0 ? m.tokens / m.limite : 0;
            return (
              <li key={m.usuarioId} className="flex items-center gap-3">
                <Avatar size="sm" initials={iniciais(m.nome)} />
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="truncate text-md font-medium text-secondary">{m.nome}</span>
                    <span className={cx('text-sm tabular-nums', r >= alerta ? 'font-semibold text-warning-primary' : 'text-tertiary')}>
                      {fmt(m.tokens)} de {fmt(m.limite)} ({pct(r)})
                    </span>
                  </div>
                  <ProgressBarBase value={Math.min(100, r * 100)} progressClassName={cx(r >= alerta && 'bg-fg-warning-secondary')} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Limites({ c, onSalvo }: { c: CotaTurma; onSalvo: (c: CotaTurma) => void }) {
  const { aviso } = useSessao();
  const [teto, setTeto] = useState(c.tetoTurma);
  const [porEstudante, setPorEstudante] = useState(c.limitePorEstudante);
  const [alerta, setAlerta] = useState(Math.round(c.alerta * 100));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    setTeto(c.tetoTurma);
    setPorEstudante(c.limitePorEstudante);
    setAlerta(Math.round(c.alerta * 100));
  }, [c]);
  useEffect(() => { setErro(''); }, [teto, porEstudante, alerta]);

  const n = c.estudantes;
  const soma = porEstudante * n;
  const excede = soma > teto;
  const maxIndividual = n > 0 ? Math.floor(teto / n) : teto;
  const invalido = teto <= 0 || porEstudante <= 0;
  const alterado = teto !== c.tetoTurma || porEstudante !== c.limitePorEstudante || alerta !== Math.round(c.alerta * 100);
  const maxTeto = Math.max(3_000_000, Math.ceil((Math.max(teto, c.tetoTurma) * 1.5) / 100_000) * 100_000);
  const maxIndiv = Math.max(200_000, Math.ceil((Math.max(porEstudante, c.limitePorEstudante) * 1.5) / 10_000) * 10_000);
  // Quem já usou o novo limite fica sem IA até o mês virar. Sem a lista completa, usa a dos maiores consumos.
  const usos = c.usoPorEstudante ?? c.maioresConsumos;
  const jaPassaram = porEstudante > 0 ? usos.filter((u) => u.tokens >= porEstudante).length : 0;
  const turmaBloqueada = teto > 0 && teto <= c.usadoTurma;

  const salvar = async () => {
    if (excede || invalido || !alterado) return;
    setSalvando(true);
    setErro('');
    const entrada: CotaEntrada = { tetoTurma: teto, limitePorEstudante: porEstudante, alerta: alerta / 100 };
    try {
      const nova = await api.turmas.salvarCota(c.turmaId, entrada);
      onSalvo(nova);
      aviso('Limites salvos. Os estudantes já veem o novo valor.');
    } catch (e) {
      setErro(mensagemErro(e, 'Não foi possível salvar os limites.'));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <Card as="section" aria-labelledby="limites-h" className="xl:sticky xl:top-8">
      <div className="border-b border-secondary px-5 py-5 sm:px-6">
        <h2 id="limites-h" className="text-lg font-bold text-primary">Limites</h2>
        <p className="text-sm text-tertiary">Valem para {infoPeriodo(c.periodo).nome}.</p>
      </div>
      <div className="flex flex-col gap-6 px-5 py-5 sm:px-6">
        <CampoNumero id="teto" rotulo="Limite da turma (tokens)" ajuda="O máximo que a turma inteira pode usar no mês." valor={teto} setValor={setTeto} min={0} max={maxTeto} passo={10_000} invalido={teto <= 0 || excede} />
        <CampoNumero
          id="individual"
          rotulo="Limite por estudante (tokens)"
          ajuda={n > 0 ? `Até ${fmt(maxIndividual)} para caber no limite da turma.` : 'A turma ainda não tem estudantes.'}
          valor={porEstudante}
          setValor={setPorEstudante}
          min={0}
          max={maxIndiv}
          passo={1_000}
          invalido={porEstudante <= 0 || excede}
        />
        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span id="alerta-l" className="text-sm font-medium text-secondary">Avisar quando chegar a</span>
            <span className="text-md font-semibold text-primary tabular-nums">{alerta}%</span>
          </div>
          <Slider
            aria-labelledby="alerta-l"
            minValue={50}
            maxValue={95}
            step={5}
            formatOptions={{ style: 'decimal' }}
            value={Math.min(95, Math.max(50, alerta))}
            onChange={(v) => setAlerta(Array.isArray(v) ? v[0] : v)}
          />
          <p className="text-sm text-tertiary">Ao passar desse ponto, o estudante vê um aviso na tela de início e você vê o destaque nesta página.</p>
        </div>

        <div role="status" aria-live="polite" className={cx('flex gap-3 rounded-2xl p-4', excede ? 'bg-error-primary' : 'bg-success-primary')}>
          {excede ? <AlertCircle className="mt-0.5 size-5 shrink-0 text-fg-error-primary" aria-hidden /> : <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden />}
          <div className="text-md">
            <p className={cx('font-semibold', excede ? 'text-error-primary' : 'text-success-primary')}>
              {n} × {fmt(porEstudante)} = {fmt(soma)}, {excede ? 'passa do limite' : 'cabe no limite'}
            </p>
            <p className="text-secondary">
              {excede ? `Passa o limite da turma em ${fmt(soma - teto)}. Use até ${fmt(maxIndividual)} por estudante ou aumente o limite da turma.` : `Sobram ${fmt(teto - soma)} no limite da turma.`}
            </p>
          </div>
        </div>

        {erro && (
          <p role="alert" className="flex items-start gap-2 rounded-xl bg-error-primary p-3 text-sm font-medium text-error-primary">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {erro}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 rounded-b-[20px] border-t border-secondary bg-secondary px-5 py-4 sm:px-6">
        {(turmaBloqueada || jaPassaram > 0) && !invalido && (
          <div role="status" aria-live="polite" className="flex w-full flex-col gap-2">
            {turmaBloqueada && (
              <p className="flex items-start gap-2 rounded-xl bg-warning-primary p-3 text-sm font-medium text-warning-primary">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                A turma já usou {fmt(c.usadoTurma)} tokens este mês, mais que esse limite. Com ele, a turma inteira fica sem uso da IA até o próximo mês.
              </p>
            )}
            {jaPassaram > 0 && (
              <p className="flex items-start gap-2 rounded-xl bg-warning-primary p-3 text-sm font-medium text-warning-primary">
                <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
                {jaPassaram === 1
                  ? '1 estudante já passou desse limite e fica sem uso da IA até o próximo mês.'
                  : `${jaPassaram} estudantes já passaram desse limite e ficam sem uso da IA até o próximo mês.`}
              </p>
            )}
          </div>
        )}
        {alterado && <span className="mr-auto text-sm text-tertiary">Alterações não salvas</span>}
        {alterado && <Button color="tertiary" size="lg" onPress={() => { setTeto(c.tetoTurma); setPorEstudante(c.limitePorEstudante); setAlerta(Math.round(c.alerta * 100)); }} isDisabled={salvando}>Desfazer</Button>}
        <Button size="lg" iconLeading={Save01} isDisabled={excede || invalido || !alterado} isLoading={salvando} showTextWhileLoading onPress={salvar}>Salvar limites</Button>
      </div>
    </Card>
  );
}

export default function Cota() {
  const { turmas, turmaId, turma, escolher } = useTurmaEscolhida();
  const cota = useCarga(turmaId ? () => api.turmas.cota(turmaId) : null, [turmaId]);
  const c = cota.dados;
  const alertaSalvo = useMemo(() => c?.alerta ?? 0.8, [c]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={c ? `Uso da IA · ${infoPeriodo(c.periodo).nome}` : 'Uso da IA'}
        title={turma ? `Uso da IA na turma ${turma.nome}` : 'Uso da IA'}
        description="A turma tem um limite no mês e cada estudante tem o seu, dentro dele. Assim o custo fica previsível e o uso de um estudante não consome o limite dos outros."
      />

      {turmas.carregando && <CarregandoBloco linhas={1} texto="Carregando turmas…" />}
      {turmas.erro && <ErroBloco mensagem={turmas.erro} onTentar={turmas.recarregar} />}
      {turmas.dados && turmas.dados.length === 0 && (
        <Vazio titulo="Você ainda não tem turmas" texto="Crie uma turma para definir os limites de uso da IA." acao={<Button href="#/professor/turmas" color="secondary" size="md">Ir para turmas</Button>} />
      )}
      {turmas.dados && turmas.dados.length > 1 && <SeletorTurma turmas={turmas.dados} turmaId={turmaId} onEscolher={escolher} />}

      {cota.carregando && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <CarregandoBloco linhas={6} />
          <CarregandoBloco linhas={5} />
        </div>
      )}
      {cota.erro && <ErroBloco mensagem={cota.erro} onTentar={cota.recarregar} titulo="Não foi possível carregar o uso da IA" />}
      {c && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="flex min-w-0 flex-col gap-6">
            <Uso c={c} alerta={alertaSalvo} />
            <MaioresConsumos c={c} alerta={alertaSalvo} />
          </div>
          <Limites c={c} onSalvo={cota.setDados} />
        </div>
      )}
    </div>
  );
}
