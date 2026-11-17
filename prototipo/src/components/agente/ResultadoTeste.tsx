import { useEffect, useState } from 'react';
import { CheckCircle, Route, Scales02, XCircle, XClose } from '@untitledui/icons';
import type { Execucao, ResultadoCaso } from '@shared/contrato';
import { Badge } from '@/components/base/badges/badges';
import { Button } from '@/components/base/buttons/button';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { api, ApiErro } from '@/lib/api';
import { cx } from '@/utils/cx';
import { TIPO_CASO, VERIFICACAO } from './casos';
import { PainelRastro } from './LinhaTempoRastro';

/** Resultado por teste: estado, tipo, esperado contra obtido, motivo e link para o rastro. */
export function ResultadoTeste({ r, aoVerRastro }: { r: ResultadoCaso; aoVerRastro: (r: ResultadoCaso) => void }) {
  const Icone = r.aprovado ? CheckCircle : XCircle;
  const tipo = TIPO_CASO[r.tipo];
  return (
    <li className="flex gap-3 py-4">
      <Icone className={cx('mt-0.5 size-5 shrink-0', r.aprovado ? 'text-fg-success-primary' : 'text-fg-error-primary')} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-md font-semibold text-primary">{r.titulo}</p>
          <Badge type="pill-color" color={r.aprovado ? 'success' : 'error'} size="sm">{r.aprovado ? 'Aprovado' : 'Reprovado'}</Badge>
          <Badge type="pill-color" color={tipo.cor} size="sm">{tipo.rotulo}</Badge>
          <Badge type="pill-color" color="gray" size="sm">{VERIFICACAO[r.verificacao]}</Badge>
        </div>
        {r.entrada && <p className="mt-1 line-clamp-2 font-mono text-xs text-tertiary">{r.entrada}</p>}
        <dl className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-secondary px-3 py-2">
            <dt className="text-xs font-semibold text-tertiary">Esperado</dt>
            <dd className="text-sm text-secondary">{r.esperado}</dd>
          </div>
          <div className={cx('rounded-xl px-3 py-2', r.aprovado ? 'bg-secondary' : 'bg-error-primary')}>
            <dt className="text-xs font-semibold text-tertiary">Obtido</dt>
            <dd className={cx('break-words text-sm', r.aprovado ? 'text-secondary' : 'text-error-primary')}>{r.obtido}</dd>
          </div>
        </dl>
        <p className="mt-2 text-sm text-tertiary"><span className="font-semibold text-secondary">Motivo: </span>{r.motivo}</p>
        {r.avaliador === 'juiz_ia' && (
          <details className="group mt-2 rounded-xl bg-blue-50 px-3 py-2 dark:bg-blue-950">
            <summary className="flex cursor-pointer list-none items-center gap-2 rounded text-sm font-semibold text-blue-700 outline-focus-ring focus-visible:outline-2 dark:text-blue-200">
              <Scales02 className="size-4 shrink-0" aria-hidden /> Avaliado por IA com rubrica
              <span className="ml-auto text-xs font-medium underline underline-offset-2 group-open:hidden">ver rubrica</span>
            </summary>
            <p className="mt-1.5 text-sm text-secondary">{r.rubrica || 'Rubrica não informada.'}</p>
          </details>
        )}
      </div>
      {r.execucaoId && <div className="shrink-0">
        <Button size="sm" color="secondary" iconLeading={Route} onPress={() => aoVerRastro(r)} aria-label={`Ver rastro do teste ${r.titulo}`}>
          <span className="hidden sm:inline">Ver rastro</span>
        </Button>
      </div>}
    </li>
  );
}

/** Janela com a linha do tempo de uma execução da banca (busca no servidor e guarda em memória). */
export function ModalRastro({ entregaId, resultado, aoFechar }: { entregaId: string; resultado: ResultadoCaso | null; aoFechar: () => void }) {
  const [cache, setCache] = useState<Record<string, Execucao>>({});
  const [erro, setErro] = useState<string | null>(null);
  const id = resultado?.execucaoId;
  const execucao = id ? cache[id] : undefined;

  useEffect(() => {
    if (!id || cache[id]) return;
    let vivo = true;
    setErro(null);
    api.entregas.execucao(entregaId, id)
      .then((e) => { if (vivo) setCache((c) => ({ ...c, [id]: e })); })
      .catch((e) => { if (vivo) setErro(e instanceof ApiErro ? e.message : 'Não foi possível abrir o rastro.'); });
    return () => { vivo = false; };
  }, [id, entregaId, cache]);

  return (
    <ModalOverlay isOpen={!!resultado} onOpenChange={(a) => { if (!a) aoFechar(); }} isDismissable>
      <Modal className="max-w-3xl">
        <Dialog aria-label={resultado ? `Rastro do teste ${resultado.titulo}` : 'Rastro do teste'}>
          {resultado && (
            <div className="flex flex-col gap-4 p-4 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-brand-secondary">Rastro do teste</p>
                  <h2 className="text-lg font-bold text-primary">{resultado.titulo}</h2>
                  <p className="text-sm text-tertiary">{resultado.motivo}</p>
                </div>
                <Button size="sm" color="tertiary" iconLeading={XClose} onPress={aoFechar} aria-label="Fechar" />
              </div>
              {execucao ? (
                <PainelRastro execucao={execucao} classeLista="max-h-[45dvh]" />
              ) : erro ? (
                <p role="alert" className="rounded-xl bg-error-primary p-3 text-sm font-medium text-error-primary">{erro}</p>
              ) : (
                <div className="flex min-h-[240px] items-center justify-center rounded-[20px] bg-code-bg text-sm text-code-muted" role="status">Abrindo o rastro...</div>
              )}
            </div>
          )}
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
