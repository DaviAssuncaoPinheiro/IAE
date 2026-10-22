import { AlertCircle, ArrowRight, CheckCircle, Edit05, XCircle } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { ProgressBarCircle } from '@/components/base/progress-indicators/progress-circles';
import { Accordion, Card } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { feedbackGeral, resultadoTestes, resultadoUsoCritico, type ResultadoCriterio, type StatusCriterio } from '@/data/desafio';

const estilo: Record<StatusCriterio, { icone: typeof CheckCircle; cor: string; rotulo: string; badge: 'success' | 'error' | 'warning' }> = {
  passou: { icone: CheckCircle, cor: 'text-fg-success-primary', rotulo: 'Atendido', badge: 'success' },
  falhou: { icone: XCircle, cor: 'text-fg-error-primary', rotulo: 'Ainda não', badge: 'error' },
  parcial: { icone: AlertCircle, cor: 'text-fg-warning-primary', rotulo: 'Em parte', badge: 'warning' },
};

function Lista({ itens }: { itens: ResultadoCriterio[] }) {
  return (
    <ul className="divide-y divide-border-secondary">
      {itens.map((it) => {
        const e = estilo[it.status];
        return (
          <li key={it.id} className="flex gap-3 py-3.5">
            <e.icone className={cx('mt-0.5 size-5 shrink-0', e.cor)} aria-hidden />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="text-md font-semibold text-primary">{it.descricao}</p>
                <Badge type="pill-color" color={e.badge} size="sm">{e.rotulo}</Badge>
              </div>
              <p className="mt-0.5 text-sm text-tertiary">{it.detalhe}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Resultado() {
  const { estado } = useDemo();
  const testesOk = resultadoTestes.filter((t) => t.status === 'passou').length;
  const usoOk = resultadoUsoCritico.filter((t) => t.status === 'passou').length;
  return (
    <div className="flex flex-col gap-6">
      <Card as="section" aria-labelledby="nota-h" className="grid gap-8 p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div className="mx-auto">
          <ProgressBarCircle value={feedbackGeral.nota} max={10} size="xs" label="Nota" valueFormatter={(v) => v.toLocaleString('pt-BR')} />
        </div>
        <div>
          <p className="text-sm font-semibold text-brand-secondary">Correção automática · nota preliminar</p>
          <h2 id="nota-h" className="mt-2 text-display-xs font-bold text-primary">Bom trabalho, Lucas. Falta validar a resposta do modelo.</h2>
          <p className="mt-3 text-md text-tertiary">{feedbackGeral.resumo}</p>
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card as="section" aria-labelledby="melhorar-h" className="p-6">
          <h2 id="melhorar-h" className="text-lg font-bold text-primary">O que melhorar agora</h2>
          <ol className="mt-4 flex flex-col gap-4">
            {feedbackGeral.proximosPassos.map((p, i) => (
              <li key={p} className="flex gap-3 text-md text-secondary">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-secondary text-sm font-bold text-brand-secondary">{i + 1}</span>
                <span className="pt-0.5">{p}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="flex flex-col gap-3">
          <Accordion title="Testes automáticos" meta={`${testesOk} de ${resultadoTestes.length} passaram`}>
            <Lista itens={resultadoTestes} />
          </Accordion>
          <Accordion title="Uso responsável da IA" meta={`${usoOk} de ${resultadoUsoCritico.length} atendidos`}>
            <Lista itens={resultadoUsoCritico} />
          </Accordion>
          <p className="px-1 text-sm text-tertiary">Nota simulada neste protótipo. Na plataforma, a professora revisa e pode ajustar.</p>
        </div>
      </div>

      <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
        {estado.entregaFinalizada ? (
          <p className="flex flex-1 items-center gap-2 text-md font-semibold text-success-primary"><CheckCircle className="size-5" aria-hidden /> Entrega finalizada. A professora já recebeu seu diário.</p>
        ) : (
          <>
            <div className="flex-1">
              <p className="text-md font-bold text-primary">Último passo: o diário</p>
              <p className="text-md text-tertiary">Conte o que fez com cada sugestão da IA para finalizar a entrega.</p>
            </div>
            <Button href="#/estudante/desafio/diario" size="lg" iconLeading={Edit05} iconTrailing={ArrowRight}>Escrever diário</Button>
          </>
        )}
      </Card>
    </div>
  );
}
