import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, Check, Lock01, MessageChatCircle, XClose } from '@untitledui/icons';
import type { EtapaDesafio } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { ButtonUtility } from '@/components/base/buttons/button-utility';
import { BadgeWithIcon } from '@/components/base/badges/badges';
import { Tooltip, TooltipTrigger } from '@/components/base/tooltip/tooltip';
import { SlideoutMenu } from '@/components/application/slideout-menus/slideout-menu';
import { Card } from '@/components/app/ui';
import { CenaVazia } from '@/components/app/illustrations';
import TutorPainel from '@/components/desafio/TutorPainel';
import { dataCurta, prazoRelativo, progressoPorStatus } from '@/components/desafio/textos';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { api, ApiErro } from '@/lib/api';
import { ETAPAS, entregaTravada, prazoEncerrado, EntregaProvider, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

/** Etapas em que o tutor socrático está disponível. */
const COM_TUTOR: EtapaDesafio[] = ['especificacao', 'montagem', 'execucao', 'banca'];

const MOTIVO_BLOQUEIO: Record<EtapaDesafio, string> = {
  problema: '',
  especificacao: 'Leia o problema primeiro.',
  montagem: 'Envie a especificação para liberar a montagem.',
  execucao: 'Monte um agente sem erros para liberar a execução.',
  banca: 'Monte um agente sem erros para liberar a banca.',
  diario: 'Passe pela banca para liberar o diário.',
};

function Carregando() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Abrindo o desafio">
      <div className="h-24 w-2/3 animate-pulse rounded-2xl bg-primary" />
      <div className="h-12 animate-pulse rounded-full bg-primary" />
      <div className="h-96 animate-pulse rounded-[20px] bg-primary" />
    </div>
  );
}

function Falha({ mensagem }: { mensagem: string }) {
  return (
    <Card className="flex flex-col items-center p-10 text-center">
      <CenaVazia className="w-40" />
      <h1 className="mt-4 text-lg font-bold text-primary">Não deu para abrir o desafio</h1>
      <p className="mt-1 text-md text-tertiary">{mensagem}</p>
      <Button className="mt-5" color="secondary" size="lg" href="#/estudante">Voltar ao início</Button>
    </Card>
  );
}

/** Abriu a URL de uma etapa bloqueada: avisa e volta para o problema. */
function Bloqueada({ para, motivo }: { para: string; motivo: string }) {
  const { aviso } = useSessao();
  useEffect(() => { aviso(`Essa etapa ainda está bloqueada. ${motivo}`); }, [aviso, motivo]);
  return <Navigate to={para} replace />;
}

function IndicadorEtapas({ base, atual }: { base: string; atual: number }) {
  const { entrega } = useEntrega();
  const { feitas } = progressoPorStatus(entrega.status);
  return (
    <nav aria-label="Etapas do desafio">
      <ol className="flex items-center gap-1 rounded-full bg-primary p-1.5 shadow-xs ring-1 ring-secondary">
        {ETAPAS.map((p, i) => {
          const ativo = i === atual;
          const liberada = entrega.liberadas[p.slug];
          const feita = i < feitas;
          const conteudo = (
            <>
              <span className={cx('grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold',
                ativo ? 'bg-white text-brand-700' : feita ? 'bg-brand-solid text-white' : liberada ? 'bg-secondary text-secondary' : 'bg-secondary text-quaternary')}>
                {feita && !ativo ? <Check className="size-4" aria-hidden /> : !liberada ? <Lock01 className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className="sr-only truncate md:not-sr-only">{p.rotulo}</span>
              {feita && !ativo && <span className="sr-only">(concluída)</span>}
            </>
          );
          const cls = cx('flex w-full items-center justify-center gap-2 rounded-full px-2 py-2 text-sm font-semibold transition outline-focus-ring focus-visible:outline-2 xl:px-3',
            ativo ? 'bg-brand-solid text-white' : liberada ? 'text-secondary hover:bg-primary_hover' : 'cursor-not-allowed text-quaternary');
          return (
            <li key={p.slug} className="min-w-0 flex-1">
              {liberada ? (
                <Link to={`${base}/${p.slug}`} aria-current={ativo ? 'step' : undefined} className={cls}>{conteudo}</Link>
              ) : (
                <Tooltip title="Ainda bloqueada" description={MOTIVO_BLOQUEIO[p.slug]} placement="bottom">
                  <TooltipTrigger className={cls} aria-disabled="true">
                    {conteudo}
                    <span className="sr-only">: bloqueada. {MOTIVO_BLOQUEIO[p.slug]}</span>
                  </TooltipTrigger>
                </Tooltip>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Moldura({ atribuicaoId }: { atribuicaoId: string }) {
  const { entrega } = useEntrega();
  const { pathname } = useLocation();
  const largo = useBreakpoint('xl');
  const [tutorAberto, setTutorAberto] = useState(false);

  const base = `/estudante/desafio/${atribuicaoId}`;
  const slug = pathname.slice(base.length + 1).split('/')[0] as EtapaDesafio;
  const idx = ETAPAS.findIndex((e) => e.slug === slug);

  useEffect(() => { setTutorAberto(false); }, [slug]);

  if (idx < 0) return <Outlet />; // rota índice: redireciona para o problema
  if (!entrega.liberadas[slug]) return <Bloqueada para={`${base}/problema`} motivo={MOTIVO_BLOQUEIO[slug]} />;

  const etapa = ETAPAS[idx];
  // Depois da entrega ou do prazo o tutor sai de cena: o servidor recusaria as perguntas.
  const temTutor = COM_TUTOR.includes(slug) && !entregaTravada(entrega);
  const tutorAoLado = temTutor && slug === 'especificacao' && largo;
  const prazo = prazoRelativo(entrega.atribuicao.prazo);
  const finalizada = Boolean(entrega.finalizadaEm);
  const encerrada = !finalizada && prazoEncerrado(entrega);
  const travada = (finalizada && slug !== 'diario') || encerrada;
  // Execução fica fora: o rastro continua clicável para consulta e a própria tela desliga o botão Rodar.
  const soLeitura = travada && (slug === 'especificacao' || slug === 'montagem' || slug === 'diario');

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-3xl">
          <p className="text-sm font-semibold text-brand-secondary">Desafio · {entrega.desafio.titulo}</p>
          <h1 className="mt-2 text-display-xs font-bold tracking-[-0.01em] text-primary md:text-display-sm">Passo {idx + 1} de 6 · {etapa.titulo}</h1>
          <p className="mt-2 text-lg text-tertiary">{etapa.apoio}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {entrega.finalizadaEm ? (
            <BadgeWithIcon type="pill-color" color="success" size="lg" iconLeading={Check}>Entregue</BadgeWithIcon>
          ) : (
            <Tooltip title="Prazo" description={dataCurta(entrega.atribuicao.prazo)} placement="bottom">
              <TooltipTrigger className="rounded-full outline-focus-ring focus-visible:outline-2">
                <BadgeWithIcon type="pill-color" color={prazo.cor === 'gray' ? 'warning' : prazo.cor} size="lg" iconLeading={Calendar}>{prazo.texto}</BadgeWithIcon>
              </TooltipTrigger>
            </Tooltip>
          )}
          {temTutor && !tutorAoLado && (
            <Button color="secondary" size="md" iconLeading={MessageChatCircle} onPress={() => setTutorAberto(true)} aria-haspopup="dialog">Tutor</Button>
          )}
        </div>
      </header>

      <IndicadorEtapas base={base} atual={idx} />

      {travada && (
        <p className={cx('flex items-center gap-2 rounded-2xl px-4 py-3 text-sm ring-1', encerrada ? 'bg-warning-primary text-warning-primary ring-yellow-200 dark:ring-yellow-900' : 'bg-success-primary text-success-primary ring-green-200 dark:ring-green-900')} role="status">
          <Check className="size-4 shrink-0" aria-hidden />
          {encerrada ? 'O prazo terminou. As etapas ficam abertas só para consulta.' : 'Entrega finalizada. As etapas ficam abertas só para consulta.'}
        </p>
      )}

      <div className={cx(tutorAoLado && 'grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]')}>
        <motion.div key={slug} className="min-w-0" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}>
          <fieldset disabled={soLeitura} className="m-0 min-w-0 border-0 p-0">
            <Outlet />
          </fieldset>
        </motion.div>
        {tutorAoLado && (
          <aside className="sticky top-8 h-[calc(100dvh-4rem)] max-h-[760px] min-h-[480px]">
            <TutorPainel etapa={slug} className="h-full rounded-[20px] shadow-xs ring-1 ring-secondary" />
          </aside>
        )}
      </div>

      {temTutor && !tutorAoLado && (
        <SlideoutMenu isOpen={tutorAberto} onOpenChange={setTutorAberto} isDismissable className="z-50" dialogClassName="gap-0" aria-label="Tutor">
          {({ close }) => (
            <div className="relative flex h-full w-full flex-col">
              <ButtonUtility size="sm" color="tertiary" icon={XClose} aria-label="Fechar o tutor" tooltip="Fechar" className="absolute right-3 top-3 z-10" onPress={close} />
              <TutorPainel etapa={slug} className="h-full" />
            </div>
          )}
        </SlideoutMenu>
      )}
    </div>
  );
}

export default function DesafioLayout() {
  const { atribuicaoId = '' } = useParams();
  return (
    <EntregaProvider atribuicaoId={atribuicaoId} carregando={<Carregando />} erro={(msg) => <Falha mensagem={msg} />}>
      <Moldura atribuicaoId={atribuicaoId} />
    </EntregaProvider>
  );
}

/** Rota /estudante/desafio/atual: abre a primeira atribuição do estudante. */
export function DesafioAtual() {
  const navegar = useNavigate();
  const [estado, setEstado] = useState<'carregando' | 'vazio' | string>('carregando');
  useEffect(() => {
    let vivo = true;
    api.estudante.inicio()
      .then((i) => {
        if (!vivo) return;
        const a = i.atribuicoes[0];
        if (a) navegar(`/estudante/desafio/${a.id}/problema`, { replace: true });
        else setEstado('vazio');
      })
      .catch((e) => { if (vivo) setEstado(e instanceof ApiErro ? e.message : 'Não foi possível abrir o desafio.'); });
    return () => { vivo = false; };
  }, [navegar]);

  if (estado === 'carregando') return <Carregando />;
  return (
    <Card className="flex flex-col items-center p-10 text-center">
      <CenaVazia className="w-40" />
      <h1 className="mt-4 text-lg font-bold text-primary">{estado === 'vazio' ? 'Nenhum desafio atribuído ainda' : 'Não deu para abrir o desafio'}</h1>
      <p className="mt-1 text-md text-tertiary">{estado === 'vazio' ? 'Quando o professor atribuir um desafio à sua turma, ele aparece aqui.' : estado}</p>
      <Button className="mt-5" color="secondary" size="lg" href="#/estudante">Voltar ao início</Button>
    </Card>
  );
}
