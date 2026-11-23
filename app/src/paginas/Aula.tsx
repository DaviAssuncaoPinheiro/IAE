import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Lightbulb, PartyPopper, X } from 'lucide-react';
import { aulaPorSlug, aulas, type Cartao as TCartao } from '@/conteudo/aulas';
import { useEstado } from '@/lib/estado';
import { Botao, Cartao, Rico, corAula, cx } from '@/componentes/ui';
import { Atividade } from '@/componentes/atividades';

export default function AulaRota() {
  const { slug = '' } = useParams();
  return <Aula key={slug} slug={slug} />;
}

function Aula({ slug }: { slug: string }) {
  const aula = aulaPorSlug(slug);
  const { estado, atualizarAula } = useEstado();
  const navegar = useNavigate();
  const progresso = aula ? estado.aulas[aula.id] : undefined;
  const [passo, setPasso] = useState(() => Math.min(progresso?.passo ?? 0, (aula?.cartoes.length ?? 1) - 1));
  const [atividadeFeita, setAtividadeFeita] = useState(false);

  useEffect(() => {
    if (aula && !progresso?.concluida && passo > (progresso?.passo ?? 0)) atualizarAula(aula.id, { passo });
  }, [aula, passo, progresso?.concluida, progresso?.passo, atualizarAula]);

  useEffect(() => {
    setAtividadeFeita(false);
  }, [passo]);

  if (!aula) return <Navigate to="/" replace />;
  if (!estado.nome) return <Navigate to="/" replace />;

  const cartao = aula.cartoes[passo];
  const total = aula.cartoes.length;
  const ultimo = passo === total - 1;
  const respostaQuiz = progresso?.respostas[passo];
  const cor = corAula[aula.cor];
  const proxima = aulas.find((a) => a.id === aula.id + 1);

  const podeAvancar = cartao.tipo === 'quiz' ? respostaQuiz !== undefined : cartao.tipo === 'atividade' ? atividadeFeita || passo < (progresso?.passo ?? 0) || !!progresso?.concluida : true;

  const avancar = () => {
    if (ultimo) {
      atualizarAula(aula.id, { concluida: true, passo: total - 1 });
      navegar(proxima ? `/aula/${proxima.slug}` : '/missao');
      return;
    }
    setPasso((p) => p + 1);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div className="flex items-center gap-3">
        <Link to="/" className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-tinta bg-cartao hover:bg-papel-2" aria-label="Voltar para a trilha">
          <X className="size-5" aria-hidden />
        </Link>
        <div className="flex flex-1 gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={passo + 1} aria-label="Progresso da aula">
          {aula.cartoes.map((_, i) => (
            <span key={i} className={cx('h-2.5 flex-1 rounded-full border-2 border-tinta transition-colors', i <= passo ? cor.fundo : 'bg-cartao')} />
          ))}
        </div>
        <span className="w-12 text-right text-sm font-semibold text-tinta-2">
          {passo + 1}/{total}
        </span>
      </div>

      <div>
        <p className={cx('text-xs font-bold uppercase tracking-wider', cor.texto)}>
          Aula {aula.id} · {aula.titulo}
        </p>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={passo} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22 }}>
          <ConteudoCartao
            cartao={cartao}
            aulaId={aula.id}
            resposta={respostaQuiz}
            responder={(i) => atualizarAula(aula.id, { respostas: { ...(progresso?.respostas ?? {}), [passo]: i } })}
            aoConcluirAtividade={() => setAtividadeFeita(true)}
            fundoCor={cor.claro}
          />
        </motion.div>
      </AnimatePresence>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-between gap-3 border-t-2 border-tinta bg-papel/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0 sm:py-0">
        <Botao variante="fantasma" onClick={() => setPasso((p) => Math.max(0, p - 1))} disabled={passo === 0}>
          <ArrowLeft className="size-4" aria-hidden /> Voltar
        </Botao>
        <div className="flex items-center gap-3">
          {!podeAvancar && <span className="hidden text-sm text-tinta-3 sm:inline">{cartao.tipo === 'quiz' ? 'Escolha uma resposta' : 'Faça a atividade para seguir'}</span>}
          <Botao onClick={avancar} disabled={!podeAvancar} className="min-w-40">
            {ultimo ? (proxima ? 'Concluir e ir para a próxima' : 'Concluir e ir para a missão') : 'Continuar'} <ArrowRight className="size-4" aria-hidden />
          </Botao>
        </div>
      </div>
    </div>
  );
}

function ConteudoCartao({
  cartao,
  aulaId,
  resposta,
  responder,
  aoConcluirAtividade,
  fundoCor,
}: {
  cartao: TCartao;
  aulaId: number;
  resposta?: number;
  responder: (i: number) => void;
  aoConcluirAtividade: () => void;
  fundoCor: string;
}) {
  if (cartao.tipo === 'texto') {
    return (
      <Cartao className="p-6 sm:p-10">
        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{cartao.titulo}</h1>
        <div className="mt-5 space-y-4 text-lg leading-relaxed text-tinta-2">
          {cartao.corpo.map((p, i) => (
            <p key={i}>
              <Rico texto={p} />
            </p>
          ))}
        </div>
        {cartao.destaque && (
          <p className={cx('mt-6 flex items-start gap-3 rounded-xl border-2 border-tinta p-4 font-display text-lg font-bold', fundoCor)}>
            <Lightbulb className="mt-0.5 size-5 shrink-0" aria-hidden /> {cartao.destaque}
          </p>
        )}
      </Cartao>
    );
  }

  if (cartao.tipo === 'atividade') {
    return (
      <Cartao className="p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-tinta-3">Atividade</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{cartao.titulo}</h1>
        <p className="mt-2 text-tinta-2">{cartao.instrucao}</p>
        <div className="mt-6">
          <Atividade tipo={cartao.widget} aoConcluir={aoConcluirAtividade} />
        </div>
      </Cartao>
    );
  }

  if (cartao.tipo === 'quiz') {
    const respondida = resposta !== undefined;
    return (
      <Cartao className="p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-tinta-3">Pergunta rápida</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold leading-snug tracking-tight">{cartao.pergunta}</h1>
        <div className="mt-6 flex flex-col gap-3" role="radiogroup">
          {cartao.opcoes.map((o, i) => {
            const escolhida = resposta === i;
            const mostrar = respondida && (escolhida || o.correta);
            return (
              <div key={i}>
                <button
                  role="radio"
                  aria-checked={escolhida}
                  disabled={respondida}
                  onClick={() => responder(i)}
                  className={cx(
                    'flex w-full items-center gap-3 rounded-xl border-2 border-tinta p-4 text-left text-base font-medium transition-all',
                    !respondida && 'bg-cartao hover:-translate-y-0.5 hover:shadow-carimbo-sm',
                    respondida && o.correta && 'bg-verde-claro',
                    respondida && escolhida && !o.correta && 'bg-coral-claro',
                    respondida && !mostrar && 'opacity-50',
                  )}
                >
                  <span
                    className={cx(
                      'grid size-7 shrink-0 place-items-center rounded-full border-2 border-tinta text-sm font-bold',
                      respondida && o.correta ? 'bg-verde text-white' : respondida && escolhida ? 'bg-coral text-white' : 'bg-papel',
                    )}
                  >
                    {respondida && o.correta ? <Check className="size-4" /> : respondida && escolhida ? <X className="size-4" /> : String.fromCharCode(65 + i)}
                  </span>
                  {o.texto}
                </button>
                {mostrar && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-2 pt-2 text-sm text-tinta-2">
                    {o.explicacao}
                  </motion.p>
                )}
              </div>
            );
          })}
        </div>
      </Cartao>
    );
  }

  return (
    <Cartao className="overflow-hidden">
      <div className="flex items-center gap-3 border-b-2 border-tinta bg-tinta p-6 text-papel sm:px-10">
        <PartyPopper className="size-7 text-amarelo" aria-hidden />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-amarelo">Aula {aulaId} concluída</p>
          <h1 className="font-display text-2xl font-extrabold">O que levar desta aula</h1>
        </div>
      </div>
      <ul className="space-y-3 p-6 sm:px-10">
        {cartao.itens.map((t) => (
          <li key={t} className="flex items-start gap-3 text-lg">
            <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-verde text-white">
              <Check className="size-4" aria-hidden />
            </span>
            {t}
          </li>
        ))}
      </ul>
      <p className="mx-6 mb-6 rounded-xl bg-amarelo-claro p-4 text-sm font-semibold sm:mx-10">{cartao.levar}</p>
    </Cartao>
  );
}
