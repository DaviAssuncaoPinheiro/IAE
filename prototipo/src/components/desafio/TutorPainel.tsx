import { Fragment, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, ArrowUp, Lightbulb02, Lock01, MessageChatCircle, ShieldTick } from '@untitledui/icons';
import type { EtapaDesafio, MensagemTutor, TutorEntrada, TutorEstado } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { MascoteTutor } from '@/components/app/illustrations';
import { api, ApiErro } from '@/lib/api';
import { ETAPAS, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

type Nivel = 1 | 2 | 3;

/** Os três níveis de dica, em linguagem simples. Cores repetidas na banca: azul, amarelo, laranja. */
export const NIVEIS: Record<Nivel, { nome: string; explica: string; bolha: string; chip: string }> = {
  1: { nome: 'Pergunta', explica: 'faz pensar', bolha: 'bg-blue-50 dark:bg-blue-950', chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' },
  2: { nome: 'Pista', explica: 'mostra onde', bolha: 'bg-yellow-50 dark:bg-yellow-950', chip: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' },
  3: { nome: 'Indicação', explica: 'aponta o ajuste', bolha: 'bg-orange-50 dark:bg-orange-950', chip: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200' },
};

const rotuloEtapa = (e: EtapaDesafio) => ETAPAS.find((x) => x.slug === e)?.rotulo ?? e;

function Bolha({ m }: { m: MensagemTutor }) {
  if (m.autor === 'estudante') {
    return (
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand-secondary px-4 py-2.5 text-sm text-brand-primary">
          <span className="sr-only">Você: </span>{m.texto}
        </p>
      </motion.div>
    );
  }
  const cor = m.recusa ? 'bg-green-50 dark:bg-green-950' : m.nivel ? NIVEIS[m.nivel].bolha : 'bg-secondary';
  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cx('rounded-2xl rounded-bl-md px-4 py-2.5', cor)}>
      {(m.nivel || m.recusa) && (
        <p className="mb-1.5 flex flex-wrap gap-1.5">
          {m.nivel && <span className={cx('inline-block rounded-full px-2 py-px text-xs font-semibold', NIVEIS[m.nivel].chip)}>Nível {m.nivel} · {NIVEIS[m.nivel].nome}</span>}
          {m.recusa && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-px text-xs font-semibold text-green-700 dark:bg-green-900 dark:text-green-200">
              <ShieldTick className="size-3.5" aria-hidden /> Sem respostas prontas
            </span>
          )}
        </p>
      )}
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-secondary"><span className="sr-only">Tutor: </span>{m.texto}</p>
    </motion.div>
  );
}

/**
 * Tutor socrático (M7). Usa a entrega do EntregaProvider. Funciona dentro de uma coluna lateral
 * ou de um painel deslizante: ocupa toda a altura que receber.
 */
export default function TutorPainel({ etapa, className }: { etapa: EtapaDesafio; className?: string }) {
  const { entrega, recarregar } = useEntrega();
  const { setUso } = useSessao();
  const [estado, setEstado] = useState<TutorEstado | null>(null);
  const [falhaCarga, setFalhaCarga] = useState<string | null>(null);
  const [erro, setErro] = useState<{ texto: string; cota: boolean } | null>(null);
  const [texto, setTexto] = useState('');
  const [pendente, setPendente] = useState<string | null>(null);
  const [esperando, setEsperando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const campo = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let vivo = true;
    api.entregas.tutor(entrega.id, etapa)
      .then((e) => { if (vivo) setEstado(e); })
      .catch((e) => { if (vivo) setFalhaCarga(e instanceof ApiErro ? e.message : 'Não foi possível abrir o tutor.'); });
    return () => { vivo = false; };
  }, [entrega.id, etapa]);

  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [estado?.mensagens.length, esperando]);

  const chamar = async (entrada: TutorEntrada) => {
    setEsperando(true);
    setErro(null);
    try {
      const r = await api.entregas.perguntarTutor(entrega.id, entrada);
      setEstado(r.estado);
      setUso(r.uso);
      // cada dica vira sugestão no diário: atualiza a entrega para o diário não ficar desatualizado
      if (entrada.pedirDica) void recarregar();
      return true;
    } catch (e) {
      const cota = e instanceof ApiErro && (e.codigo === 'cota_esgotada' || e.status === 429);
      setErro({ texto: e instanceof ApiErro ? e.message : 'O tutor não respondeu. Tente de novo.', cota });
      return false;
    } finally {
      setEsperando(false);
      setPendente(null);
    }
  };

  // Depois da dica o foco volta para o campo, para o teclado (Esc, Tab) continuar funcionando no painel.
  const pedirDica = () => { if (!esperando) void chamar({ pedirDica: true, etapa }).then(() => campo.current?.focus()); };

  const enviar = async (ev?: FormEvent) => {
    ev?.preventDefault();
    const t = texto.trim();
    if (!t || esperando) return;
    setTexto('');
    setPendente(t);
    const ok = await chamar({ mensagem: t, etapa });
    if (!ok) setTexto(t);
  };

  const tecla = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void enviar(); }
  };

  const max = estado?.nivelMaximo ?? 3;
  const proximo = estado?.proximoNivel ?? null;
  const mensagens = estado?.mensagens ?? [];

  return (
    <section aria-labelledby="tutor-h" className={cx('flex min-h-0 flex-col overflow-hidden bg-primary', className)}>
      <div className="flex items-center gap-3 px-5 pt-4">
        <MascoteTutor className="size-10 shrink-0" />
        <div className="min-w-0">
          <h2 id="tutor-h" className="text-md font-bold text-primary">Tutor</h2>
          <p className="text-sm text-tertiary">Ajuda com perguntas, nunca com a resposta.</p>
        </div>
      </div>

      <ol className="mx-5 mt-3 grid grid-cols-3 gap-2" aria-label={`Níveis de dica. O professor liberou até o nível ${max}.${proximo ? ` A próxima dica é de nível ${proximo}.` : ''}`}>
        {([1, 2, 3] as const).map((n) => {
          const bloqueado = n > max;
          const usado = !bloqueado && (proximo === null ? true : n < proximo);
          const proxima = n === proximo;
          return (
            <li key={n} className={cx('relative rounded-xl px-2 py-1.5 text-center ring-1',
              proxima ? 'bg-primary ring-2 ring-brand' : usado ? `${NIVEIS[n].bolha} ring-transparent` : 'ring-secondary',
              bloqueado && 'opacity-60')}>
              <span className="flex items-center justify-center gap-1 text-xs font-bold text-primary">
                {bloqueado && <Lock01 className="size-3" aria-hidden />}{n}. {NIVEIS[n].nome}
              </span>
              <span className="block text-xs text-tertiary">{bloqueado ? 'não liberado' : proxima ? 'próxima' : usado ? 'já usada' : NIVEIS[n].explica}</span>
            </li>
          );
        })}
      </ol>

      <div ref={lista} className="scroll-thin mt-3 min-h-40 flex-1 space-y-2.5 overflow-y-auto border-t border-secondary px-5 py-3" aria-live="polite" aria-busy={esperando}>
        {falhaCarga && <p role="alert" className="rounded-2xl bg-error-primary px-4 py-3 text-sm text-error-primary">{falhaCarga}</p>}
        {!estado && !falhaCarga && <p className="py-6 text-center text-sm text-tertiary" role="status">Abrindo o tutor…</p>}
        {estado && mensagens.length === 0 && !pendente && (
          <div className="flex flex-col items-center px-2 py-6 text-center">
            <MascoteTutor className="size-12" />
            <p className="mt-3 text-md font-semibold text-primary">Travou em algum ponto?</p>
            <p className="mt-1 text-sm text-tertiary">Peça uma dica ou escreva sua dúvida. As dicas começam com uma pergunta e ficam mais concretas aos poucos.</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {mensagens.map((m, i) => (
            <Fragment key={m.id}>
              {(i === 0 ? m.etapa !== etapa : mensagens[i - 1].etapa !== m.etapa) && (
                <p className="pt-1 text-center text-xs font-medium text-quaternary">Na etapa {rotuloEtapa(m.etapa)}</p>
              )}
              <Bolha m={m} />
            </Fragment>
          ))}
        </AnimatePresence>
        {pendente && (
          <div className="flex justify-end">
            <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand-secondary px-4 py-2.5 text-sm text-brand-primary opacity-80">{pendente}</p>
          </div>
        )}
        {esperando && (
          <div className="inline-flex gap-1 rounded-2xl bg-secondary px-4 py-3" role="status" aria-label="Tutor pensando">
            {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-fg-quaternary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />)}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-secondary px-4 py-3">
        {erro && (
          <p role="alert" className={cx('flex items-start gap-2 rounded-xl px-3 py-2 text-sm', erro.cota ? 'bg-warning-primary text-warning-primary' : 'bg-error-primary text-error-primary')}>
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{erro.texto}{erro.cota && ' Fale com a monitora ou o professor.'}</span>
          </p>
        )}
        {estado && (proximo === null ? (
          <p className="flex items-start gap-2 rounded-xl bg-secondary px-3 py-2 text-sm text-secondary">
            <MessageChatCircle className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden />
            <span>Você já usou as dicas liberadas. Fale com a monitora ou o professor.</span>
          </p>
        ) : (
          <Button color="secondary" size="sm" iconLeading={Lightbulb02} onPress={pedirDica} isDisabled={esperando} className="w-full">
            Pedir dica nível {proximo} · {NIVEIS[proximo].nome.toLowerCase()}
          </Button>
        ))}
        <form onSubmit={enviar} className="flex items-end gap-2 rounded-2xl bg-primary p-1 pl-3.5 shadow-xs ring-1 ring-primary focus-within:ring-2 focus-within:ring-brand">
          <label htmlFor={`pergunta-${etapa}`} className="sr-only">Escreva para o tutor</label>
          <textarea
            ref={campo}
            id={`pergunta-${etapa}`}
            rows={1}
            className="block max-h-32 min-h-8 flex-1 resize-none self-center bg-transparent py-1 text-sm text-primary outline-none placeholder:text-placeholder"
            placeholder="Escreva para o tutor…"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={tecla}
            disabled={!estado}
          />
          <Button type="submit" size="sm" color="secondary" iconLeading={ArrowUp} aria-label="Enviar pergunta" isDisabled={!texto.trim() || esperando} />
        </form>
        <p className="px-1 text-xs text-quaternary">Enter envia. Shift + Enter quebra a linha.</p>
      </div>
    </section>
  );
}
