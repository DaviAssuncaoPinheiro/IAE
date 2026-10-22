import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Bot, Check, CircleCheck, FlaskConical, GitBranch, Lightbulb, Lock, PartyPopper, ThumbsUp, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ProgressRing } from '@/components/app/progress-ring';
import { Stagger, StaggerItem } from '@/components/app/page';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { sugestoesDiario, type Decisao, type SugestaoIA } from '@/data/desafio';

const MIN = 20;

const decisoes: { id: Decisao; rotulo: string; icone: typeof Check; ativo: string }[] = [
  { id: 'aceitou', rotulo: 'Aceitei', icone: ThumbsUp, ativo: 'data-[state=on]:bg-success-soft data-[state=on]:text-success data-[state=on]:border-success/40' },
  { id: 'adaptou', rotulo: 'Adaptei', icone: GitBranch, ativo: 'data-[state=on]:bg-warning-soft data-[state=on]:text-warning data-[state=on]:border-warning/40' },
  { id: 'descartou', rotulo: 'Descartei', icone: X, ativo: 'data-[state=on]:bg-danger-soft data-[state=on]:text-danger data-[state=on]:border-destructive/40' },
];

const origem: Record<SugestaoIA['origem'], { icone: typeof Bot; classe: string }> = {
  Tutor: { icone: Lightbulb, classe: 'border-tutor/25 bg-tutor-soft text-tutor' },
  Modelo: { icone: Bot, classe: 'bg-secondary text-secondary-foreground' },
  Avaliação: { icone: FlaskConical, classe: 'border-primary/25 bg-brand-soft text-brand-ink' },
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
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-4">
        <div>
          <h2 className="text-[22px] font-semibold tracking-[-0.03em]">O que você fez com cada sugestão da IA?</h2>
          <p className="mt-1 max-w-[68ch] text-[15px] text-muted-foreground">Para cada sugestão do tutor, do modelo ou da avaliação, diga se aceitou, adaptou ou descartou, e por quê. É isso que mostra o uso crítico da IA no seu trabalho.</p>
        </div>
        <Stagger className="space-y-4">
          {sugestoesDiario.map((s, i) => {
            const r = reg[s.id];
            const o = origem[s.origem];
            const len = r?.justificativa.trim().length ?? 0;
            const ok = completo(s.id);
            return (
              <StaggerItem as="article" key={s.id} className={cn('rounded-xl border bg-card p-5 shadow-xs transition-[border-color,box-shadow]', ok && 'border-success/40')}>
                <div aria-labelledby={`sug-${s.id}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">#{i + 1}</span>
                    <Badge variant="outline" className={o.classe}><o.icone aria-hidden /> {s.origem}</Badge>
                    <span className="text-xs text-muted-foreground">{s.quando}</span>
                    {ok && <motion.span initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="ml-auto"><Badge variant="outline" className="border-success/30 bg-success-soft text-success"><Check aria-hidden /> Registrado</Badge></motion.span>}
                  </div>
                  <p id={`sug-${s.id}`} className="mt-3 text-[15px] font-medium leading-snug">{s.texto}</p>
                  <fieldset disabled={finalizada} className="mt-4">
                    <legend className="sr-only">Sua decisão sobre a sugestão {i + 1}</legend>
                    <ToggleGroup type="single" variant="outline" value={r?.decisao ?? ''} onValueChange={(v) => v && set(s.id, { decisao: v as Decisao })} aria-label={`Decisão sobre a sugestão ${i + 1}`} className="w-full sm:w-auto">
                      {decisoes.map((d) => (
                        <ToggleGroupItem key={d.id} value={d.id} disabled={finalizada} className={cn('h-9 gap-1.5 px-4 text-[13.5px] font-medium', d.ativo)}>
                          <d.icone aria-hidden /> {d.rotulo}
                        </ToggleGroupItem>
                      ))}
                    </ToggleGroup>
                    <div className="mt-4 flex items-baseline justify-between">
                      <Label htmlFor={`just-${s.id}`} className="text-[13px] text-muted-foreground">Justificativa</Label>
                      <span id={`cont-${s.id}`} className={cn('font-mono text-[11px]', len >= MIN ? 'text-success' : 'text-muted-foreground')}>{len >= MIN ? 'ok' : `mínimo ${MIN} caracteres · ${len}/${MIN}`}</span>
                    </div>
                    <Textarea
                      id={`just-${s.id}`}
                      rows={2}
                      className="mt-1.5 min-h-0 resize-y bg-background text-[14px]"
                      placeholder="Por que tomou essa decisão? O que mudou no código ou na especificação?"
                      value={r?.justificativa ?? ''}
                      onChange={(e) => set(s.id, { justificativa: e.target.value })}
                      aria-describedby={`cont-${s.id}`}
                    />
                  </fieldset>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>

      <aside className="xl:sticky xl:top-20">
        <Card className="gap-0 py-0">
          <CardContent className="p-5">
            {finalizada ? (
              <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-success-soft text-success"><PartyPopper className="size-6" aria-hidden /></span>
                <h3 className="mt-3 text-lg font-semibold">Entrega finalizada</h3>
                <p className="mt-1 text-sm text-muted-foreground">A professora Márcia recebeu sua entrega com o diário. Você será avisado quando houver revisão.</p>
                <Button asChild variant="outline" className="mt-4 w-full"><Link to="/estudante">Voltar ao início</Link></Button>
              </motion.div>
            ) : (
              <>
                <p className="eyebrow">Para finalizar a entrega</p>
                <div className="mt-3 flex items-center gap-4">
                  <ProgressRing value={feitos / sugestoesDiario.length} size={60} stroke={6} from="var(--success)" label={`${feitos} de ${sugestoesDiario.length} registros completos`}>
                    <span className="num text-sm font-semibold">{feitos}/{sugestoesDiario.length}</span>
                  </ProgressRing>
                  <p className="text-sm text-muted-foreground">registros completos no diário</p>
                </div>
                <ul className="mt-5 space-y-2 border-t pt-4 text-[13.5px]">
                  <li className="flex items-center gap-2"><CircleCheck className="size-4 text-success" aria-hidden /> Especificação enviada</li>
                  <li className="flex items-center gap-2"><CircleCheck className="size-4 text-success" aria-hidden /> Testes automáticos executados</li>
                  <li className={cn('flex items-center gap-2', !pronto && 'text-muted-foreground')}>{pronto ? <CircleCheck className="size-4 text-success" aria-hidden /> : <Lock className="size-4" aria-hidden />} Diário de decisões completo</li>
                </ul>
                <Button onClick={finalizar} disabled={!pronto} className="mt-5 w-full">Finalizar entrega</Button>
                {!pronto && <p className="mt-2 text-center text-xs text-muted-foreground">Classifique e justifique todas as sugestões.</p>}
              </>
            )}
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
