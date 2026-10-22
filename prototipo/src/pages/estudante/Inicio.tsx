import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenText, CalendarClock, Check, CircleCheck, Clock, Coins, FlaskConical, Lock, Sparkles } from 'lucide-react';
import { Anel, Barra } from '../../components/ui';
import { useDemo, fmt } from '../../lib/store';
import { moduloAtual, trilhas } from '../../data/trilhas';
import { desafio } from '../../data/desafio';

const modulosTrilha2 = [
  'Como funciona uma chamada de API de IA',
  'Custos, tokens e limites de contexto',
  'Tratando erros e tempo de resposta',
  moduloAtual.titulo,
  'Prompts com exemplos (few-shot)',
  'Registrando e auditando chamadas',
];

function etapaDesafio(e: ReturnType<typeof useDemo>['estado']) {
  if (e.entregaFinalizada) return { texto: 'Entregue · aguardando revisão', to: '/estudante/desafio/resultado', passo: 4, cta: 'Ver resultado' };
  if (e.entregaEnviada) return { texto: 'Falta registrar o diário de decisões', to: '/estudante/desafio/diario', passo: 3, cta: 'Abrir diário' };
  if (e.especificacaoEnviada) return { texto: 'Especificação enviada · implementação liberada', to: '/estudante/desafio/ambiente', passo: 1, cta: 'Continuar implementação' };
  return { texto: 'Especificação em rascunho', to: '/estudante/desafio/especificacao', passo: 0, cta: 'Escrever especificação' };
}

export default function InicioEstudante() {
  const { estado } = useDemo();
  const trilha = trilhas[1];
  const concluidos = trilha.concluidos + (estado.moduloConcluido ? 1 : 0);
  const etapa = etapaDesafio(estado);
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);

  return (
    <div className="space-y-10">
      <header>
        <p className="eyebrow">Quarta-feira, 22 de outubro</p>
        <h1 className="mt-2 text-[34px] font-bold leading-tight sm:text-[40px]">Boa noite, Lucas.</h1>
        <p className="mt-2 max-w-2xl text-[16px] text-ink-2">Você tem um desafio com prazo em 9 dias. Uma sessão curta de {moduloAtual.duracaoMin} minutos hoje já deixa a trilha em dia.</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-labelledby="trilha-atual" className="card overflow-hidden">
          <div className="flex flex-wrap items-start gap-5 border-b border-line p-6">
            <Anel valor={concluidos / trilha.modulos} tamanho={76} espessura={7}>
              <span className="text-center leading-none"><span className="font-display text-xl font-bold">{concluidos}</span><span className="text-xs text-ink-3">/{trilha.modulos}</span></span>
            </Anel>
            <div className="min-w-0 flex-1">
              <p className="eyebrow">Trilha atual · 02</p>
              <h2 id="trilha-atual" className="mt-1 text-2xl font-semibold">{trilha.titulo}</h2>
              <p className="mt-1 text-sm text-ink-2">{trilha.descricao}</p>
            </div>
          </div>
          <ol className="divide-y divide-line">
            {modulosTrilha2.map((m, i) => {
              const feito = i < 3 || (i === 3 && estado.moduloConcluido);
              const atual = i === (estado.moduloConcluido ? 4 : 3);
              return (
                <li key={m} className={`flex items-center gap-4 px-6 py-3.5 ${atual ? 'bg-marker-soft/45' : ''}`}>
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${feito ? 'bg-brand text-white' : atual ? 'border-2 border-ink bg-white text-ink' : 'border border-line-strong text-ink-3'}`}>
                    {feito ? <Check className="h-4 w-4" aria-label="Concluído" /> : i + 1}
                  </span>
                  <span className={`flex-1 text-[15px] ${feito ? 'text-ink-2' : atual ? 'font-semibold' : 'text-ink-2'}`}>{m}</span>
                  {atual && i === 3 && (
                    <Link to="/estudante/modulo" className="btn-primary btn-sm">
                      Continuar · {moduloAtual.duracaoMin} min <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                  {atual && i === 4 && <span className="chip bg-sunken text-ink-2">Próximo</span>}
                  {feito && <span className="hidden text-xs text-ink-3 sm:inline">Concluído</span>}
                </li>
              );
            })}
          </ol>
        </section>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <section aria-labelledby="cota-h" className="card p-6">
            <div className="flex items-center justify-between">
              <h2 id="cota-h" className="flex items-center gap-2 font-sans text-[15px] font-semibold"><Coins className="h-[18px] w-[18px] text-warn" aria-hidden /> Cota de IA do mês</h2>
              <span className="chip bg-ok-soft text-ok">Dentro do limite</span>
            </div>
            <p className="mt-4 font-display text-[34px] font-bold leading-none">{fmt(restante)}</p>
            <p className="mt-1 text-sm text-ink-2">tokens restantes de {fmt(limite)}</p>
            <div className="mt-4"><Barra valor={estado.tokensUsados / limite} cor="bg-marker" rotulo="Uso da cota" /></div>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-3">Cada execução do desafio usa cerca de 1.300 tokens e cada dica do tutor, 180. O limite é definido pela professora.</p>
          </section>
          <section aria-labelledby="semana-h" className="card p-6">
            <h2 id="semana-h" className="font-sans text-[15px] font-semibold">Sua semana</h2>
            <div className="mt-4 flex gap-2" aria-label="Sessões de estudo nesta semana: segunda, terça e quarta">
              {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => (
                <span key={i} className={`grid h-9 flex-1 place-items-center rounded-lg text-xs font-bold ${i < 3 ? 'bg-brand text-white' : 'bg-sunken text-ink-3'}`}>{d}</span>
              ))}
            </div>
            <p className="mt-3 text-sm text-ink-2"><strong className="text-ink">3 sessões curtas</strong> · 52 minutos no total. Bom ritmo para quem estuda à noite.</p>
          </section>
        </div>
      </div>

      <section aria-labelledby="desafios-h">
        <div className="mb-4 flex items-end justify-between">
          <h2 id="desafios-h" className="text-2xl font-semibold">Desafios atribuídos</h2>
          <span className="text-sm text-ink-3">Engenharia de Software · Turma A</span>
        </div>
        <div className="space-y-3">
          <article className="card flex flex-col gap-5 p-5 transition-shadow hover:shadow-lift md:flex-row md:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand text-marker"><FlaskConical className="h-6 w-6" aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-sans text-[16px] font-semibold">{desafio.titulo}</h3>
                <span className="chip bg-marker-soft text-marker-ink"><CalendarClock className="h-3.5 w-3.5" aria-hidden /> Prazo {desafio.prazoTexto} · em 9 dias</span>
              </div>
              <p className="mt-1 text-sm text-ink-2">{desafio.trilha} · {etapa.texto}</p>
              <div className="mt-3 flex max-w-md items-center gap-3">
                <Barra valor={etapa.passo / 4} rotulo="Progresso no desafio" />
                <span className="shrink-0 font-mono text-xs text-ink-3">{etapa.passo}/4 etapas</span>
              </div>
            </div>
            <Link to={etapa.to} className="btn-primary shrink-0">{etapa.cta} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </article>
          <article className="card flex flex-col gap-5 p-5 md:flex-row md:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ok-soft text-ok"><CircleCheck className="h-6 w-6" aria-hidden /></span>
            <div className="flex-1">
              <h3 className="font-sans text-[16px] font-semibold">Viés em triagem de currículos</h3>
              <p className="mt-1 text-sm text-ink-2">Módulo transversal · Ética · entregue em 08/10 · nota 8,6</p>
            </div>
            <span className="chip bg-ok-soft text-ok">Concluído</span>
          </article>
          <article className="flex flex-col gap-5 rounded-card border border-dashed border-line-strong p-5 md:flex-row md:items-center">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sunken text-ink-3"><Lock className="h-5 w-5" aria-hidden /></span>
            <div className="flex-1">
              <h3 className="font-sans text-[16px] font-semibold text-ink-2">Busca semântica no FAQ da biblioteca</h3>
              <p className="mt-1 text-sm text-ink-3">Trilha 3 · RAG · libera em 05/11, depois do módulo de embeddings</p>
            </div>
            <span className="chip bg-sunken text-ink-2"><Clock className="h-3.5 w-3.5" aria-hidden /> Prazo 21/11</span>
          </article>
        </div>
      </section>

      <section aria-labelledby="trilhas-h">
        <h2 id="trilhas-h" className="mb-4 text-2xl font-semibold">Todas as trilhas</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {trilhas.map((t) => {
            const feitos = t.id === 2 ? concluidos : t.concluidos;
            const completa = feitos === t.modulos;
            return (
              <div key={t.id} className={`card p-5 ${t.id === 2 ? 'ring-2 ring-brand/70' : ''}`}>
                <div className="flex items-center justify-between">
                  <span className="eyebrow">{t.transversal ? 'Transversal' : `Trilha 0${t.id}`}</span>
                  {completa ? <span className="chip bg-ok-soft text-ok"><Check className="h-3 w-3" aria-hidden /> Completa</span> : t.id === 2 ? <span className="chip bg-brand-soft text-brand-ink"><Sparkles className="h-3 w-3" aria-hidden /> Em curso</span> : null}
                </div>
                <h3 className="mt-2 font-sans text-[15px] font-semibold leading-snug">{t.titulo}</h3>
                <p className="mt-1 line-clamp-2 text-[13px] text-ink-3">{t.descricao}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Barra valor={feitos / t.modulos} cor={t.transversal ? 'bg-tutor' : 'bg-brand'} altura="h-1.5" rotulo={`Progresso em ${t.titulo}`} />
                  <span className="shrink-0 font-mono text-xs text-ink-3">{feitos}/{t.modulos}</span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-3"><BookOpenText className="h-4 w-4" aria-hidden /> Módulos de 15 a 20 minutos, pensados para sessões curtas.</p>
      </section>
    </div>
  );
}
