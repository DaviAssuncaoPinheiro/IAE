import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BellRing, CircleAlert, CircleCheck, Save, Users } from 'lucide-react';
import { useDemo, fmt, pct } from '../../lib/store';
import { cotaInicial, maioresConsumos, usoDiario } from '../../data/turmas';

const ESTUDANTES = 28;

function CampoNumero({ id, rotulo, ajuda, valor, setValor, min, max, passo, sufixo }: { id: string; rotulo: string; ajuda: string; valor: number; setValor: (n: number) => void; min: number; max: number; passo: number; sufixo: string }) {
  return (
    <div>
      <label htmlFor={id} className="label">{rotulo}</label>
      <div className="flex items-center gap-3">
        <input type="range" min={min} max={max} step={passo} value={valor} onChange={(e) => setValor(Number(e.target.value))} className="h-2 flex-1 cursor-pointer accent-brand" aria-label={`${rotulo} (controle deslizante)`} />
        <div className="relative w-[150px]">
          <input id={id} type="number" min={min} max={max} step={passo} value={valor} onChange={(e) => setValor(Number(e.target.value) || 0)} className="field py-2 pr-14 text-right font-mono text-[14px]" aria-describedby={`${id}-a`} />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-3">{sufixo}</span>
        </div>
      </div>
      <p id={`${id}-a`} className="hint mt-1.5">{ajuda}</p>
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

  const salvar = () => {
    atualizar({ cota: { limiteTurma: teto, limitePorEstudante: porEstudante, alerta: alerta / 100 } });
    mostrarToast('Cota atualizada. Estudantes verão o novo limite.');
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="eyebrow">Cota de uso · {cotaInicial.periodo}</p>
        <h1 className="mt-2 text-[32px] font-bold leading-tight">Engenharia de Software · Turma A</h1>
        <p className="mt-1 max-w-3xl text-ink-2">A turma tem um teto mensal de tokens e cada estudante recebe um limite individual dentro dele. Assim o custo fica previsível sem deixar ninguém sem acesso.</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="uso-h" className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 id="uso-h" className="font-sans text-[15px] font-semibold text-ink-2">Consumo no mês</h2>
              <p className="mt-1 font-display text-[40px] font-bold leading-none">{fmt(usado)}</p>
              <p className="mt-1 text-sm text-ink-2">de {fmt(teto)} tokens · {pct(uso)} do teto</p>
            </div>
            <div className={`rounded-xl px-4 py-3 text-[13.5px] ${projecao / teto >= alerta / 100 ? 'bg-warn-soft text-warn' : 'bg-ok-soft text-ok'}`}>
              <p className="font-semibold">Projeção para 31/10</p>
              <p className="mt-0.5"><span className="font-mono font-semibold">{fmt(projecao)}</span> tokens ({pct(projecao / teto)})</p>
            </div>
          </div>
          <div className="relative mt-6">
            <div className="h-4 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuenow={Math.round(uso * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Consumo do teto da turma">
              <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${Math.min(1, uso) * 100}%` }} />
            </div>
            <div className="absolute -top-1.5 h-7 w-0.5 rounded bg-warn" style={{ left: `${alerta}%` }} aria-hidden />
            <p className="mt-2 text-xs text-warn" style={{ paddingLeft: `max(0px, calc(${alerta}% - 70px))` }}>
              <BellRing className="mr-1 inline h-3.5 w-3.5" aria-hidden />alerta em {alerta}%
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-sans text-[14px] font-semibold">Uso diário da turma</h3>
              <span className="flex items-center gap-2 text-[12.5px] text-ink-3"><span className="h-0 w-5 border-t-2 border-dashed border-warn" aria-hidden /> ritmo sustentável: {fmt(mediaPermitida)} por dia</span>
            </div>
            <div className="h-[300px]" role="img" aria-label={`Gráfico de barras do uso diário em outubro. Pico de ${fmt(72300)} tokens no dia 21.`}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={usoDiario} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="#EDE9DF" />
                  <XAxis dataKey="dia" tickLine={false} axisLine={false} tick={{ fill: '#61656F', fontSize: 12 }} interval={2} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#61656F', fontSize: 12 }} tickFormatter={(v: number) => `${v / 1000}k`} width={44} />
                  <Tooltip cursor={{ fill: '#F5F2EA' }} contentStyle={{ borderRadius: 10, border: '1px solid #DDD7C9', fontSize: 13 }} formatter={(v: number) => [`${fmt(v)} tokens`, 'Uso']} labelFormatter={(d: number) => `${d} de outubro`} />
                  <ReferenceLine y={mediaPermitida} stroke="#8F5600" strokeDasharray="5 4" strokeWidth={1.5} />
                  <Bar dataKey="tokens" fill="#0E5E57" radius={[4, 4, 0, 0]} maxBarSize={22} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section aria-labelledby="config-h" className="card flex flex-col">
          <div className="border-b border-line px-6 py-4">
            <h2 id="config-h" className="text-xl font-semibold">Limites</h2>
            <p className="text-[13px] text-ink-3">Valem para o período de {cotaInicial.periodo.toLowerCase()}.</p>
          </div>
          <div className="space-y-6 px-6 py-5">
            <CampoNumero id="teto" rotulo="Teto da turma" ajuda={`${fmt(teto)} tokens: o máximo que a turma inteira pode usar no mês.`} valor={teto} setValor={setTeto} min={200000} max={3000000} passo={50000} sufixo="tokens" />
            <CampoNumero id="individual" rotulo="Limite por estudante" ajuda={`Até ${fmt(maxIndividual)} para caber no teto com ${ESTUDANTES} estudantes.`} valor={porEstudante} setValor={setPorEstudante} min={5000} max={120000} passo={1000} sufixo="tokens" />
            <div>
              <label htmlFor="alerta" className="label">Avisar quando o uso chegar a</label>
              <div className="flex items-center gap-3">
                <input id="alerta" type="range" min={50} max={95} step={5} value={alerta} onChange={(e) => setAlerta(Number(e.target.value))} className="h-2 flex-1 cursor-pointer accent-brand" aria-valuetext={`${alerta}%`} />
                <span className="w-12 text-right font-mono text-[15px] font-semibold">{alerta}%</span>
              </div>
              <p className="hint mt-1.5">Você e o estudante recebem um aviso ao atingir esse ponto.</p>
            </div>
            <div className={`flex gap-3 rounded-xl p-4 text-[13.5px] leading-snug ${excede ? 'bg-bad-soft text-bad' : 'bg-ok-soft text-ok'}`} role="status">
              {excede ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> : <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
              <p>
                <span className="font-mono font-semibold">{ESTUDANTES} × {fmt(porEstudante)} = {fmt(soma)}</span>
                <span className="block text-ink-2">{excede ? `Passa o teto em ${fmt(soma - teto)} tokens. Reduza o limite individual para até ${fmt(maxIndividual)}.` : `Cabe no teto, com folga de ${fmt(teto - soma)} tokens.`}</span>
              </p>
            </div>
          </div>
          <div className="mt-auto flex items-center justify-end gap-2 border-t border-line bg-paper/60 px-6 py-4">
            {alterado && <span className="mr-auto text-[13px] text-ink-3">Alterações não salvas</span>}
            <button onClick={salvar} disabled={excede || !alterado} className="btn-primary"><Save className="h-4 w-4" aria-hidden /> Salvar limites</button>
          </div>
        </section>
      </div>

      <section aria-labelledby="top-h" className="card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="top-h" className="flex items-center gap-2 font-sans text-[16px] font-semibold"><Users className="h-[18px] w-[18px] text-ink-3" aria-hidden /> Maiores consumos individuais</h2>
          <span className="text-[13px] text-ink-3">em relação ao limite de {fmt(porEstudante)} por estudante</span>
        </div>
        <ul className="mt-5 grid gap-x-10 gap-y-4 md:grid-cols-2">
          {maioresConsumos.map((m) => {
            const r = m.tokens / porEstudante;
            const cor = r >= 1 ? '#B4321F' : r >= alerta / 100 ? '#C77A0A' : '#0E5E57';
            return (
              <li key={m.nome}>
                <div className="mb-1.5 flex justify-between text-[14px]"><span className="font-medium">{m.nome}</span><span className="font-mono text-[13px] text-ink-2">{fmt(m.tokens)} · <strong style={{ color: r >= alerta / 100 ? '#8F5600' : undefined }}>{pct(r)}</strong></span></div>
                <div className="relative h-2 rounded-full bg-sunken">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(1, r) * 100}%`, background: cor }} />
                  <span className="absolute -top-1 h-4 w-px bg-warn" style={{ left: `${alerta}%` }} aria-hidden />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
