import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as KE } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, File06, Lightbulb02, Play, Send01, ShieldTick, Terminal } from '@untitledui/icons';
import CodeEditor from '@/components/CodeEditor';
import { Button } from '@/components/base/buttons/button';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { MascoteTutor } from '@/components/app/illustrations';
import { useDemo, type MensagemTutor } from '@/lib/store';
import { cx } from '@/utils/cx';
import { dicas, pedeResposta, respostaGenerica, respostaRecusa, saidaExecucao, TOKENS_POR_DICA, TOKENS_POR_EXECUCAO, type LinhaConsole } from '@/data/desafio';

const corLinha: Record<LinhaConsole['tipo'], string> = { info: 'text-code-muted', ok: 'text-code-ok', warn: 'text-code-warn', erro: 'text-code-err', saida: 'text-code-text' };
// Linhas técnicas do ambiente isolado não ajudam o estudante a decidir nada: ficam fora da tela.
const visivel = (l: LinhaConsole) => !/sandbox/i.test(l.texto);

/** Os três níveis de dica, em linguagem simples. */
const niveis: Record<1 | 2 | 3, { nome: string; explica: string; bolha: string; chip: string }> = {
  1: { nome: 'Pergunta', explica: 'faz pensar', bolha: 'bg-blue-50 dark:bg-blue-950', chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' },
  2: { nome: 'Pista', explica: 'mostra onde', bolha: 'bg-yellow-50 dark:bg-yellow-950', chip: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' },
  3: { nome: 'Indicação', explica: 'aponta o trecho', bolha: 'bg-brand-primary', chip: 'bg-brand-secondary text-brand-secondary' },
};

function Tutor() {
  const { estado, atualizar } = useDemo();
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const reveladas = estado.dicasReveladas;
  const proxima = dicas[reveladas];
  const executou = estado.execucoes > 0;

  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [estado.mensagens.length, digitando]);

  const responder = (msg: Omit<MensagemTutor, 'id'>, extra: Partial<typeof estado> = {}) => {
    setDigitando(true);
    window.setTimeout(() => {
      setDigitando(false);
      atualizar((e) => ({ ...extra, mensagens: [...e.mensagens, { ...msg, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }], tokensUsados: e.tokensUsados + TOKENS_POR_DICA }));
    }, 650);
  };
  const pedirDica = () => {
    if (!proxima) return;
    responder({ autor: 'tutor', texto: proxima.texto, nivel: proxima.nivel, rotulo: proxima.rotulo }, { dicasReveladas: reveladas + 1 });
  };
  const enviar = (e?: FormEvent) => {
    e?.preventDefault();
    const t = texto.trim();
    if (!t || digitando) return;
    setTexto('');
    atualizar((s) => ({ mensagens: [...s.mensagens, { id: String(Date.now()), autor: 'aluno', texto: t }] }));
    responder(pedeResposta(t) ? { autor: 'tutor', texto: respostaRecusa, recusa: true } : { autor: 'tutor', texto: respostaGenerica });
  };
  const tecla = (e: KE<HTMLTextAreaElement>) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } };

  return (
    <section aria-labelledby="tutor-h" className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary">
      <div className="flex items-center gap-3 px-5 pt-4">
        <MascoteTutor className="size-10" />
        <div className="min-w-0">
          <h2 id="tutor-h" className="text-md font-bold text-primary">Tutor</h2>
          <p className="text-sm text-tertiary">Ajuda com perguntas, nunca com a resposta.</p>
        </div>
      </div>
      <ol className="mx-5 mt-3 grid grid-cols-3 gap-2" aria-label={`Como as dicas funcionam. Você já usou ${reveladas} de 3.`}>
        {([1, 2, 3] as const).map((n) => {
          const usada = n <= reveladas;
          return (
            <li key={n} className={cx('rounded-xl px-2 py-1.5 text-center ring-1', usada ? `${niveis[n].bolha} ring-transparent` : 'ring-secondary')}>
              <span className="block text-xs font-bold text-primary">{n}. {niveis[n].nome}</span>
              <span className="block text-xs text-tertiary">{niveis[n].explica}</span>
            </li>
          );
        })}
      </ol>

      <div ref={lista} className="scroll-thin mt-2.5 min-h-0 flex-1 space-y-2.5 overflow-y-auto border-t border-secondary px-5 py-3" aria-live="polite">
        {estado.mensagens.length === 0 && (
          <div className="flex flex-col items-center px-2 py-8 text-center">
            <MascoteTutor className="size-12" />
            <p className="mt-3 text-md font-semibold text-primary">{executou ? 'Travou em algum ponto?' : 'Primeiro, rode o código'}</p>
            <p className="mt-1 text-sm text-tertiary">{executou ? 'Peça a primeira dica. Elas começam com uma pergunta e ficam mais concretas aos poucos.' : 'O tutor usa o resultado da execução para pensar com você.'}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {estado.mensagens.map((m) =>
            m.autor === 'aluno' ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-secondary px-4 py-2.5 text-sm text-brand-primary">{m.texto}</p>
              </motion.div>
            ) : (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className={cx('rounded-2xl rounded-bl-md px-4 py-2.5', m.nivel ? niveis[m.nivel].bolha : m.recusa ? 'bg-green-50 dark:bg-green-950' : 'bg-secondary')}>
                <p className="text-sm leading-relaxed text-secondary">
                  {m.nivel && <span className={cx('mr-1.5 inline-block rounded-full px-2 py-px text-xs font-semibold', niveis[m.nivel].chip)}>Nível {m.nivel} · {m.rotulo}</span>}
                  {m.recusa && <span className="mr-1.5 inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-px align-[1px] text-xs font-semibold text-green-700 dark:bg-green-900 dark:text-green-200"><ShieldTick className="size-3.5" aria-hidden /> Sem respostas prontas</span>}
                  {m.texto}
                </p>
              </motion.div>
            ),
          )}
        </AnimatePresence>
        {digitando && (
          <div className="inline-flex gap-1 rounded-2xl bg-secondary px-4 py-3" aria-label="Tutor digitando">
            {[0, 1, 2].map((i) => <motion.span key={i} className="size-1.5 rounded-full bg-fg-quaternary" animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />)}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-secondary px-4 py-3">
        <Button color="secondary" size="sm" iconLeading={Lightbulb02} onPress={pedirDica} isDisabled={!proxima || !executou || digitando} className="w-full">
          {proxima ? `Pedir dica nível ${proxima.nivel} · ${niveis[proxima.nivel].nome.toLowerCase()}` : 'Você já viu as 3 dicas'}
        </Button>
        <form onSubmit={enviar} className="flex items-end gap-2 rounded-2xl bg-primary p-1 pl-3.5 shadow-xs ring-1 ring-primary focus-within:ring-2 focus-within:ring-brand">
          <label htmlFor="pergunta" className="sr-only">Escreva para o tutor</label>
          <textarea id="pergunta" rows={1} className="block min-h-8 flex-1 resize-none self-center bg-transparent py-1 text-sm text-primary outline-none placeholder:text-placeholder" placeholder="Escreva para o tutor…" value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={tecla} />
          <Button type="submit" size="sm" iconLeading={ArrowUp} aria-label="Enviar pergunta" isDisabled={!texto.trim() || digitando} />
        </form>
      </div>
    </section>
  );
}

export default function Ambiente() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [aba, setAba] = useState<'codigo' | 'plano'>('codigo');
  const [linhas, setLinhas] = useState<LinhaConsole[]>(estado.execucoes > 0 ? saidaExecucao.filter(visivel) : []);
  const [rodando, setRodando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const usoIA = Math.round(Math.min(1, estado.tokensUsados / estado.cota.limitePorEstudante) * 100);

  const executar = () => {
    if (rodando) return;
    setRodando(true);
    setLinhas([]);
    const vis = saidaExecucao.filter(visivel);
    vis.forEach((l, i) => {
      window.setTimeout(() => {
        setLinhas((ls) => [...ls, l]);
        if (i === vis.length - 1) {
          setRodando(false);
          atualizar((e) => ({ execucoes: e.execucoes + 1, tokensUsados: e.tokensUsados + TOKENS_POR_EXECUCAO }));
        }
      }, 260 + i * 240);
    });
  };

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); executar(); } };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  });

  const enviarEntrega = () => {
    setConfirmar(false);
    atualizar({ entregaEnviada: true });
    mostrarToast('Código enviado. A correção terminou.');
    navegar('/estudante/desafio/resultado');
  };

  const s = estado.especificacao;
  const abaCls = (on: boolean) => cx('flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-[13px] transition', on ? 'bg-white/10 text-code-text' : 'text-code-muted hover:text-code-text');

  return (
    <div className="grid gap-5 xl:h-[calc(100dvh-9.75rem)] xl:min-h-[620px] xl:grid-cols-[minmax(0,1fr)_420px]">
      <section aria-label="Editor de código" className="flex min-h-0 flex-col overflow-hidden rounded-[20px] bg-code-bg shadow-md">
        <div className="flex shrink-0 items-center gap-2 border-b border-code-border px-3 py-2.5">
          <div role="tablist" aria-label="Arquivos" className="flex gap-1">
            <button role="tab" aria-selected={aba === 'codigo'} onClick={() => setAba('codigo')} className={abaCls(aba === 'codigo')}>triagem.py</button>
            <button role="tab" aria-selected={aba === 'plano'} onClick={() => setAba('plano')} className={abaCls(aba === 'plano')}><File06 className="size-4" aria-hidden /> seu plano</button>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button size="sm" color="tertiary" iconLeading={Send01} onPress={() => setConfirmar(true)} isDisabled={estado.execucoes === 0 || rodando} className="text-code-text hover:bg-white/10 hover:text-white *:data-icon:text-code-muted">Enviar entrega</Button>
            <Button size="md" iconLeading={Play} onPress={executar} isLoading={rodando} showTextWhileLoading aria-keyshortcuts="Control+Enter">{rodando ? 'Executando…' : 'Executar'}</Button>
          </div>
        </div>

        <div className="min-h-[280px] flex-1 basis-0 overflow-hidden">
          {aba === 'codigo' ? (
            <CodeEditor className="h-full" valor={estado.codigo} aoMudar={(v) => atualizar({ codigo: v })} rotulo="Código do arquivo triagem.py" destaqueLinha={estado.dicasReveladas >= 3 ? 24 : undefined} />
          ) : (
            <div className="scroll-code h-full space-y-4 overflow-auto px-6 py-5 text-sm leading-relaxed text-code-text">
              <p className="text-code-muted">Seu plano (somente leitura)</p>
              <div><p className="font-semibold text-code-func">Objetivo</p><p>{s.objetivo}</p></div>
              <div><p className="font-semibold text-code-func">Entrada</p><p>{s.entradas}</p></div>
              <div><p className="font-semibold text-code-func">Saída</p><p className="font-mono text-code-string">{s.saidas}</p></div>
              <div><p className="font-semibold text-code-func">Como saber que funcionou</p><ul className="list-disc pl-5">{s.criterios.filter(Boolean).map((c) => <li key={c}>{c}</li>)}</ul></div>
              <div><p className="font-semibold text-code-func">Como a IA entra</p><p>{s.usoIA}</p></div>
            </div>
          )}
        </div>

        <div className="flex h-[36%] min-h-[180px] shrink-0 flex-col border-t border-code-border bg-code-chrome" aria-label="Resultado da execução">
          <div className="flex items-center gap-2 px-5 pt-3 text-sm font-semibold text-code-text"><Terminal className="size-4 text-code-muted" aria-hidden /> Resultado da execução</div>
          <div className="scroll-code min-h-0 flex-1 overflow-auto px-5 py-2 font-mono text-[12.5px] leading-[21px]" role="log" aria-live="polite">
            {linhas.length === 0 && !rodando && <p className="text-code-muted">Ainda não rodou. Clique em Executar (ou Ctrl + Enter).</p>}
            {linhas.map((l, i) => <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={cx('whitespace-pre', corLinha[l.tipo])}>{l.texto}</motion.div>)}
            {rodando && <span className="inline-block h-4 w-2 translate-y-0.5 animate-caret bg-code-text" aria-hidden />}
          </div>
          <div className="flex items-center gap-5 border-t border-code-border px-5 py-2 text-xs text-code-muted">
            <span>Execuções: <span className="text-code-text">{estado.execucoes}</span></span>
            <span>Uso da IA no mês: <span className="text-code-text">{usoIA}%</span></span>
          </div>
        </div>
      </section>

      <Tutor />

      <ModalOverlay isOpen={confirmar} onOpenChange={setConfirmar} isDismissable>
        <Modal className="max-w-[440px]">
          <Dialog aria-label="Enviar entrega">
            <div className="p-6">
              <FeaturedIcon icon={Send01} color="brand" theme="light" size="lg" />
              <h2 className="mt-4 text-lg font-bold text-primary">Enviar para correção?</h2>
              <p className="mt-2 text-md text-tertiary">A correção automática roda em 20 chamados de teste. Depois você vê o resultado e escreve o diário para finalizar.</p>
            </div>
            <div className="flex flex-col-reverse gap-3 p-6 pt-0 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={() => setConfirmar(false)}>Continuar editando</Button>
              <Button size="lg" onPress={enviarEntrega}>Enviar para correção</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
