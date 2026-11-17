import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, GitBranch01, Lock01, Send01, ThumbsUp, XClose } from '@untitledui/icons';
import type { Decisao, RegistroDiario } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { TextArea } from '@/components/base/textarea/textarea';
import { ProgressBarCircle } from '@/components/base/progress-indicators/progress-circles';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Card } from '@/components/app/ui';
import { CenaSucesso, CenaVazia } from '@/components/app/illustrations';
import { nota } from '@/components/desafio/textos';
import { api, ApiErro } from '@/lib/api';
import { useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

const MIN = 20;
const decisoes: { id: Decisao; rotulo: string; icone: typeof ThumbsUp }[] = [
  { id: 'aceitou', rotulo: 'Aceitei', icone: ThumbsUp },
  { id: 'adaptou', rotulo: 'Adaptei', icone: GitBranch01 },
  { id: 'descartou', rotulo: 'Descartei', icone: XClose },
];

const corOrigem = (o: string) => (/^tutor/i.test(o) ? 'success' : /^banca/i.test(o) ? 'brand' : 'gray') as 'success' | 'brand' | 'gray';
const completo = (r: RegistroDiario) => !!r.decisao && r.justificativa.trim().length >= MIN;

export default function Diario() {
  const { entrega, setEntrega, salvarDepois, salvarAgora, recarregar } = useEntrega();
  const { usuario, aviso } = useSessao();
  const [registros, setRegistros] = useState<RegistroDiario[]>(entrega.diario);
  const ref = useRef(registros);
  const [finalizando, setFinalizando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => { ref.current = registros; }, [registros]);

  // Busca o diário mais recente ao abrir (dicas novas do tutor viram sugestões).
  useEffect(() => { void recarregar(); }, [recarregar]);
  useEffect(() => {
    setRegistros((atuais) => {
      const porId = new Map(atuais.map((r) => [r.id, r]));
      const juntos = entrega.diario.map((r) => {
        const local = porId.get(r.id);
        return local && (local.decisao || local.justificativa) ? { ...r, decisao: local.decisao, justificativa: local.justificativa } : r;
      });
      ref.current = juntos;
      return juntos;
    });
  }, [entrega.diario]);

  const finalizada = !!entrega.finalizadaEm;
  const feitos = registros.filter(completo).length;
  const total = registros.length;
  const pronto = feitos === total;

  const mudar = (id: string, p: Partial<RegistroDiario>) => {
    const novos = ref.current.map((r) => (r.id === id ? { ...r, ...p } : r));
    ref.current = novos;
    setRegistros(novos);
    setErro(null);
    salvarDepois('diario', () => api.entregas.salvarDiario(entrega.id, novos));
  };

  const finalizar = async () => {
    setConfirmar(false);
    setFinalizando(true);
    setErro(null);
    try {
      await salvarAgora();
      await api.entregas.salvarDiario(entrega.id, ref.current);
      setEntrega(await api.entregas.finalizar(entrega.id));
      aviso('Entrega finalizada e enviada para o professor.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setErro(e instanceof ApiErro ? e.message : 'Não foi possível finalizar. Tente de novo.');
    } finally {
      setFinalizando(false);
    }
  };

  const banca = entrega.ultimaBanca;
  const primeiroNome = usuario?.nome.split(' ')[0] ?? '';

  if (finalizada) {
    return (
      <Card className="flex flex-col items-center px-6 py-10 text-center">
        <CenaSucesso className="w-48" />
        <h2 className="mt-3 text-display-xs font-bold text-primary">Entrega finalizada</h2>
        <p className="mt-2 max-w-lg text-md text-tertiary">
          Pronto{primeiroNome ? `, ${primeiroNome}` : ''}! O professor recebeu sua especificação, seu agente, o resultado da banca e o seu diário.
        </p>
        {banca && (
          <div className="mt-6 flex flex-col items-center gap-3">
            <p className="text-sm font-semibold text-tertiary">Nota final da banca</p>
            <p className="font-display text-display-lg font-bold text-primary">{nota(banca.notaFinal)}</p>
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Notas por dimensão">
              {banca.notas.map((n) => (
                <li key={n.dimensao}><Badge type="pill-color" color="gray" size="md">{{ funciona: 'Funciona', seguro: 'Seguro', etico: 'Ético', custo: 'Custo' }[n.dimensao]} {nota(n.nota)}</Badge></li>
              ))}
            </ul>
          </div>
        )}
        <Button href="#/estudante" color="secondary" size="lg" className="mt-8">Voltar ao início</Button>
      </Card>
    );
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex min-w-0 flex-col gap-4">
        {total === 0 && (
          <Card className="flex flex-col items-center p-8 text-center">
            <CenaVazia className="w-36" />
            <p className="mt-3 text-md font-semibold text-primary">Nada para registrar</p>
            <p className="mt-1 text-sm text-tertiary">Você não pediu dicas ao tutor e a banca não apontou falhas. Pode finalizar a entrega.</p>
          </Card>
        )}
        {registros.map((r, i) => {
          const len = r.justificativa.trim().length;
          const ok = completo(r);
          return (
            <Card as="article" key={r.id} className={cx('p-6', ok && 'ring-fg-success-secondary/40')} aria-labelledby={`sug-${r.id}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-tertiary">Sugestão {i + 1} de {total}</span>
                <Badge type="pill-color" color={corOrigem(r.origem)} size="sm">{r.origem}</Badge>
                {ok && <span className="ml-auto inline-flex items-center gap-1 text-sm font-semibold text-success-primary"><CheckCircle className="size-4" aria-hidden /> Registrado</span>}
              </div>
              <p id={`sug-${r.id}`} className="mt-3 text-lg font-semibold text-primary">{r.sugestaoIa}</p>
              <div className="mt-5 flex flex-col gap-4">
                <div className="overflow-x-auto">
                  <ButtonGroup
                    size="md"
                    aria-label={`O que você fez com a sugestão ${i + 1}`}
                    selectionMode="single"
                    selectedKeys={r.decisao ? [r.decisao] : []}
                    onSelectionChange={(k) => { const v = [...k][0]; if (v) mudar(r.id, { decisao: v as Decisao }); }}
                  >
                    {decisoes.map((d) => <ButtonGroupItem key={d.id} id={d.id} iconLeading={d.icone} className="selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">{d.rotulo}</ButtonGroupItem>)}
                  </ButtonGroup>
                </div>
                <TextArea
                  label="Por quê?"
                  rows={2}
                  placeholder="O que mudou na especificação ou no agente por causa disso?"
                  value={r.justificativa}
                  onChange={(v) => mudar(r.id, { justificativa: v })}
                  hint={len >= MIN ? 'Pronto.' : `Escreva pelo menos ${MIN} caracteres (${len}/${MIN}).`}
                />
              </div>
            </Card>
          );
        })}
      </div>

      <aside className="xl:sticky xl:top-8">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <ProgressBarCircle value={feitos} max={Math.max(1, total)} size="xxs" valueFormatter={() => `${feitos}/${total}`} />
            <div>
              <p className="text-md font-bold text-primary">Seu diário</p>
              <p className="text-sm text-tertiary" aria-live="polite">{feitos} de {total} sugestões registradas</p>
            </div>
          </div>
          <ul className="mt-5 flex flex-col gap-2.5 border-t border-secondary pt-5 text-md">
            <li className="flex items-center gap-2 text-secondary"><CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> Especificação enviada</li>
            <li className="flex items-center gap-2 text-secondary">
              <CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> Banca concluída{banca ? ` · nota ${nota(banca.notaFinal)}` : ''}
            </li>
            <li className={cx('flex items-center gap-2', pronto ? 'text-secondary' : 'text-tertiary')}>
              {pronto ? <CheckCircle className="size-5 text-fg-success-primary" aria-hidden /> : <Lock01 className="size-5 text-fg-quaternary" aria-hidden />} Diário completo
            </li>
          </ul>
          {erro && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-error-primary px-3 py-2 text-sm font-medium text-error-primary">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> <span>{erro}</span>
            </p>
          )}
          <Button size="lg" className="mt-6 w-full" isDisabled={!pronto} onPress={() => setConfirmar(true)} isLoading={finalizando} showTextWhileLoading>Finalizar entrega</Button>
          {!pronto && <p className="mt-2 text-center text-sm text-tertiary">Registre as {total} sugestões para liberar.</p>}
        </Card>
      </aside>

      <ModalOverlay isOpen={confirmar} onOpenChange={setConfirmar} isDismissable>
        <Modal className="max-w-[440px]">
          <Dialog aria-label="Finalizar entrega">
            <div className="p-6">
              <FeaturedIcon icon={Send01} color="brand" theme="light" size="lg" />
              <h2 className="mt-4 text-lg font-bold text-primary">Finalizar a entrega?</h2>
              <p className="mt-2 text-md text-tertiary">
                O professor recebe sua especificação, seu agente, a última banca e o diário. Depois disso não dá para desfazer: as etapas ficam só para consulta e nada mais pode ser alterado.
              </p>
            </div>
            <div className="flex flex-col-reverse gap-3 p-6 pt-0 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={() => setConfirmar(false)}>Continuar editando</Button>
              <Button size="lg" onPress={() => void finalizar()}>Finalizar entrega</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
