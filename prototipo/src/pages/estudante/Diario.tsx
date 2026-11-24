import { Check, CheckCircle, Lock01, ThumbsUp, GitBranch01, XClose } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { TextArea } from '@/components/base/textarea/textarea';
import { ProgressBarCircle } from '@/components/base/progress-indicators/progress-circles';
import { Card } from '@/components/app/ui';
import { CenaSucesso } from '@/components/app/illustrations';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import type { Decisao } from '@/data/desafio';
import { sugestoesDoDiario } from '@/lib/diario';

const MIN = 20;
const decisoes: { id: Decisao; rotulo: string; icone: typeof Check }[] = [
  { id: 'aceitou', rotulo: 'Aceitei', icone: ThumbsUp },
  { id: 'adaptou', rotulo: 'Adaptei', icone: GitBranch01 },
  { id: 'descartou', rotulo: 'Descartei', icone: XClose },
];
const origemCor = { Tutor: 'success', Modelo: 'gray', Avaliação: 'brand' } as const;

export default function Diario() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const reg = estado.diario;
  const sugestoesDiario = sugestoesDoDiario(estado);
  const completo = (id: string) => !!reg[id]?.decisao && (reg[id]?.justificativa.trim().length ?? 0) >= MIN;
  const feitos = sugestoesDiario.filter((s) => completo(s.id)).length;
  const pronto = feitos === sugestoesDiario.length;
  const finalizada = estado.entregaFinalizada;
  const set = (id: string, p: Partial<{ decisao: Decisao; justificativa: string }>) =>
    atualizar((e) => ({ diario: { ...e.diario, [id]: { ...(e.diario[id] ?? { justificativa: '' }), ...p } } }));
  const finalizar = () => { atualizar({ entregaFinalizada: true }); mostrarToast('Entrega finalizada e enviada para a professora.'); };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        {sugestoesDiario.map((s, i) => {
          const r = reg[s.id];
          const len = r?.justificativa.trim().length ?? 0;
          const ok = completo(s.id);
          return (
            <Card as="article" key={s.id} className={cx('p-6', ok && 'ring-fg-success-secondary/40')} aria-labelledby={`sug-${s.id}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-tertiary">Sugestão {i + 1} de {sugestoesDiario.length} · {s.quando}</span>
                <Badge type="pill-color" color={origemCor[s.origem]} size="sm">{s.origem === 'Modelo' ? 'Do modelo' : s.origem === 'Tutor' ? 'Do tutor' : 'Da correção'}</Badge>
                {ok && <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-success-primary"><CheckCircle className="size-4" aria-hidden /> Registrado</span>}
              </div>
              <p id={`sug-${s.id}`} className="mt-3 text-lg font-semibold text-primary">{s.texto}</p>
              <fieldset disabled={finalizada} className="mt-5 flex flex-col gap-4">
                <legend className="sr-only">O que você fez com a sugestão {i + 1}</legend>
                <ButtonGroup size="md" aria-label={`O que você fez com a sugestão ${i + 1}`} selectedKeys={r?.decisao ? [r.decisao] : []} onSelectionChange={(k) => { const v = [...k][0]; if (v) set(s.id, { decisao: v as Decisao }); }} isDisabled={finalizada}>
                  {decisoes.map((d) => <ButtonGroupItem key={d.id} id={d.id} iconLeading={d.icone} className="selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">{d.rotulo}</ButtonGroupItem>)}
                </ButtonGroup>
                <TextArea id={`just-${s.id}`} label="Por quê?" rows={2} placeholder="O que mudou nos blocos ou no plano por causa disso?" value={r?.justificativa ?? ''} onChange={(v) => set(s.id, { justificativa: v })} isDisabled={finalizada}
                  hint={len >= MIN ? 'Pronto.' : `Escreva pelo menos ${MIN} caracteres (${len}/${MIN}).`} />
              </fieldset>
            </Card>
          );
        })}
      </div>

      <aside className="flex flex-col gap-4 xl:sticky xl:top-8">
        {finalizada ? (
          <Card className="flex flex-col items-center p-6 text-center">
            <CenaSucesso className="w-44" />
            <h2 className="mt-2 text-lg font-bold text-primary">Entrega finalizada</h2>
            <p className="mt-1 text-md text-tertiary">Pronto, Lucas! A professora Márcia recebeu sua entrega com o diário. Você será avisado quando ela revisar.</p>
            <Button href="#/estudante" color="secondary" size="lg" className="mt-5 w-full">Voltar ao início</Button>
          </Card>
        ) : (
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <ProgressBarCircle value={feitos} max={sugestoesDiario.length} size="xxs" valueFormatter={(v) => `${v}/${sugestoesDiario.length}`} />
              <div>
                <p className="text-md font-bold text-primary">Seu diário</p>
                <p className="text-sm text-tertiary">{feitos} de {sugestoesDiario.length} sugestões registradas</p>
              </div>
            </div>
            <ul className="mt-5 flex flex-col gap-2.5 border-t border-secondary pt-5 text-md">
              <li className="flex items-center gap-2 text-secondary"><CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> Plano enviado</li>
              <li className="flex items-center gap-2 text-secondary"><CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> Assistente testado e corrigido</li>
              <li className={cx('flex items-center gap-2', pronto ? 'text-secondary' : 'text-tertiary')}>{pronto ? <CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> : <Lock01 className="size-5 text-fg-quaternary" aria-hidden />} Diário completo</li>
            </ul>
            <Button size="lg" className="mt-6 w-full" isDisabled={!pronto} onPress={finalizar}>Finalizar entrega</Button>
            {!pronto && <p className="mt-2 text-center text-sm text-tertiary">Responda as {sugestoesDiario.length} sugestões para liberar.</p>}
          </Card>
        )}
        <Card className="p-6">
          <p className="text-md font-bold text-primary">Uma boa justificativa</p>
          <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 text-md text-secondary marker:text-fg-brand-secondary">
            <li>Diz o que mudou nos blocos ou no plano.</li>
            <li>Explica o motivo com um chamado de exemplo.</li>
            <li>Admite quando a IA ajudou, e quando atrapalhou.</li>
          </ul>
        </Card>
      </aside>
    </div>
  );
}
