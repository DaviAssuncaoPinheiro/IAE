import { Link } from 'react-router-dom';
import { ArrowRight, CircleAlert, CircleCheck, CircleX, Coins, FlaskConical, Info, MessageSquareQuote, NotebookPen, ShieldCheck } from 'lucide-react';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ProgressRing } from '@/components/app/progress-ring';
import { Stagger, StaggerItem } from '@/components/app/page';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { feedbackGeral, resultadoTestes, resultadoUsoCritico, type ResultadoCriterio, type StatusCriterio } from '@/data/desafio';

const estilo: Record<StatusCriterio, { icone: typeof CircleCheck; cor: string; badge: string; rotulo: string }> = {
  passou: { icone: CircleCheck, cor: 'text-success', badge: 'border-success/30 bg-success-soft text-success', rotulo: 'Atendido' },
  falhou: { icone: CircleX, cor: 'text-danger', badge: 'border-destructive/30 bg-danger-soft text-danger', rotulo: 'Não atendido' },
  parcial: { icone: CircleAlert, cor: 'text-warning', badge: 'border-warning/30 bg-warning-soft text-warning', rotulo: 'Parcial' },
};

function Lista({ titulo, descricao, icone: Icone, itens, id }: { titulo: string; descricao: string; icone: typeof FlaskConical; itens: ResultadoCriterio[]; id: string }) {
  const ok = itens.filter((i) => i.status === 'passou').length;
  return (
    <Card aria-labelledby={id} className="gap-0 overflow-hidden py-0">
      <CardHeader className="border-b py-4">
        <CardTitle id={id} className="flex items-center gap-2 text-[15px]"><Icone className="size-4 text-muted-foreground" aria-hidden /> {titulo}</CardTitle>
        <CardDescription>{descricao}</CardDescription>
        <CardAction className="flex items-center gap-2.5 self-center">
          <span className="flex gap-0.5" aria-hidden>{itens.map((it) => <span key={it.id} className={cn('h-4 w-1.5 rounded-sm', it.status === 'passou' ? 'bg-success' : it.status === 'falhou' ? 'bg-danger' : 'bg-warning')} />)}</span>
          <span className="num font-mono text-[13px] text-muted-foreground">{ok}/{itens.length}</span>
        </CardAction>
      </CardHeader>
      <ul className="divide-y">
        {itens.map((it) => {
          const e = estilo[it.status];
          return (
            <li key={it.id} className="flex gap-3 px-6 py-3.5 transition-colors hover:bg-muted/40">
              <e.icone className={cn('mt-0.5 size-[18px] shrink-0', e.cor)} aria-hidden />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 flex-1 text-[14px] font-medium leading-snug">{it.descricao}</p>
                  <Badge variant="outline" className={cn('shrink-0', e.badge)}>{e.rotulo}</Badge>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{it.detalhe}</p>
                <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">peso {it.peso}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function Resultado() {
  const { estado } = useDemo();
  const testesOk = resultadoTestes.filter((t) => t.status === 'passou').length;
  const usoOk = resultadoUsoCritico.filter((t) => t.status === 'passou').length;
  return (
    <Stagger className="space-y-5">
      <StaggerItem as="section" className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="grid gap-6 bg-[radial-gradient(70%_120%_at_0%_0%,color-mix(in_oklch,var(--primary)_8%,transparent),transparent_70%)] p-6 md:grid-cols-[auto_1fr_auto] md:items-center">
          <ProgressRing value={feedbackGeral.nota / 10} size={112} stroke={9} from="oklch(0.65 0.18 250)" to="oklch(0.5 0.22 285)" label={`Nota ${feedbackGeral.nota.toLocaleString('pt-BR')} de 10`}>
            <span className="text-center leading-none">
              <NumberTicker value={feedbackGeral.nota} decimalPlaces={1} className="block text-[32px] font-semibold tracking-[-0.04em]" />
              <span className="text-[11px] text-muted-foreground">de 10</span>
            </span>
          </ProgressRing>
          <div>
            <p className="eyebrow">Nota preliminar · avaliação automática</p>
            <h2 className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.03em]">Bom caminho, falta validar a saída do modelo</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="outline" className={estilo.passou.badge}><CircleCheck aria-hidden /> {testesOk + usoOk} critérios atendidos</Badge>
              <Badge variant="outline" className={estilo.falhou.badge}><CircleX aria-hidden /> 2 não atendidos</Badge>
              <Badge variant="outline" className={estilo.parcial.badge}><CircleAlert aria-hidden /> 1 parcial</Badge>
            </div>
          </div>
          {estado.entregaFinalizada ? (
            <Badge variant="outline" className="h-8 px-3 text-[13px] text-success"><CircleCheck aria-hidden /> Entrega finalizada</Badge>
          ) : (
            <Button asChild size="lg"><Link to="/estudante/desafio/diario"><NotebookPen /> Registrar diário para finalizar <ArrowRight /></Link></Button>
          )}
        </div>
        <dl className="grid grid-cols-1 divide-y border-t sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            { k: 'Testes automatizados', v: `${testesOk}/${resultadoTestes.length}`, d: 'aprovados', i: FlaskConical },
            { k: 'Uso crítico da IA', v: `${usoOk}/${resultadoUsoCritico.length}`, d: 'atendidos', i: ShieldCheck },
            { k: 'Tokens no conjunto de teste', v: '4.812', d: 'de 6.000 do orçamento', i: Coins },
          ].map((x) => (
            <div key={x.k} className="flex items-center gap-3 px-6 py-3.5">
              <x.i className="size-4 text-muted-foreground" aria-hidden />
              <dt className="text-[13px] text-muted-foreground">{x.k}</dt>
              <dd className="ml-auto text-right"><span className="num text-[15px] font-semibold">{x.v}</span> <span className="text-xs text-muted-foreground">{x.d}</span></dd>
            </div>
          ))}
        </dl>
      </StaggerItem>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <StaggerItem><Lista id="testes-h" titulo="Testes automatizados" descricao="20 chamados do conjunto de avaliação" icone={FlaskConical} itens={resultadoTestes} /></StaggerItem>
        <StaggerItem><Lista id="uso-h" titulo="Critérios de uso crítico da IA" descricao="Especificação, privacidade e revisão humana" icone={ShieldCheck} itens={resultadoUsoCritico} /></StaggerItem>
      </div>

      <StaggerItem as="section">
        <Card aria-labelledby="feedback-h" className="gap-0 py-0">
          <CardContent className="grid gap-6 p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div>
              <h2 id="feedback-h" className="flex items-center gap-2 text-[15px] font-semibold"><MessageSquareQuote className="size-4 text-primary" aria-hidden /> Feedback geral</h2>
              <blockquote className="mt-3 border-l-2 border-primary/40 pl-4 text-[15.5px] leading-relaxed text-foreground/80">{feedbackGeral.resumo}</blockquote>
            </div>
            <div className="rounded-lg border bg-muted/40 p-5">
              <p className="text-sm font-semibold">Próximos passos sugeridos</p>
              <ol className="mt-3 space-y-2.5">
                {feedbackGeral.proximosPassos.map((p, i) => (
                  <li key={p} className="flex gap-3 text-[13.5px] leading-snug text-foreground/80"><span className="grid size-5 shrink-0 place-items-center rounded-full bg-background font-mono text-[11px] font-semibold ring-1 ring-border">{i + 1}</span>{p}</li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>
      </StaggerItem>
      <p className="flex items-center gap-2 text-[13px] text-muted-foreground"><Info className="size-4" aria-hidden /> Correção simulada neste protótipo. Na plataforma, a professora pode revisar e ajustar a nota.</p>
    </Stagger>
  );
}
