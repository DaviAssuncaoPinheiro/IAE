import { Link } from 'react-router-dom';
import { ArrowRight, CircleAlert, CircleCheck, CircleX, FlaskConical, Info, MessageSquareQuote, NotebookPen, ShieldCheck } from 'lucide-react';
import { Anel } from '../../components/ui';
import { useDemo } from '../../lib/store';
import { feedbackGeral, resultadoTestes, resultadoUsoCritico, type ResultadoCriterio, type StatusCriterio } from '../../data/desafio';

const estilo: Record<StatusCriterio, { icone: typeof CircleCheck; cor: string; fundo: string; rotulo: string }> = {
  passou: { icone: CircleCheck, cor: 'text-ok', fundo: 'bg-ok-soft', rotulo: 'Atendido' },
  falhou: { icone: CircleX, cor: 'text-bad', fundo: 'bg-bad-soft', rotulo: 'Não atendido' },
  parcial: { icone: CircleAlert, cor: 'text-warn', fundo: 'bg-warn-soft', rotulo: 'Parcial' },
};

function Lista({ titulo, icone: Icone, itens, id }: { titulo: string; icone: typeof FlaskConical; itens: ResultadoCriterio[]; id: string }) {
  const ok = itens.filter((i) => i.status === 'passou').length;
  return (
    <section aria-labelledby={id} className="card overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-5 py-4">
        <Icone className="h-5 w-5 text-ink-2" aria-hidden />
        <h2 id={id} className="flex-1 font-sans text-[16px] font-semibold">{titulo}</h2>
        <span className="font-mono text-[13px] text-ink-2">{ok}/{itens.length} atendidos</span>
      </div>
      <ul className="divide-y divide-line">
        {itens.map((it) => {
          const e = estilo[it.status];
          return (
            <li key={it.id} className="flex gap-3.5 px-5 py-4">
              <e.icone className={`mt-0.5 h-5 w-5 shrink-0 ${e.cor}`} aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug">{it.descricao}</p>
                  <span className={`chip shrink-0 ${e.fundo} ${e.cor}`}>{e.rotulo}</span>
                </div>
                <p className="mt-1 text-[13.5px] leading-snug text-ink-2">{it.detalhe}</p>
                <p className="mt-1 font-mono text-[11px] text-ink-3">peso {it.peso}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Resultado() {
  const { estado } = useDemo();
  const testesOk = resultadoTestes.filter((t) => t.status === 'passou').length;
  const usoOk = resultadoUsoCritico.filter((t) => t.status === 'passou').length;
  return (
    <div className="space-y-5">
      <section className="card grid gap-6 p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <Anel valor={feedbackGeral.nota / 10} tamanho={104} espessura={9} cor="#0E5E57">
          <span className="text-center leading-none"><span className="block font-display text-[30px] font-bold">{feedbackGeral.nota.toLocaleString('pt-BR')}</span><span className="text-[11px] text-ink-3">de 10</span></span>
        </Anel>
        <div>
          <p className="eyebrow">Nota preliminar · avaliação automática</p>
          <h2 className="mt-1 text-2xl font-semibold">Bom caminho, falta validar a saída do modelo</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="chip bg-ok-soft text-ok"><CircleCheck className="h-3.5 w-3.5" aria-hidden /> {testesOk + usoOk} critérios atendidos</span>
            <span className="chip bg-bad-soft text-bad"><CircleX className="h-3.5 w-3.5" aria-hidden /> 2 não atendidos</span>
            <span className="chip bg-warn-soft text-warn"><CircleAlert className="h-3.5 w-3.5" aria-hidden /> 1 parcial</span>
          </div>
        </div>
        {estado.entregaFinalizada ? (
          <span className="chip bg-ok-soft px-3 py-1.5 text-[13px] text-ok"><CircleCheck className="h-4 w-4" aria-hidden /> Entrega finalizada</span>
        ) : (
          <Link to="/estudante/desafio/diario" className="btn-primary"><NotebookPen className="h-4 w-4" aria-hidden /> Registrar diário para finalizar <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Lista id="testes-h" titulo="Testes automatizados" icone={FlaskConical} itens={resultadoTestes} />
        <Lista id="uso-h" titulo="Critérios de uso crítico da IA" icone={ShieldCheck} itens={resultadoUsoCritico} />
      </div>

      <section aria-labelledby="feedback-h" className="card grid gap-6 p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          <h2 id="feedback-h" className="flex items-center gap-2 font-sans text-[16px] font-semibold"><MessageSquareQuote className="h-5 w-5 text-brand" aria-hidden /> Feedback geral</h2>
          <p className="mt-3 text-[15.5px] leading-relaxed text-ink-2">{feedbackGeral.resumo}</p>
        </div>
        <div className="rounded-xl bg-paper p-5">
          <p className="text-sm font-semibold">Próximos passos sugeridos</p>
          <ol className="mt-3 space-y-2.5">
            {feedbackGeral.proximosPassos.map((p, i) => (
              <li key={p} className="flex gap-3 text-[14px] leading-snug text-ink-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white font-mono text-[11px] font-bold text-ink ring-1 ring-line">{i + 1}</span>{p}</li>
            ))}
          </ol>
        </div>
      </section>
      <p className="flex items-center gap-2 text-[13px] text-ink-3"><Info className="h-4 w-4" aria-hidden /> Correção simulada neste protótipo. Na plataforma, a professora pode revisar e ajustar a nota.</p>
    </div>
  );
}
