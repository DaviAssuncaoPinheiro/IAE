import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { CalendarClock, Check, Clock, GraduationCap, Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { TrailGlyph } from '@/components/app/trail-glyph';
import { useDemo } from '@/lib/store';
import { cn } from '@/lib/utils';
import { desafio } from '@/data/desafio';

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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <TrailGlyph id={2} />
          <div className="min-w-0">
            <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.03em] sm:text-[26px]">{desafio.titulo}</h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
              <span>{desafio.trilha}</span>
              <span className="inline-flex items-center gap-1"><GraduationCap className="size-3.5" aria-hidden /> Bloom: {desafio.nivelBloom}</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden /> {desafio.duracaoEstimada}</span>
            </p>
          </div>
        </div>
        <Badge variant="outline" className="h-7 border-warning/30 bg-warning-soft px-3 text-[13px] text-warning"><CalendarClock aria-hidden /> Prazo {desafio.prazoTexto}</Badge>
      </div>

      <nav aria-label="Etapas do desafio" className="mt-5">
        <ol className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card shadow-xs md:grid-cols-4">
          {passos.map((p, i) => {
            const ativo = atual?.slug === p.slug;
            const status = p.feito ? 'Concluída' : ativo ? 'Em andamento' : p.liberado ? 'Disponível' : 'Bloqueada';
            const conteudo = (
              <>
                <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors',
                  p.feito ? 'bg-primary text-primary-foreground' : ativo ? 'bg-foreground text-background' : p.liberado ? 'ring-1 ring-border text-foreground' : 'bg-muted text-muted-foreground')}>
                  {p.feito ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : !p.liberado ? <Lock className="size-3" aria-hidden /> : i + 1}
                </span>
                <span className="grid min-w-0 leading-tight">
                  <span className={cn('truncate text-[14px] font-medium', !p.liberado && 'text-muted-foreground')}>{p.rotulo}</span>
                  <span className="truncate text-xs text-muted-foreground">{status}</span>
                </span>
                {ativo && <motion.span layoutId="etapa-ativa" className="absolute inset-x-0 bottom-0 h-0.5 bg-primary" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              </>
            );
            const base = cn('relative flex h-full items-center gap-3 px-4 py-3 transition-colors', i > 0 && 'md:border-l', i % 2 === 1 && 'border-l', i > 1 && 'border-t md:border-t-0');
            return (
              <li key={p.slug} className="min-w-0">
                {p.liberado ? (
                  <Link to={`/estudante/desafio/${p.slug}`} aria-current={ativo ? 'step' : undefined} className={cn(base, ativo ? 'bg-accent/50' : 'hover:bg-accent/40')}>{conteudo}</Link>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className={cn(base, 'cursor-not-allowed')} aria-disabled="true" tabIndex={0}>
                        {conteudo}
                        <span className="sr-only">: bloqueado. {p.motivo}.</span>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{p.motivo}</TooltipContent>
                  </Tooltip>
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
