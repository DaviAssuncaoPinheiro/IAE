import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Calendar, Check, Lock01 } from '@untitledui/icons';
import { BadgeWithIcon } from '@/components/base/badges/badges';
import { Tooltip, TooltipTrigger } from '@/components/base/tooltip/tooltip';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { desafio } from '@/data/desafio';

const textos: Record<string, { titulo: string; apoio: string }> = {
  especificacao: { titulo: 'Escreva seu plano', apoio: 'Antes de abrir o código, explique o que vai construir e como a IA entra na solução.' },
  ambiente: { titulo: 'Rode e melhore seu código', apoio: 'Execute, leia o resultado e peça uma dica ao tutor se travar.' },
  resultado: { titulo: 'Veja como foi', apoio: 'A correção automática terminou. Veja o que já está bom e o que dá para melhorar.' },
  diario: { titulo: 'Registre suas decisões', apoio: 'Conte o que você fez com cada sugestão da IA. Isso finaliza a entrega.' },
};

export default function DesafioLayout() {
  const { estado } = useDemo();
  const { pathname } = useLocation();
  const passos = [
    { slug: 'especificacao', rotulo: 'Plano', liberado: true, feito: estado.especificacaoEnviada, motivo: '' },
    { slug: 'ambiente', rotulo: 'Código', liberado: estado.especificacaoEnviada, feito: estado.entregaEnviada, motivo: 'Envie o plano para liberar o código.' },
    { slug: 'resultado', rotulo: 'Resultado', liberado: estado.entregaEnviada, feito: estado.entregaEnviada, motivo: 'Aparece depois que você enviar o código.' },
    { slug: 'diario', rotulo: 'Diário', liberado: estado.entregaEnviada, feito: estado.entregaFinalizada, motivo: 'Aparece depois que você enviar o código.' },
  ];
  const idx = passos.findIndex((p) => pathname.endsWith(p.slug));
  const atual = passos[idx];
  if (atual && !atual.liberado) return <Navigate to="/estudante/desafio/especificacao" replace />;
  const t = textos[atual?.slug ?? 'especificacao'];
  const compacto = atual?.slug === 'ambiente';

  const titulo = (
    <div className="min-w-0 max-w-2xl">
      <p className="text-sm font-semibold text-brand-secondary">Desafio · {desafio.titulo}</p>
      <h1 className={cx('mt-2 font-bold text-primary', compacto ? 'text-display-xs' : 'text-display-xs md:text-display-sm')}>Passo {idx + 1} de 4 · {t.titulo}</h1>
      <p className={cx('mt-2 text-tertiary', compacto ? 'text-md' : 'text-lg')}>{t.apoio}</p>
    </div>
  );

  const etapas = (
    <nav aria-label="Etapas do desafio">
      <ol className="flex items-center gap-1.5 rounded-full bg-primary p-1.5 shadow-xs ring-1 ring-secondary">
        {passos.map((p, i) => {
          const ativo = i === idx;
          const conteudo = (
            <>
              <span className={cx('grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold',
                ativo ? 'bg-white text-brand-700' : p.feito ? 'bg-brand-solid text-white' : p.liberado ? 'bg-secondary text-secondary' : 'bg-secondary text-quaternary')}>
                {p.feito && !ativo ? <Check className="size-4" aria-hidden /> : !p.liberado ? <Lock01 className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className="truncate">{p.rotulo}</span>
            </>
          );
          const base = cx('flex w-full items-center justify-center gap-2 rounded-full py-2 font-semibold', compacto ? 'px-2 text-sm' : 'px-3 text-md', ' transition outline-focus-ring focus-visible:outline-2',
            ativo ? 'bg-brand-solid text-white' : p.liberado ? 'text-secondary hover:bg-primary_hover' : 'cursor-not-allowed text-quaternary');
          return (
            <li key={p.slug} className="min-w-0 flex-1">
              {p.liberado ? (
                <Link to={`/estudante/desafio/${p.slug}`} aria-current={ativo ? 'step' : undefined} className={base}>{conteudo}</Link>
              ) : (
                <Tooltip title="Ainda bloqueado" description={p.motivo} placement="bottom">
                  <TooltipTrigger className={base} aria-disabled="true">
                    {conteudo}
                    <span className="sr-only">: bloqueado. {p.motivo}</span>
                  </TooltipTrigger>
                </Tooltip>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );

  return (
    <div className={cx('flex flex-col', compacto ? 'gap-5' : 'gap-6')}>
      {compacto ? (
        <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          {titulo}
          <div className="xl:w-[540px] xl:shrink-0">{etapas}</div>
        </header>
      ) : (
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          {titulo}
          <BadgeWithIcon type="pill-color" color="warning" size="lg" iconLeading={Calendar} className="self-start lg:self-end">Entrega até {desafio.prazoTexto}</BadgeWithIcon>
        </header>
      )}

      {!compacto && etapas}
      <Outlet />
    </div>
  );
}
