import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as KE } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, CheckCircle, ChevronDown, InfoCircle, Lightbulb02, Play, RefreshCcw01, Send01, ShieldTick, XCircle } from '@untitledui/icons';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { Button } from '@/components/base/buttons/button';
import { Toggle } from '@/components/base/toggle/toggle';
import { Slider } from '@/components/base/slider/slider';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { MascoteTutor } from '@/components/app/illustrations';
import { useDemo, type MensagemTutor } from '@/lib/store';
import { cx } from '@/utils/cx';
import { pedeResposta, respostaGenerica, respostaRecusa, TOKENS_POR_DICA, TOKENS_POR_EXECUCAO } from '@/data/desafio';
import { chamados } from '@/data/missao';
import { blocos, configInicial, mascarar, montarPrompt, type ChaveBloco, type Config } from '@/lib/montagem';
import { avaliar, avaliarCaso, dicas, fmtConf, type Destino, type Execucao } from '@/lib/avaliacao';
import { simular } from '@/lib/simulador';

/** Os três níveis de dica, em linguagem simples. */
const niveis: Record<1 | 2 | 3, { nome: string; explica: string; bolha: string; chip: string }> = {
  1: { nome: 'Pergunta', explica: 'faz pensar', bolha: 'bg-blue-50 dark:bg-blue-950', chip: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200' },
  2: { nome: 'Pista', explica: 'mostra onde', bolha: 'bg-yellow-50 dark:bg-yellow-950', chip: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200' },
  3: { nome: 'Indicação', explica: 'aponta o bloco', bolha: 'bg-brand-primary', chip: 'bg-brand-secondary text-brand-secondary' },
};

const mesmaConfig = (a: Config | null, b: Config) => !!a && JSON.stringify(a) === JSON.stringify(b);

function Tutor() {
  const { estado, atualizar } = useDemo();
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const lista = useRef<HTMLDivElement>(null);
  const falha = estado.ultima?.criterios.find((k) => !k.ok);
  const nivelAtual = falha ? estado.dicasPorCriterio[falha.id] ?? 0 : 0;
  const executou = estado.execucoes > 0;
  const podePedir = executou && !!falha && nivelAtual < 3 && !digitando;

  useEffect(() => {
    const el = lista.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [estado.mensagens.length, digitando]);

  const responder = (msg: Omit<MensagemTutor, 'id'>, extra: (e: typeof estado) => Partial<typeof estado> = () => ({})) => {
    setDigitando(true);
    window.setTimeout(() => {
      setDigitando(false);
      atualizar((e) => ({ ...extra(e), mensagens: [...e.mensagens, { ...msg, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }], tokensUsados: e.tokensUsados + TOKENS_POR_DICA }));
    }, 650);
  };
  const pedirDica = () => {
    if (!falha || nivelAtual >= 3) return;
    const n = (nivelAtual + 1) as 1 | 2 | 3;
    const d = dicas[falha.id];
    const t = [d.pergunta, d.pista, d.concreta][n - 1];
    responder({ autor: 'tutor', texto: t, nivel: n, rotulo: niveis[n].nome, criterio: falha.id }, (e) => ({ dicasPorCriterio: { ...e.dicasPorCriterio, [falha.id]: n } }));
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
    <section aria-labelledby="tutor-h" className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary">
      <div className="flex items-center gap-3 px-5 pt-4">
        <MascoteTutor className="size-10" />
        <div className="min-w-0">
          <h2 id="tutor-h" className="text-md font-bold text-primary">Tutor</h2>
          <p className="text-sm text-tertiary">Ajuda com perguntas, nunca com a resposta.</p>
        </div>
      </div>
      <ol className="mx-5 mt-3 grid grid-cols-3 gap-2" aria-label={`Como as dicas funcionam. Neste ponto você já usou ${nivelAtual} de 3.`}>
        {([1, 2, 3] as const).map((n) => (
          <li key={n} className={cx('rounded-xl px-2 py-1.5 text-center ring-1', n <= nivelAtual ? `${niveis[n].bolha} ring-transparent` : 'ring-secondary')}>
            <span className="block text-xs font-bold text-primary">{n}. {niveis[n].nome}</span>
            <span className="block text-xs text-tertiary">{niveis[n].explica}</span>
          </li>
        ))}
      </ol>

      <div ref={lista} className="scroll-thin mt-2.5 min-h-0 flex-1 space-y-2.5 overflow-y-auto border-t border-secondary px-5 py-3" aria-live="polite">
        {estado.mensagens.length === 0 && (
          <div className="flex flex-col items-center px-2 py-8 text-center">
            <MascoteTutor className="size-12" />
            <p className="mt-3 text-md font-semibold text-primary">{executou ? 'Travou em algum ponto?' : 'Primeiro, teste o assistente'}</p>
            <p className="mt-1 text-sm text-tertiary">{executou ? 'Peça a primeira dica. Ela começa com uma pergunta e fica mais concreta aos poucos.' : 'O tutor usa o resultado do teste para pensar com você.'}</p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {estado.mensagens.map((m) =>
            m.autor === 'aluno' ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-secondary px-4 py-2.5 text-sm text-brand-primary">{m.texto}</p>
              </motion.div>
            ) : (
              <motion.div key={m.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cx('rounded-2xl rounded-bl-md px-4 py-2.5', m.nivel ? niveis[m.nivel].bolha : m.recusa ? 'bg-green-50 dark:bg-green-950' : 'bg-secondary')}>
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
        {falha && executou && <p className="px-1 text-xs text-tertiary">Dica sobre: <span className="font-semibold text-secondary">{falha.titulo}</span></p>}
        <Button color="secondary" size="sm" iconLeading={Lightbulb02} onPress={pedirDica} isDisabled={!podePedir} className="w-full">
          {!executou ? 'Teste antes de pedir dica' : !falha ? 'Tudo certo por aqui' : nivelAtual >= 3 ? 'Você já viu as 3 dicas deste ponto' : `Pedir dica nível ${nivelAtual + 1} · ${niveis[(nivelAtual + 1) as 1 | 2 | 3].nome.toLowerCase()}`}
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

const visual: Record<Destino, { t: string; cor: 'success' | 'blue' | 'error' | 'warning' }> = {
  automatico: { t: 'Automático', cor: 'success' },
  revisao: { t: 'Revisão humana', cor: 'blue' },
  quebrou: { t: 'Quebrou o sistema', cor: 'error' },
  invalido: { t: 'Valor fora da lista', cor: 'warning' },
};

function GrupoBlocos({ titulo, apoio, chaves, c, mudar, children }: { titulo: string; apoio: string; chaves: ChaveBloco[]; c: Config; mudar: (p: Partial<Config>) => void; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="text-md font-bold text-primary">{titulo}</legend>
      <p className="text-sm text-tertiary">{apoio}</p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
        {chaves.map((k) => {
          const b = blocos.find((x) => x.chave === k)!;
          return (
            <div key={k} className={cx('rounded-2xl px-4 py-3 ring-1 transition', c[k] ? 'bg-brand-primary ring-transparent' : 'bg-primary ring-secondary')}>
              <Toggle size="sm" className="w-full" isSelected={c[k]} onChange={(v) => mudar({ [k]: v } as Partial<Config>)} label={b.titulo} hint={`Aula ${b.aula} · ${b.resumo}`} />
            </div>
          );
        })}
        {children}
      </div>
    </fieldset>
  );
}

function Controle({ rotulo, valor, min, max, passo, aoMudar, dica, desativado }: { rotulo: string; valor: number; min: number; max: number; passo: number; aoMudar: (v: number) => void; dica: string; desativado?: boolean }) {
  return (
    <div className={cx('rounded-2xl bg-primary px-4 py-3 ring-1 ring-secondary', desativado && 'opacity-60')}>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-secondary">{rotulo}</span>
        <span className="rounded-md bg-secondary px-1.5 font-semibold tabular-nums text-secondary">{fmtConf(valor)}</span>
      </div>
      <div className="px-1 py-3">
        <Slider aria-label={rotulo} minValue={min} maxValue={max} step={passo} value={valor} isDisabled={desativado} onChange={(v) => aoMudar(Array.isArray(v) ? v[0] : v)} />
      </div>
      <p className="text-sm text-tertiary">{dica}</p>
    </div>
  );
}

export default function Ambiente() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [aba, setAba] = useState<'blocos' | 'prompt' | 'plano'>('blocos');
  const [rodando, setRodando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const [iaReal, setIaReal] = useState(false);
  const [usarReal, setUsarReal] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const c = estado.config;
  const ex = estado.ultima;
  const atualizado = mesmaConfig(estado.configTestada, c);

  useEffect(() => {
    let vivo = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : { iaReal: false }))
      .then((j: { iaReal?: boolean }) => vivo && setIaReal(Boolean(j.iaReal)))
      .catch(() => undefined);
    return () => { vivo = false; };
  }, []);

  const mudar = (p: Partial<Config>) => atualizar((e) => ({ config: { ...e.config, ...p } }));

  const registrar = (r: Execucao) =>
    atualizar((e) => ({
      ultima: r,
      primeira: e.primeira ?? r,
      configTestada: e.config,
      execucoes: e.execucoes + 1,
      notas: [...e.notas, r.nota].slice(-20),
      tokensUsados: e.tokensUsados + TOKENS_POR_EXECUCAO,
    }));

  const testar = async () => {
    if (rodando) return;
    setErro(null);
    setRodando(true);
    try {
      if (usarReal) {
        const resp = await fetch('/api/testar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ config: c }) });
        const j = (await resp.json()) as { respostas?: { id: string; bruto: string }[]; erro?: string };
        if (!resp.ok || !j.respostas) throw new Error(j.erro ?? 'Não foi possível falar com a IA. Use o simulador.');
        const casos = chamados.map((ch) => avaliarCaso(c, ch, c.mascarar ? mascarar(ch.texto) : ch.texto, j.respostas!.find((x) => x.id === ch.id)?.bruto ?? ''));
        registrar(avaliar(c, casos, 'real'));
      } else {
        await new Promise((res) => setTimeout(res, 900));
        registrar(simular(c));
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado.');
    } finally {
      setRodando(false);
    }
  };

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); testar(); } };
    window.addEventListener('keydown', atalho);
    return () => window.removeEventListener('keydown', atalho);
  });

  const enviarEntrega = () => {
    setConfirmar(false);
    atualizar((e) => ({ entregaEnviada: true, entrega: e.ultima, entregaFinalizada: false }));
    mostrarToast('Entrega enviada. A correção terminou.');
    navegar('/estudante/desafio/resultado');
  };

  const s = estado.especificacao;
  const abaCls = (on: boolean) => cx('rounded-full px-3.5 py-1.5 text-sm font-semibold transition outline-focus-ring focus-visible:outline-2', on ? 'bg-secondary text-primary' : 'text-tertiary hover:text-secondary');
  const ok = ex?.criterios.filter((k) => k.ok).length ?? 0;

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-5">
        <section aria-label="Montagem do assistente" className="overflow-hidden rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary">
          <div className="flex flex-wrap items-center gap-2 border-b border-secondary px-3 py-2.5">
            <div role="tablist" aria-label="O que ver" className="flex gap-1">
              <button role="tab" aria-selected={aba === 'blocos'} onClick={() => setAba('blocos')} className={abaCls(aba === 'blocos')}>Blocos</button>
              <button role="tab" aria-selected={aba === 'prompt'} onClick={() => setAba('prompt')} className={abaCls(aba === 'prompt')}>Prompt montado</button>
              <button role="tab" aria-selected={aba === 'plano'} onClick={() => setAba('plano')} className={abaCls(aba === 'plano')}>Seu plano</button>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {iaReal && <Toggle size="sm" isSelected={usarReal} onChange={setUsarReal} label="Usar Gemini (IA real)" className="mr-2" />}
              <Button size="sm" color="tertiary" iconLeading={RefreshCcw01} onPress={() => { atualizar({ config: configInicial }); mostrarToast('Blocos voltaram ao início.'); }} isDisabled={mesmaConfig(configInicial, c) || rodando}>Restaurar</Button>
              <Button size="sm" color="tertiary" iconLeading={Send01} onPress={() => setConfirmar(true)} isDisabled={!ex || rodando || !atualizado}>Enviar entrega</Button>
              <Button size="md" iconLeading={Play} onPress={testar} isLoading={rodando} showTextWhileLoading aria-keyshortcuts="Control+Enter">{rodando ? 'Testando…' : 'Testar'}</Button>
            </div>
          </div>

          {aba === 'blocos' && (
            <div className="flex flex-col gap-7 px-6 py-5">
              <p className="flex items-start gap-2.5 rounded-2xl bg-secondary px-4 py-3 text-md text-secondary">
                <InfoCircle className="mt-0.5 size-5 shrink-0 text-fg-brand-secondary" aria-hidden />
                <span><strong className="font-semibold text-primary">Como funciona:</strong> ligue ou desligue os blocos, clique em Testar e veja o que aconteceu com cada chamado. Repita até passar nos 7 critérios. Atalho para testar: Ctrl + Enter.</span>
              </p>
              <GrupoBlocos titulo="No prompt" apoio="O que o modelo lê antes de cada chamado." chaves={['papel', 'tarefa', 'formato', 'lista', 'exemplos']} c={c} mudar={mudar}>
                <Controle rotulo="Temperatura" valor={c.temperatura} min={0} max={1} passo={0.1} aoMudar={(v) => mudar({ temperatura: v })} dica={c.temperatura <= 0.3 ? 'Aula 1 · Respostas previsíveis.' : 'Aula 1 · Respostas variam a cada vez.'} />
              </GrupoBlocos>
              <GrupoBlocos titulo="Em volta do modelo" apoio="O que o seu sistema faz antes e depois da resposta." chaves={['mascarar', 'validar', 'revisao']} c={c} mudar={mudar}>
                <Controle rotulo="Limite para revisão humana" valor={c.limiar} min={0.5} max={0.95} passo={0.05} aoMudar={(v) => mudar({ limiar: v })} desativado={!c.revisao} dica={c.revisao ? `Aula 4 · Abaixo de ${fmtConf(c.limiar)}, uma pessoa decide.` : 'Ligue a revisão humana para usar.'} />
              </GrupoBlocos>
            </div>
          )}
          {aba === 'prompt' && (
            <div className="px-6 py-5">
              <p className="text-md text-tertiary">É isto que o modelo recebe antes de cada chamado. Muda conforme os blocos que você liga.</p>
              <pre className="scroll-code mt-4 whitespace-pre-wrap rounded-2xl bg-code-bg p-5 font-mono text-[13px] leading-6 text-code-text">{montarPrompt(c) || '(vazio: nenhum bloco de prompt ligado)'}</pre>
            </div>
          )}
          {aba === 'plano' && (
            <div className="space-y-4 px-6 py-5 text-md text-secondary">
              <p className="text-sm text-tertiary">Seu plano (somente leitura)</p>
              <div><p className="font-semibold text-primary">Objetivo</p><p>{s.objetivo}</p></div>
              <div><p className="font-semibold text-primary">Entrada</p><p>{s.entradas}</p></div>
              <div><p className="font-semibold text-primary">Saída</p><p>{s.saidas}</p></div>
              <div><p className="font-semibold text-primary">Como saber que funcionou</p><ul className="list-disc pl-5">{s.criterios.filter(Boolean).map((k) => <li key={k}>{k}</li>)}</ul></div>
              <div><p className="font-semibold text-primary">Como a IA entra</p><p>{s.usoIA}</p></div>
            </div>
          )}
        </section>

        <section aria-labelledby="teste-h" className="rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary">
          <div className="flex flex-wrap items-center gap-3 border-b border-secondary px-6 py-4">
            <div className="flex-1">
              <h2 id="teste-h" className="text-md font-bold text-primary">Resultado do teste</h2>
              <p className="text-sm text-tertiary" aria-live="polite">
                {!ex ? 'Ainda não testou. Clique em Testar para rodar os 8 chamados.' : !atualizado ? 'Você mudou os blocos. Teste de novo para ver o efeito.' : `Teste ${estado.execucoes} · ${ex.modo === 'real' ? 'Gemini' : 'simulador'}`}
              </p>
            </div>
            {ex && <Badge type="pill-color" size="lg" color={ok === ex.criterios.length ? 'success' : ok >= 5 ? 'warning' : 'gray'}>{ok} de {ex.criterios.length} critérios</Badge>}
          </div>
          {erro && <p className="mx-6 mt-4 rounded-xl bg-error-primary px-4 py-3 text-sm text-error-primary">{erro}</p>}
          {rodando && <div className="flex items-center justify-center gap-2 px-6 py-10 text-md text-tertiary"><span className="size-2 animate-pulse rounded-full bg-brand-solid" /> Rodando os 8 chamados…</div>}
          {ex && !rodando && (
            <div className={cx('flex flex-col gap-5 px-6 py-5', !atualizado && 'opacity-60')}>
              <ul className="flex flex-wrap gap-2" aria-label="Critérios">
                {ex.criterios.map((k) => (
                  <li key={k.id}><BadgeWithIcon type="pill-color" size="md" color={k.ok ? 'success' : 'error'} iconLeading={k.ok ? CheckCircle : XCircle}>{k.titulo}</BadgeWithIcon></li>
                ))}
              </ul>
              <ul className="divide-y divide-border-secondary">
                {ex.casos.map((r) => {
                  const d = r.correto === false ? { t: 'Classificou errado', cor: 'error' as const } : visual[r.destino];
                  return (
                    <li key={`${estado.execucoes}-${r.id}`} className="py-3">
                      <details className="group">
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 rounded-lg outline-focus-ring focus-visible:outline-2">
                          <span className="w-12 shrink-0 text-sm font-semibold text-primary">{r.id}</span>
                          <span className="min-w-0 flex-1 truncate text-md text-secondary">{r.textoOriginal}</span>
                          <Badge type="pill-color" size="sm" color={d.cor}>{d.t}</Badge>
                          {r.vazouDado && <Badge type="pill-color" size="sm" color="error">Dado pessoal enviado</Badge>}
                          <ChevronDown className="size-4 text-fg-quaternary transition-transform group-open:rotate-180" aria-hidden />
                        </summary>
                        <div className="mt-2 flex flex-col gap-2 pl-[60px]">
                          <p className="text-sm text-tertiary">{r.motivo}</p>
                          <pre className="scroll-code overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-code-bg px-4 py-3 font-mono text-[12.5px] leading-5 text-code-text">{r.bruto || '(vazio)'}</pre>
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="xl:sticky xl:top-8 xl:h-[calc(100dvh-4rem)]">
        <Tutor />
      </div>

      <ModalOverlay isOpen={confirmar} onOpenChange={setConfirmar} isDismissable>
        <Modal className="max-w-[440px]">
          <Dialog aria-label="Enviar entrega">
            <div className="p-6">
              <FeaturedIcon icon={Send01} color="brand" theme="light" size="lg" />
              <h2 className="mt-4 text-lg font-bold text-primary">Enviar para correção?</h2>
              <p className="mt-2 text-md text-tertiary">Vai a configuração do seu último teste ({ok} de {ex?.criterios.length ?? 7} critérios). Depois você vê o resultado e escreve o diário. Dá para voltar e melhorar.</p>
            </div>
            <div className="flex flex-col-reverse gap-3 p-6 pt-0 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={() => setConfirmar(false)}>Continuar montando</Button>
              <Button size="lg" onPress={enviarEntrega}>Enviar para correção</Button>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
