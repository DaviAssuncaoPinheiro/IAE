import { Link } from 'react-router-dom';
import { useReducedMotion } from 'motion/react';
import { ArrowRight, BookOpenText, CalendarClock, Check, CircleCheck, Clock, Coins, Flame, FlaskConical, Lock, Sparkles } from 'lucide-react';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BorderBeam } from '@/components/magicui/border-beam';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ProgressRing } from '@/components/app/progress-ring';
import { TrailGlyph } from '@/components/app/trail-glyph';
import { Stagger, StaggerItem } from '@/components/app/page';
import { useDemo, fmt } from '@/lib/store';
import { cn } from '@/lib/utils';
import { moduloAtual, trilhas } from '@/data/trilhas';
import { desafio } from '@/data/desafio';

const modulosTrilha2 = [
  'Como funciona uma chamada de API de IA',
  'Custos, tokens e limites de contexto',
  'Tratando erros e tempo de resposta',
  moduloAtual.titulo,
  'Prompts com exemplos (few-shot)',
  'Registrando e auditando chamadas',
];

const ETAPAS = ['Especificação', 'Implementação', 'Resultado', 'Diário'];

function etapaDesafio(e: ReturnType<typeof useDemo>['estado']) {
  if (e.entregaFinalizada) return { texto: 'Entregue · aguardando revisão', to: '/estudante/desafio/resultado', passo: 4, cta: 'Ver resultado' };
  if (e.entregaEnviada) return { texto: 'Falta registrar o diário de decisões', to: '/estudante/desafio/diario', passo: 3, cta: 'Abrir diário' };
  if (e.especificacaoEnviada) return { texto: 'Especificação enviada · implementação liberada', to: '/estudante/desafio/ambiente', passo: 1, cta: 'Continuar implementação' };
  return { texto: 'Especificação em rascunho', to: '/estudante/desafio/especificacao', passo: 0, cta: 'Escrever especificação' };
}

const semana = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const HOJE = 3; // quinta-feira, 22/10/2026
const feito = (i: number) => i <= HOJE && i > HOJE - 3; // sequência de 3 dias até hoje

export default function InicioEstudante() {
  const { estado } = useDemo();
  const trilha = trilhas[1];
  const concluidos = trilha.concluidos + (estado.moduloConcluido ? 1 : 0);
  const etapa = etapaDesafio(estado);
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);
  const uso = estado.tokensUsados / limite;
  const atualIdx = estado.moduloConcluido ? 4 : 3;
  const semMovimento = useReducedMotion();

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Quinta-feira, 22 de outubro</p>
          <h1 className="mt-2 text-[32px] font-semibold leading-tight tracking-[-0.035em] sm:text-[36px]">Boa noite, Lucas.</h1>
          <p className="mt-1.5 max-w-2xl text-[15px] text-muted-foreground">Você tem um desafio com prazo em 9 dias. Uma sessão curta de {moduloAtual.duracaoMin} minutos hoje já deixa a trilha em dia.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="h-8 gap-1.5 rounded-full border-streak/30 bg-streak-soft px-3 text-[13px] text-foreground"><Flame className="size-4! fill-streak text-streak" aria-hidden /> 3 dias seguidos</Badge>
          <Badge variant="outline" className="h-8 gap-1.5 rounded-full px-3 text-[13px]"><CircleCheck className="size-4! text-success" aria-hidden /> {concluidos + 5 + 2} módulos concluídos</Badge>
        </div>
      </header>

      <Stagger className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <StaggerItem as="section" className="relative overflow-hidden rounded-xl border bg-card shadow-sm">
          <div aria-labelledby="trilha-atual" className="relative grid gap-5 border-b bg-[radial-gradient(90%_140%_at_0%_0%,color-mix(in_oklch,var(--primary)_9%,transparent),transparent_60%)] p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center">
            <TrailGlyph id={2} size="lg" />
            <div className="min-w-0">
              <p className="eyebrow">Trilha atual · 02</p>
              <h2 id="trilha-atual" className="mt-1 text-[22px] font-semibold tracking-[-0.025em]">{trilha.titulo}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{trilha.descricao}</p>
            </div>
            <ProgressRing value={concluidos / trilha.modulos} size={76} stroke={7} from="oklch(0.62 0.19 268)" to="oklch(0.5 0.22 285)" label={`${concluidos} de ${trilha.modulos} módulos concluídos`}>
              <span className="text-center leading-none"><span className="num text-xl font-semibold">{concluidos}</span><span className="text-xs text-muted-foreground">/{trilha.modulos}</span></span>
            </ProgressRing>
          </div>
          <ol className="relative px-6 py-3" aria-label="Módulos da trilha">
            {modulosTrilha2.map((m, i) => {
              const feito = i < 3 || (i === 3 && estado.moduloConcluido);
              const atual = i === atualIdx;
              const ultimo = i === modulosTrilha2.length - 1;
              return (
                <li key={m} className="relative flex items-center gap-4 py-2">
                  {!ultimo && <span aria-hidden className={cn('absolute left-[15px] top-[38px] h-[calc(100%-22px)] w-0.5 rounded-full', feito ? 'bg-primary/70' : 'bg-border')} />}
                  <span className={cn('relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold',
                    feito ? 'bg-primary text-primary-foreground shadow-[0_2px_8px_-2px_color-mix(in_oklch,var(--primary)_70%,transparent)]' : atual ? 'bg-background text-primary ring-2 ring-primary ring-offset-2 ring-offset-card' : 'bg-muted text-muted-foreground ring-1 ring-border')}>
                    {feito ? <Check className="size-4" strokeWidth={3} aria-label="Concluído" /> : i + 1}
                  </span>
                  <div className={cn('relative flex min-w-0 flex-1 items-center gap-3 rounded-lg', atual && 'border border-primary/25 bg-brand-soft/60 px-3.5 py-2.5')}>
                    <span className={cn('min-w-0 flex-1 text-[14.5px]', atual ? 'font-medium' : feito ? 'text-muted-foreground' : 'text-foreground/80')}>
                      {atual && <span className="eyebrow mb-0.5 block text-primary">{i === 3 ? 'Agora' : 'Próximo'}</span>}
                      {m}
                    </span>
                    {atual && i === 3 && (
                      <Button asChild size="sm" className="shrink-0">
                        <Link to="/estudante/modulo">Continuar · {moduloAtual.duracaoMin} min <ArrowRight /></Link>
                      </Button>
                    )}
                    {atual && i === 4 && <Badge variant="secondary">Próximo</Badge>}
                    {feito && <span className="hidden text-xs text-muted-foreground sm:inline">Concluído</span>}
                    {atual && !semMovimento && <BorderBeam size={70} duration={8} colorFrom="var(--primary)" colorTo="oklch(0.7 0.18 300)" />}
                  </div>
                </li>
              );
            })}
          </ol>
        </StaggerItem>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <StaggerItem as="section">
            <Card className="surface-lift h-full gap-4" aria-labelledby="semana-h">
              <CardHeader>
                <CardDescription id="semana-h" className="flex items-center gap-1.5"><Flame className="size-4 text-streak" aria-hidden /> Sequência de estudo</CardDescription>
                <CardTitle className="num text-[30px] font-semibold leading-none"><NumberTicker value={3} /> <span className="text-base font-normal text-muted-foreground">dias</span></CardTitle>
                <CardAction><Badge variant="outline" className="text-muted-foreground">Recorde 6</Badge></CardAction>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between gap-1.5" role="img" aria-label="Sessões de estudo nesta semana: terça, quarta e quinta">
                  {semana.map((d, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                      <span className={cn('grid size-9 place-items-center rounded-full text-xs font-semibold',
                        feito(i) ? 'bg-[linear-gradient(160deg,oklch(0.8_0.16_70),var(--streak))] text-white shadow-[0_3px_10px_-3px_var(--streak)]' : 'bg-muted text-muted-foreground',
                        i === HOJE && 'ring-2 ring-streak/40 ring-offset-2 ring-offset-card')}>
                        {feito(i) && <Flame className="size-4 fill-white/90" aria-hidden />}
                      </span>
                      <span className={cn('text-[11px]', i === HOJE ? 'font-semibold text-foreground' : 'text-muted-foreground')}>{d}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-sm text-muted-foreground"><strong className="font-medium text-foreground">3 sessões curtas</strong> · 52 minutos no total. Bom ritmo para quem estuda à noite.</p>
              </CardContent>
            </Card>
          </StaggerItem>
          <StaggerItem as="section">
            <Card className="h-full gap-4" aria-labelledby="cota-h">
              <CardHeader>
                <CardDescription id="cota-h" className="flex items-center gap-1.5"><Coins className="size-4 text-warning" aria-hidden /> Cota de IA do mês</CardDescription>
                <CardTitle className="num text-[30px] font-semibold leading-none"><NumberTicker value={restante} /></CardTitle>
                <CardAction><Badge variant="outline" className="border-success/30 bg-success-soft text-success">Dentro do limite</Badge></CardAction>
              </CardHeader>
              <CardContent>
                <p className="-mt-2 text-sm text-muted-foreground">tokens restantes de {fmt(limite)}</p>
                <Progress value={uso * 100} className="mt-3 h-2" aria-label="Uso da cota" />
                <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">Cada execução do desafio usa cerca de 1.300 tokens e cada dica do tutor, 180. O limite é definido pela professora.</p>
              </CardContent>
            </Card>
          </StaggerItem>
        </div>
      </Stagger>

      <section aria-labelledby="desafios-h">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <h2 id="desafios-h" className="text-xl font-semibold tracking-[-0.025em]">Desafios atribuídos</h2>
          <span className="text-sm text-muted-foreground">Engenharia de Software · Turma A</span>
        </div>
        <Stagger className="space-y-3">
          <StaggerItem as="article" className="relative flex flex-col gap-5 overflow-hidden rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md md:flex-row md:items-center">
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-primary" />
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-[0_4px_14px_-4px_var(--primary)]"><FlaskConical className="size-6" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{desafio.titulo}</h3>
                <Badge variant="outline" className="border-warning/30 bg-warning-soft text-warning"><CalendarClock aria-hidden /> Prazo {desafio.prazoTexto} · em 9 dias</Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{desafio.trilha} · {etapa.texto}</p>
              <ol className="mt-3 flex max-w-lg gap-1.5" aria-label={`Progresso no desafio: ${etapa.passo} de 4 etapas`}>
                {ETAPAS.map((e, i) => (
                  <li key={e} className="flex-1">
                    <span className={cn('block h-1.5 rounded-full', i < etapa.passo ? 'bg-primary' : i === etapa.passo ? 'bg-primary/30' : 'bg-muted')} />
                    <span className={cn('mt-1.5 block text-[11px]', i <= etapa.passo ? 'text-foreground' : 'text-muted-foreground')}>{e}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Button asChild className="shrink-0"><Link to={etapa.to}>{etapa.cta} <ArrowRight /></Link></Button>
          </StaggerItem>
          <StaggerItem as="article" className="flex flex-col gap-5 rounded-xl border bg-card p-5 md:flex-row md:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-success-soft text-success"><CircleCheck className="size-6" aria-hidden /></span>
            <div className="flex-1">
              <h3 className="text-[16px] font-semibold tracking-[-0.015em]">Viés em triagem de currículos</h3>
              <p className="mt-1 text-sm text-muted-foreground">Módulo transversal · Ética · entregue em 08/10 · nota 8,6</p>
            </div>
            <Badge variant="outline" className="border-success/30 bg-success-soft text-success"><Check aria-hidden /> Concluído</Badge>
          </StaggerItem>
          <StaggerItem as="article" className="flex flex-col gap-5 rounded-xl border border-dashed bg-muted/30 p-5 md:flex-row md:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground"><Lock className="size-5" aria-hidden /></span>
            <div className="flex-1">
              <h3 className="text-[16px] font-semibold tracking-[-0.015em] text-foreground/80">Busca semântica no FAQ da biblioteca</h3>
              <p className="mt-1 text-sm text-muted-foreground">Trilha 3 · RAG · libera em 05/11, depois do módulo de embeddings</p>
            </div>
            <Badge variant="secondary"><Clock aria-hidden /> Prazo 21/11</Badge>
          </StaggerItem>
        </Stagger>
      </section>

      <section aria-labelledby="trilhas-h">
        <h2 id="trilhas-h" className="mb-4 text-xl font-semibold tracking-[-0.025em]">Todas as trilhas</h2>
        <Stagger className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {trilhas.map((t) => {
            const feitos = t.id === 2 ? concluidos : t.concluidos;
            const completa = feitos === t.modulos;
            const atual = t.id === 2;
            return (
              <StaggerItem key={t.id} className={cn('group rounded-xl border bg-card p-5 transition-[box-shadow,border-color] hover:border-primary/30 hover:shadow-md', atual && 'border-primary/40 ring-1 ring-primary/20')}>
                <div className="flex items-start justify-between gap-3">
                  <TrailGlyph id={t.id} />
                  {completa ? <Badge variant="outline" className="border-success/30 bg-success-soft text-success"><Check aria-hidden /> Completa</Badge> : atual ? <Badge className="bg-brand-soft text-brand-ink"><Sparkles aria-hidden /> Em curso</Badge> : null}
                </div>
                <p className="eyebrow mt-4">{t.transversal ? 'Transversal' : `Trilha 0${t.id}`}</p>
                <h3 className="mt-1 text-[15px] font-semibold leading-snug tracking-[-0.01em]">{t.titulo}</h3>
                <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">{t.descricao}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={(feitos / t.modulos) * 100} className="h-1.5" aria-label={`Progresso em ${t.titulo}`} />
                  <span className="num shrink-0 font-mono text-xs text-muted-foreground">{feitos}/{t.modulos}</span>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
        <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"><BookOpenText className="size-4" aria-hidden /> Módulos de 15 a 20 minutos, pensados para sessões curtas.</p>
      </section>
    </div>
  );
}
