import { ArrowRight, Calendar, CheckCircle, Lock01 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { Accordion, Card, PageHeader } from '@/components/app/ui';
import { CenaBoasVindas } from '@/components/app/illustrations';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { aulas, trilha } from '@/data/aulas';
import { desafio } from '@/data/desafio';

const ETAPAS = ['Plano', 'Montar', 'Resultado', 'Diário'];

function etapaDesafio(e: ReturnType<typeof useDemo>['estado']) {
  if (e.entregaFinalizada) return { texto: 'Entregue. Aguardando a revisão da professora.', to: '#/estudante/desafio/resultado', passo: 4, cta: 'Ver resultado' };
  if (e.entregaEnviada) return { texto: 'Falta só registrar o diário de decisões.', to: '#/estudante/desafio/diario', passo: 3, cta: 'Abrir diário' };
  if (e.especificacaoEnviada) return { texto: 'Plano enviado. A montagem já está liberada.', to: '#/estudante/desafio/ambiente', passo: 1, cta: 'Continuar montagem' };
  return { texto: 'Comece escrevendo o seu plano.', to: '#/estudante/desafio/especificacao', passo: 0, cta: 'Escrever plano' };
}

const semana = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const nomesDia = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
const HOJE = 3; // quinta-feira, 22/10/2026
const estudou = (i: number) => i <= HOJE && i > HOJE - 3;

export default function InicioEstudante() {
  const { estado } = useDemo();
  const concluidos = estado.aulasConcluidas.length;
  const etapa = etapaDesafio(estado);
  const proxima = aulas.find((a) => !estado.aulasConcluidas.includes(a.id));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow="Quinta-feira, 22 de outubro" title="Boa noite, Lucas" description="Uma sessão curta hoje já deixa sua trilha em dia." />

      <Card as="section" aria-labelledby="continuar-h" className="grid overflow-hidden md:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col p-8">
          <p className="text-sm font-semibold text-brand-secondary">{proxima ? (concluidos ? 'Continue de onde parou' : 'Comece por aqui') : 'Aulas concluídas'}</p>
          <h2 id="continuar-h" className="mt-2 text-display-xs font-bold text-primary">{proxima ? `Aula ${proxima.id} · ${proxima.titulo}` : 'Hora do desafio'}</h2>
          <p className="mt-2 text-md text-tertiary">{proxima ? `${trilha.titulo} · cerca de ${proxima.duracaoMin} minutos` : 'Você terminou as 4 aulas. Aplique tudo no desafio de triagem.'}</p>
          <div className="mt-6 max-w-sm">
            <ProgressBar value={concluidos} max={aulas.length} labelPosition="right" valueFormatter={(v) => `${v} de ${aulas.length} aulas`} />
          </div>
          <div className="mt-8">
            {proxima ? (
              <Button href={`#/estudante/aula/${proxima.id}`} size="xl" iconTrailing={ArrowRight}>{concluidos || estado.secoesLidas.some((k) => k.startsWith(`${proxima.id}:`)) ? 'Continuar aula' : 'Começar aula'}</Button>
            ) : (
              <Button href={etapaDesafio(estado).to} size="xl" iconTrailing={ArrowRight}>Ir para o desafio</Button>
            )}
          </div>
        </div>
        <div className="hidden items-end bg-brand-primary px-6 pt-8 md:flex">
          <CenaBoasVindas />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card as="section" aria-labelledby="desafio-h" className="flex flex-col p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-tertiary">Seu desafio</p>
              <h2 id="desafio-h" className="mt-1 text-lg font-bold text-primary">{desafio.titulo}</h2>
            </div>
            <BadgeWithIcon type="pill-color" color="warning" size="md" iconLeading={Calendar}>Entrega em 9 dias</BadgeWithIcon>
          </div>
          <p className="mt-2 text-md text-tertiary">{etapa.texto}</p>
          <ol className="mt-6 grid grid-cols-4 gap-2" aria-label={`Etapas concluídas: ${etapa.passo} de 4`}>
            {ETAPAS.map((e, i) => (
              <li key={e}>
                <span className={cx('block h-2 rounded-full', i < etapa.passo ? 'bg-brand-solid' : 'bg-quaternary')} />
                <span className={cx('mt-2 block text-sm', i < etapa.passo ? 'font-semibold text-primary' : i === etapa.passo ? 'font-semibold text-brand-secondary' : 'text-tertiary')}>{e}</span>
              </li>
            ))}
          </ol>
          <div className="mt-6">
            <Button href={etapa.to} color="secondary" size="lg" iconTrailing={ArrowRight}>{etapa.cta}</Button>
          </div>
        </Card>

        <Card as="section" aria-labelledby="semana-h" className="p-6">
          <p className="text-sm font-semibold text-tertiary">Sua semana</p>
          <h2 id="semana-h" className="mt-1 text-lg font-bold text-primary">3 dias seguidos estudando</h2>
          <ul className="mt-5 flex justify-between gap-1" aria-label={`Dias com estudo: ${nomesDia.filter((_, i) => estudou(i)).join(', ')}`}>
            {semana.map((d, i) => (
              <li key={i} className="flex flex-col items-center gap-2">
                <span className={cx('grid size-9 place-items-center rounded-full text-sm font-semibold', estudou(i) ? 'bg-brand-solid text-white' : 'bg-secondary text-quaternary', i === HOJE && 'ring-4 ring-brand-100')}>
                  {estudou(i) && <CheckCircle className="size-5" aria-hidden />}
                </span>
                <span className={cx('text-xs font-medium', i === HOJE ? 'text-primary' : 'text-tertiary')}>{d}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-md text-tertiary">Foram 52 minutos esta semana, em sessões curtas. Bom ritmo para quem estuda à noite.</p>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <Accordion title="Todas as aulas" meta={`${concluidos} de ${aulas.length} concluídas`}>
          <ul className="divide-y divide-border-secondary">
            {aulas.map((a) => {
              const feita = estado.aulasConcluidas.includes(a.id);
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                  <div>
                    <p className="text-md font-semibold text-primary">Aula {a.id} · {a.titulo}</p>
                    <p className="text-sm text-tertiary">{a.resumo}</p>
                  </div>
                  {feita ? <Badge type="pill-color" color="success" size="md">Concluída</Badge> : <Button href={`#/estudante/aula/${a.id}`} color="link-color" size="sm">Abrir · {a.duracaoMin} min</Button>}
                </li>
              );
            })}
          </ul>
        </Accordion>
        <Accordion title="Outros desafios" meta="1 concluído · 1 em breve">
          <ul className="divide-y divide-border-secondary">
            <li className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div><p className="text-md font-semibold text-primary">Viés em triagem de currículos</p><p className="text-sm text-tertiary">Entregue em 08/10 · nota 8,6</p></div>
              <Badge type="pill-color" color="success" size="md">Concluído</Badge>
            </li>
            <li className="flex flex-wrap items-center justify-between gap-3 py-3.5">
              <div><p className="text-md font-semibold text-primary">Busca semântica no FAQ da biblioteca</p><p className="text-sm text-tertiary">Próximo desafio da trilha, libera em 05/11</p></div>
              <BadgeWithIcon type="pill-color" color="gray" size="md" iconLeading={Lock01}>Em breve</BadgeWithIcon>
            </li>
          </ul>
        </Accordion>
      </div>
    </div>
  );
}
