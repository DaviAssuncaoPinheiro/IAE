import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { CalendarClock, Check, ChevronRight, Lock } from 'lucide-react';
import { useDemo } from '../../lib/store';
import { desafio } from '../../data/desafio';

export default function DesafioLayout() {
  const { estado } = useDemo();
  const { pathname } = useLocation();
  const passos = [
    { slug: 'especificacao', rotulo: 'Especificação', liberado: true, feito: estado.especificacaoEnviada, motivo: '' },
    { slug: 'ambiente', rotulo: 'Implementação', liberado: estado.especificacaoEnviada, feito: estado.entregaEnviada, motivo: 'Envie a especificação para liberar' },
    { slug: 'resultado', rotulo: 'Resultado', liberado: estado.entregaEnviada, feito: estado.entregaEnviada, motivo: 'Disponível após enviar a entrega' },
    { slug: 'diario', rotulo: 'Diário de decisões', liberado: estado.entregaEnviada, feito: estado.entregaFinalizada, motivo: 'Disponível após enviar a entrega' },
  ];
  const atual = passos.find((p) => pathname.endsWith(p.slug));
  if (atual && !atual.liberado) return <Navigate to="/estudante/desafio/especificacao" replace />;

  return (
    <div>
      <nav aria-label="Caminho" className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-3">
        <Link to="/estudante" className="hover:text-ink">Início</Link><ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span>Desafios</span><ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span className="text-ink-2">{desafio.titulo}</span>
      </nav>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-tight sm:text-[32px]">{desafio.titulo}</h1>
          <p className="mt-1 text-sm text-ink-2">{desafio.trilha} · Bloom: {desafio.nivelBloom} · {desafio.duracaoEstimada}</p>
        </div>
        <span className="chip bg-marker-soft py-1 text-[13px] text-marker-ink"><CalendarClock className="h-4 w-4" aria-hidden /> Prazo {desafio.prazoTexto}</span>
      </div>

      <nav aria-label="Etapas do desafio" className="mt-6 border-b border-line">
        <ol className="-mb-px flex gap-1 overflow-x-auto scroll-thin">
          {passos.map((p, i) => {
            const ativo = atual?.slug === p.slug;
            const conteudo = (
              <>
                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${p.feito ? 'bg-brand text-white' : ativo ? 'bg-ink text-white' : p.liberado ? 'border border-line-strong text-ink-2' : 'bg-sunken text-ink-3'}`}>
                  {p.feito ? <Check className="h-3.5 w-3.5" aria-hidden /> : !p.liberado ? <Lock className="h-3 w-3" aria-hidden /> : i + 1}
                </span>
                {p.rotulo}
              </>
            );
            const base = 'flex items-center gap-2.5 whitespace-nowrap border-b-2 px-4 py-3 text-[14.5px] font-semibold transition-colors';
            return (
              <li key={p.slug}>
                {p.liberado ? (
                  <Link to={`/estudante/desafio/${p.slug}`} aria-current={ativo ? 'step' : undefined} className={`${base} ${ativo ? 'border-ink text-ink' : 'border-transparent text-ink-2 hover:border-line-strong hover:text-ink'}`}>{conteudo}</Link>
                ) : (
                  <span className={`${base} group relative cursor-not-allowed border-transparent text-ink-3`} aria-disabled="true" tabIndex={0} title={p.motivo}>
                    {conteudo}
                    <span className="sr-only">: bloqueado. {p.motivo}.</span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="pt-6">
        <Outlet />
      </div>
    </div>
  );
}
