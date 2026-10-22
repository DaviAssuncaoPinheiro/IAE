import { Link } from 'react-router-dom';
import { Bot, Check, CircleCheck, FlaskConical, GitBranch, Lightbulb, Lock, PartyPopper, ThumbsUp, X } from 'lucide-react';
import { Barra } from '../../components/ui';
import { useDemo } from '../../lib/store';
import { sugestoesDiario, type Decisao, type SugestaoIA } from '../../data/desafio';

const MIN = 20;

const decisoes: { id: Decisao; rotulo: string; icone: typeof Check; ativo: string }[] = [
  { id: 'aceitou', rotulo: 'Aceitei', icone: ThumbsUp, ativo: 'border-ok bg-ok-soft text-ok' },
  { id: 'adaptou', rotulo: 'Adaptei', icone: GitBranch, ativo: 'border-warn bg-warn-soft text-warn' },
  { id: 'descartou', rotulo: 'Descartei', icone: X, ativo: 'border-bad bg-bad-soft text-bad' },
];

const origem: Record<SugestaoIA['origem'], { icone: typeof Bot; classe: string }> = {
  Tutor: { icone: Lightbulb, classe: 'bg-tutor-soft text-tutor-ink' },
  Modelo: { icone: Bot, classe: 'bg-sunken text-ink-2' },
  Avaliação: { icone: FlaskConical, classe: 'bg-brand-soft text-brand-ink' },
};

export default function Diario() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const reg = estado.diario;
  const completo = (id: string) => !!reg[id]?.decisao && (reg[id]?.justificativa.trim().length ?? 0) >= MIN;
  const feitos = sugestoesDiario.filter((s) => completo(s.id)).length;
  const pronto = feitos === sugestoesDiario.length;
  const finalizada = estado.entregaFinalizada;

  const set = (id: string, p: Partial<{ decisao: Decisao; justificativa: string }>) =>
    atualizar((e) => ({ diario: { ...e.diario, [id]: { ...(e.diario[id] ?? { justificativa: '' }), ...p } } }));

  const finalizar = () => {
    atualizar({ entregaFinalizada: true });
    mostrarToast('Entrega finalizada e enviada para a professora.');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <div>
          <h2 className="text-2xl font-semibold">O que você fez com cada sugestão da IA?</h2>
          <p className="mt-1 max-w-[68ch] text-[15px] text-ink-2">Para cada sugestão do tutor, do modelo ou da avaliação, diga se aceitou, adaptou ou descartou, e por quê. É isso que mostra o uso crítico da IA no seu trabalho.</p>
        </div>
        {sugestoesDiario.map((s, i) => {
          const r = reg[s.id];
          const o = origem[s.origem];
          const len = r?.justificativa.trim().length ?? 0;
          const ok = completo(s.id);
          return (
            <article key={s.id} className={`card p-5 transition-shadow ${ok ? 'ring-1 ring-ok/30' : ''}`} aria-labelledby={`sug-${s.id}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-ink-3">#{i + 1}</span>
                <span className={`chip ${o.classe}`}><o.icone className="h-3.5 w-3.5" aria-hidden /> {s.origem}</span>
                <span className="text-xs text-ink-3">{s.quando}</span>
                {ok && <span className="ml-auto chip bg-ok-soft text-ok"><Check className="h-3.5 w-3.5" aria-hidden /> Registrado</span>}
              </div>
              <p id={`sug-${s.id}`} className="mt-2.5 text-[15.5px] font-medium leading-snug">{s.texto}</p>
              <fieldset disabled={finalizada} className="mt-4">
                <legend className="sr-only">Sua decisão sobre a sugestão {i + 1}</legend>
                <div className="flex flex-wrap gap-2" role="radiogroup">
                  {decisoes.map((d) => {
                    const sel = r?.decisao === d.id;
                    return (
                      <label key={d.id} className={`relative flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-[14px] font-semibold transition-colors ${sel ? d.ativo : 'border-line-strong text-ink-2 hover:border-ink-3 hover:text-ink'} has-[:focus-visible]:outline has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand`}>
                        <input type="radio" name={`dec-${s.id}`} className="sr-only" checked={sel} onChange={() => set(s.id, { decisao: d.id })} />
                        <d.icone className="h-4 w-4" aria-hidden /> {d.rotulo}
                      </label>
                    );
                  })}
                </div>
                <label htmlFor={`just-${s.id}`} className="mt-4 block text-[13px] font-semibold text-ink-2">Justificativa</label>
                <textarea
                  id={`just-${s.id}`}
                  rows={2}
                  className="field mt-1 resize-y text-[14.5px] disabled:bg-paper"
                  placeholder="Por que tomou essa decisão? O que mudou no código ou na especificação?"
                  value={r?.justificativa ?? ''}
                  onChange={(e) => set(s.id, { justificativa: e.target.value })}
                  aria-describedby={`cont-${s.id}`}
                />
                <p id={`cont-${s.id}`} className={`mt-1 text-right font-mono text-[11px] ${len >= MIN ? 'text-ok' : 'text-ink-3'}`}>{len >= MIN ? 'ok' : `mínimo ${MIN} caracteres · ${len}/${MIN}`}</p>
              </fieldset>
            </article>
          );
        })}
      </div>

      <aside className="xl:sticky xl:top-20 xl:self-start">
        <div className="card p-5">
          {finalizada ? (
            <div className="text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-ok-soft text-ok"><PartyPopper className="h-6 w-6" aria-hidden /></span>
              <h3 className="mt-3 text-lg font-semibold">Entrega finalizada</h3>
              <p className="mt-1 text-sm text-ink-2">A professora Márcia recebeu sua entrega com o diário. Você será avisado quando houver revisão.</p>
              <Link to="/estudante" className="btn-secondary mt-4 w-full">Voltar ao início</Link>
            </div>
          ) : (
            <>
              <p className="eyebrow">Para finalizar a entrega</p>
              <p className="mt-2 font-display text-3xl font-bold">{feitos}<span className="text-lg text-ink-3">/{sugestoesDiario.length}</span></p>
              <p className="text-sm text-ink-2">registros completos</p>
              <div className="mt-3"><Barra valor={feitos / sugestoesDiario.length} rotulo="Registros completos no diário" /></div>
              <ul className="mt-4 space-y-1.5 text-[13.5px] text-ink-2">
                <li className="flex items-center gap-2"><CircleCheck className="h-4 w-4 text-ok" aria-hidden /> Especificação enviada</li>
                <li className="flex items-center gap-2"><CircleCheck className="h-4 w-4 text-ok" aria-hidden /> Testes automáticos executados</li>
                <li className="flex items-center gap-2">{pronto ? <CircleCheck className="h-4 w-4 text-ok" aria-hidden /> : <Lock className="h-4 w-4 text-ink-3" aria-hidden />} Diário de decisões completo</li>
              </ul>
              <button onClick={finalizar} disabled={!pronto} className="btn-primary mt-5 w-full">Finalizar entrega</button>
              {!pronto && <p className="mt-2 text-center text-xs text-ink-3">Classifique e justifique todas as sugestões.</p>}
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
