import { ArrowRight, Calendar, Check, Clock } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { Card, PageHeader } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { aulas, minutosTotais, trilha } from '@/data/aulas';
import { desafio } from '@/data/desafio';

export default function Aulas() {
  const { estado } = useDemo();
  const feitas = estado.aulasConcluidas.length;
  const proxima = aulas.find((a) => !estado.aulasConcluidas.includes(a.id));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Sua trilha"
        title={trilha.titulo}
        description={`${aulas.length} aulas curtas (${minutosTotais} min) e um desafio prático, sem programar.`}
        actions={<div className="w-64"><ProgressBar value={feitas} max={aulas.length} labelPosition="right" valueFormatter={(v) => `${v} de ${aulas.length} aulas`} /></div>}
      />

      <ol className="grid gap-6 md:grid-cols-2">
        {aulas.map((a) => {
          const concluida = estado.aulasConcluidas.includes(a.id);
          const lidas = estado.secoesLidas.filter((s) => s.startsWith(`${a.id}:`)).length;
          const total = a.secoes.length + 1;
          const andamento = !concluida && lidas > 0;
          const destaque = proxima?.id === a.id;
          return (
            <li key={a.id} className="flex">
              <Card className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-3">
                  <span className={cx('grid size-10 place-items-center rounded-full text-md font-bold', concluida ? 'bg-brand-solid text-white' : 'bg-brand-secondary text-brand-secondary')}>
                    {concluida ? <Check className="size-5" aria-label="Concluída" /> : a.id}
                  </span>
                  {concluida ? (
                    <Badge type="pill-color" color="success" size="md">Concluída</Badge>
                  ) : destaque && !andamento ? (
                    <Badge type="pill-color" color="brand" size="md">Próxima · {a.duracaoMin} min</Badge>
                  ) : andamento ? (
                    <Badge type="pill-color" color="warning" size="md">Em andamento</Badge>
                  ) : (
                    <BadgeWithIcon type="pill-color" color="gray" size="md" iconLeading={Clock}>{a.duracaoMin} min</BadgeWithIcon>
                  )}
                </div>
                <h2 className="mt-4 text-lg font-bold text-primary">{a.titulo}</h2>
                <p className="mt-1 flex-1 text-md text-tertiary">{a.resumo}</p>
                <div className="mt-5">
                  <ProgressBar value={concluida ? total : Math.min(lidas, total)} max={total} labelPosition="right" valueFormatter={(v) => `${v}/${total}`} />
                </div>
                <div className="mt-5">
                  <Button href={`#/estudante/aula/${a.id}`} color={destaque ? 'primary' : 'secondary'} size="lg" iconTrailing={ArrowRight}>
                    {concluida ? 'Rever aula' : andamento ? 'Continuar' : 'Começar'}
                  </Button>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <Card className="flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center">
        <div className="flex-1">
          <p className="text-sm font-semibold text-brand-secondary">Desafio da trilha</p>
          <p className="mt-1 text-lg font-bold text-primary">{desafio.titulo}</p>
          <p className="text-md text-tertiary">Monte um assistente de IA sem escrever código, teste com 8 chamados e registre suas decisões.</p>
        </div>
        <BadgeWithIcon type="pill-color" color="warning" size="lg" iconLeading={Calendar}>Entrega até {desafio.prazoTexto}</BadgeWithIcon>
        <Button href="#/estudante/desafio/especificacao" size="lg" color="secondary" iconTrailing={ArrowRight}>Abrir desafio</Button>
      </Card>
    </div>
  );
}
