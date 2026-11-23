import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Check,
  ChevronDown,
  Cpu,
  FileCode2,
  FlaskConical,
  Inbox,
  Loader2,
  MessageCircleQuestion,
  Play,
  ShieldCheck,
  Sparkles,
  User,
  X,
  EyeOff,
  ListChecks,
} from 'lucide-react';
import { chamados } from '@/conteudo/missao';
import { avaliar, avaliarCaso, dicas, fmtConf, type Destino, type Execucao } from '@/lib/avaliacao';
import { blocos, mascarar, montarPrompt, type ChaveBloco, type Config } from '@/lib/montagem';
import { simular } from '@/lib/simulador';
import { melhorNota, useEstado } from '@/lib/estado';
import { Botao, Cartao, Etiqueta, cx } from '@/componentes/ui';
import EtapasMissao from '@/componentes/EtapasMissao';

type Modo = 'simulador' | 'real';

export default function Laboratorio() {
  const { estado, atualizarMissao } = useEstado();
  const navegar = useNavigate();
  const m = estado.missao;
  const c = m.config;
  const [rodando, setRodando] = useState(false);
  const [modo, setModo] = useState<Modo>('simulador');
  const [iaReal, setIaReal] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [verPrompt, setVerPrompt] = useState(false);
  const [mudou, setMudou] = useState(false);

  useEffect(() => {
    let vivo = true;
    fetch('/api/status')
      .then((r) => (r.ok ? r.json() : { iaReal: false }))
      .then((j: { iaReal?: boolean }) => vivo && setIaReal(Boolean(j.iaReal)))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, []);

  if (!estado.nome) return <Navigate to="/" replace />;
  if (!m.planoEnviado) return <Navigate to="/missao" replace />;

  const mudar = (p: Partial<Config>) => {
    atualizarMissao((mm) => ({ config: { ...mm.config, ...p } }));
    setMudou(true);
  };

  const registrar = (ex: Execucao) => {
    atualizarMissao((mm) => ({
      ultima: ex,
      tentativas: [...mm.tentativas, { nota: ex.nota, modo: ex.modo, em: new Date().toISOString() }].slice(-30),
    }));
    setMudou(false);
  };

  const testar = async () => {
    setErro(null);
    setRodando(true);
    try {
      if (modo === 'real') {
        const r = await fetch('/api/testar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ config: c }) });
        const j = (await r.json()) as { respostas?: { id: string; bruto: string }[]; erro?: string };
        if (!r.ok || !j.respostas) throw new Error(j.erro ?? 'Falha ao falar com a IA.');
        const casos = chamados.map((ch) => {
          const bruto = j.respostas!.find((x) => x.id === ch.id)?.bruto ?? '';
          return avaliarCaso(c, ch, c.mascarar ? mascarar(ch.texto) : ch.texto, bruto);
        });
        registrar(avaliar(c, casos, 'real'));
      } else {
        await new Promise((res) => setTimeout(res, 700));
        registrar(simular(c));
      }
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Algo deu errado.');
    } finally {
      setRodando(false);
    }
  };

  const ex = m.ultima;
  const nota = melhorNota(m);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <EtapasMissao atual={2} />
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-coral">Missão final · Laboratório</p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Monte, teste, ajuste.</h1>
            <p className="mt-1 text-tinta-2">Ligue os blocos, rode os 8 chamados e leia o que falhou. Repita até a nota 10.</p>
          </div>
          {m.tentativas.length > 0 && (
            <Botao variante={nota === 10 ? 'primario' : 'secundario'} onClick={() => navegar('/missao/diario')}>
              {nota === 10 ? 'Nota 10! Escrever diário' : 'Encerrar e escrever diário'} <ArrowRight className="size-4" aria-hidden />
            </Botao>
          )}
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        {/* -------- Montagem -------- */}
        <Cartao className="flex flex-col gap-5 p-5 lg:sticky lg:top-20">
          <GrupoBlocos titulo="No prompt" sub="O que o modelo lê" chaves={['papel', 'tarefa', 'formato', 'lista', 'exemplos']} c={c} mudar={mudar} />
          <Controle
            id="temperatura"
            rotulo="Temperatura"
            valor={c.temperatura}
            min={0}
            max={1}
            passo={0.1}
            aoMudar={(v) => mudar({ temperatura: v })}
            dica={c.temperatura <= 0.3 ? 'Previsível' : c.temperatura <= 0.6 ? 'Varia um pouco' : 'Criativa demais para classificar'}
          />
          <GrupoBlocos titulo="No sistema em volta" sub="O que acontece antes e depois do modelo" chaves={['mascarar', 'validar', 'revisao']} c={c} mudar={mudar} />
          <Controle
            id="limiar"
            rotulo="Limite de confiança para revisão"
            valor={c.limiar}
            min={0.5}
            max={0.95}
            passo={0.05}
            desativado={!c.revisao}
            aoMudar={(v) => mudar({ limiar: v })}
            dica={c.revisao ? `Abaixo de ${fmtConf(c.limiar)}, uma pessoa decide` : 'Ligue "Revisão humana" para usar'}
          />

          <div>
            <button onClick={() => setVerPrompt((v) => !v)} className="flex w-full items-center justify-between text-sm font-semibold text-tinta-2 hover:text-tinta" aria-expanded={verPrompt}>
              <span className="inline-flex items-center gap-1.5">
                <FileCode2 className="size-4" aria-hidden /> Ver o prompt montado
              </span>
              <ChevronDown className={cx('size-4 transition-transform', verPrompt && 'rotate-180')} aria-hidden />
            </button>
            {verPrompt && (
              <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-tinta p-3 font-mono text-xs text-papel">
                {montarPrompt(c) || '(vazio: nenhum bloco de prompt ligado)'}
              </pre>
            )}
          </div>

          {iaReal && (
            <div className="flex rounded-xl border-2 border-tinta p-1 text-sm font-semibold" role="radiogroup" aria-label="Onde testar">
              {(
                [
                  ['simulador', 'Simulador', FlaskConical],
                  ['real', 'IA de verdade', Sparkles],
                ] as const
              ).map(([v, t, I]) => (
                <button key={v} role="radio" aria-checked={modo === v} onClick={() => setModo(v)} className={cx('flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5', modo === v ? 'bg-tinta text-papel' : 'hover:bg-papel-2')}>
                  <I className="size-4" aria-hidden /> {t}
                </button>
              ))}
            </div>
          )}

          <Botao onClick={testar} disabled={rodando} variante="amarelo" className="h-12 text-base">
            {rodando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Play className="size-5" aria-hidden />}
            {rodando ? (modo === 'real' ? 'Consultando a IA…' : 'Testando…') : 'Testar com 8 chamados'}
          </Botao>
          {modo === 'real' && <p className="-mt-3 text-xs text-tinta-3">No modo real, a temperatura não é enviada (o provedor controla). O critério avalia a sua escolha.</p>}
          {erro && <p className="-mt-2 rounded-lg bg-coral-claro p-2 text-sm text-coral">{erro}</p>}
        </Cartao>

        {/* -------- Resultado -------- */}
        <div className="flex min-w-0 flex-col gap-5">
          <Fluxo c={c} />
          {rodando && !ex ? (
            <Cartao className="grid place-items-center p-16 text-tinta-2">
              <Loader2 className="size-8 animate-spin" aria-hidden />
            </Cartao>
          ) : !ex ? (
            <Cartao className="flex flex-col items-center gap-3 p-10 text-center">
              <Inbox className="size-10 text-tinta-3" aria-hidden />
              <h2 className="font-display text-xl font-bold">Nenhum teste ainda</h2>
              <p className="max-w-md text-tinta-2">
                O assistente começa com o mínimo: tarefa e formato JSON. Rode um teste assim mesmo para ver o que acontece. Errar aqui é o objetivo.
              </p>
            </Cartao>
          ) : (
            <Resultado ex={ex} c={c} desatualizado={mudou} rodando={rodando} />
          )}
          {m.tentativas.length > 1 && <Historico notas={m.tentativas.map((t) => t.nota)} />}
        </div>
      </div>
    </div>
  );
}

const icones: Record<ChaveBloco, typeof Bot> = {
  papel: User,
  tarefa: ListChecks,
  formato: FileCode2,
  lista: ListChecks,
  exemplos: Sparkles,
  mascarar: EyeOff,
  validar: ShieldCheck,
  revisao: User,
};

function GrupoBlocos({ titulo, sub, chaves, c, mudar }: { titulo: string; sub: string; chaves: ChaveBloco[]; c: Config; mudar: (p: Partial<Config>) => void }) {
  return (
    <div>
      <h2 className="font-display text-lg font-bold">{titulo}</h2>
      <p className="text-xs text-tinta-3">{sub}</p>
      <div className="mt-2 flex flex-col gap-2">
        {chaves.map((k) => {
          const b = blocos.find((x) => x.chave === k)!;
          const on = c[k];
          const I = icones[k];
          return (
            <button
              key={k}
              onClick={() => mudar({ [k]: !on } as Partial<Config>)}
              aria-pressed={on}
              className={cx(
                'flex items-center gap-3 rounded-xl border-2 border-tinta px-3 py-2.5 text-left transition-all',
                on ? 'bg-verde-claro shadow-carimbo-sm' : 'bg-cartao hover:bg-papel-2',
              )}
            >
              <I className={cx('size-5 shrink-0', on ? 'text-verde' : 'text-tinta-3')} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  {b.titulo}
                  <span className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-tinta-3">aula {b.aula}</span>
                </span>
                <span className="block text-xs text-tinta-2">{b.resumo}</span>
              </span>
              <span className={cx('h-6 w-10 shrink-0 rounded-full border-2 border-tinta p-0.5 transition-colors', on ? 'bg-verde' : 'bg-papel-2')}>
                <span className={cx('block size-4 rounded-full border border-tinta bg-cartao transition-transform', on && 'translate-x-4')} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Controle(p: { id: string; rotulo: string; valor: number; min: number; max: number; passo: number; aoMudar: (v: number) => void; dica: string; desativado?: boolean }) {
  return (
    <div className={cx(p.desativado && 'opacity-50')}>
      <div className="flex items-center justify-between text-sm font-semibold">
        <label htmlFor={p.id}>{p.rotulo}</label>
        <span className="rounded-lg border-2 border-tinta bg-cartao px-2 py-0.5 font-mono text-xs">{fmtConf(p.valor)}</span>
      </div>
      <input
        id={p.id}
        type="range"
        min={p.min}
        max={p.max}
        step={p.passo}
        value={p.valor}
        disabled={p.desativado}
        onChange={(e) => p.aoMudar(Number(e.target.value))}
        className="mt-2 w-full accent-[#0c5b47]"
      />
      <p className="text-xs text-tinta-3">{p.dica}</p>
    </div>
  );
}

function Fluxo({ c }: { c: Config }) {
  const etapas = [
    { t: 'Chamado', on: true, I: Inbox, fixo: true },
    { t: 'Mascarar', on: c.mascarar, I: EyeOff },
    { t: 'Modelo', on: true, I: Cpu, fixo: true },
    { t: 'Validar', on: c.validar, I: ShieldCheck },
    { t: 'Revisão', on: c.revisao, I: User },
    { t: 'Fila', on: true, I: ListChecks, fixo: true },
  ];
  return (
    <div className="overflow-x-auto rounded-2xl border-2 border-tinta bg-tinta p-4" aria-label="Fluxo do seu assistente">
      <ol className="flex min-w-max items-center gap-1.5">
        {etapas.map((e, i) => (
          <li key={e.t} className="flex items-center gap-1.5">
            <span
              className={cx(
                'flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1.5 text-xs font-bold',
                e.fixo ? 'border-papel bg-papel text-tinta' : e.on ? 'border-amarelo bg-amarelo text-tinta' : 'border-dashed border-papel/40 text-papel/50 line-through',
              )}
            >
              <e.I className="size-3.5" aria-hidden /> {e.t}
            </span>
            {i < etapas.length - 1 && <ArrowRight className="size-3.5 text-papel/60" aria-hidden />}
          </li>
        ))}
      </ol>
    </div>
  );
}

const visualDestino: Record<Destino, { t: string; cls: string }> = {
  automatico: { t: 'Automático', cls: 'bg-verde-claro text-verde' },
  revisao: { t: 'Revisão humana', cls: 'bg-azul-claro text-azul' },
  quebrou: { t: 'Quebrou o sistema', cls: 'bg-coral text-white' },
  invalido: { t: 'Valor inválido', cls: 'bg-coral text-white' },
};

function Resultado({ ex, c, desatualizado, rodando }: { ex: Execucao; c: Config; desatualizado: boolean; rodando: boolean }) {
  const ok = ex.criterios.filter((k) => k.ok).length;
  const corNota = ex.nota === 10 ? 'text-verde' : ex.nota >= 7 ? 'text-[#8a6100]' : 'text-coral';
  return (
    <div className={cx('flex flex-col gap-5 transition-opacity', rodando && 'opacity-50')}>
      <Cartao className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-4 border-b-2 border-tinta p-5">
          <motion.div key={ex.nota + ex.casos.map((x) => x.bruto).join()} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cx('font-display text-6xl font-extrabold', corNota)}>
            {ex.nota.toLocaleString('pt-BR')}
          </motion.div>
          <div className="flex-1">
            <p className="font-display text-lg font-bold">
              {ok} de {ex.criterios.length} critérios
            </p>
            <p className="text-sm text-tinta-2">
              {ex.nota === 10 ? 'Seu assistente está pronto para uso supervisionado.' : 'Leia o que falhou e use o tutor se travar.'}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <Etiqueta cor={ex.modo === 'real' ? 'amarelo' : 'cinza'}>{ex.modo === 'real' ? 'IA de verdade' : 'Simulador'}</Etiqueta>
            {desatualizado && <Etiqueta cor="azul">Você mudou blocos: teste de novo</Etiqueta>}
          </div>
        </div>
        <ul className="divide-y-2 divide-linha">
          {ex.criterios.map((k) => (
            <li key={k.id} className="flex items-start gap-3 px-5 py-3">
              <span className={cx('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', k.ok ? 'bg-verde text-white' : 'bg-coral text-white')}>
                {k.ok ? <Check className="size-4" aria-label="Passou" /> : <X className="size-4" aria-label="Falhou" />}
              </span>
              <div>
                <p className="font-semibold">{k.titulo}</p>
                <p className="text-sm text-tinta-2">{k.detalhe}</p>
              </div>
            </li>
          ))}
        </ul>
      </Cartao>

      <Tutor ex={ex} />

      <Cartao className="p-5">
        <h2 className="font-display text-lg font-bold">Chamado por chamado</h2>
        <div className="mt-3 flex flex-col gap-3">
          <AnimatePresence initial>
            {ex.casos.map((r, i) => {
              const v = visualDestino[r.destino];
              const errado = r.correto === false || r.destino === 'quebrou' || r.destino === 'invalido' || (r.destino === 'automatico' && r.correto === null);
              return (
                <motion.div
                  key={r.id + r.bruto + r.destino}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className={cx('rounded-xl border-2 p-3', errado ? 'border-coral bg-coral-claro/40' : 'border-linha bg-papel/60')}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold">{r.id}</span>
                    <span className={cx('rounded-full px-2 py-0.5 text-xs font-bold', v.cls)}>{v.t}</span>
                    {r.destino === 'automatico' && r.correto === true && <Check className="size-4 text-verde" aria-label="correto" />}
                    {r.vazouDado && <span className="rounded-full bg-coral px-2 py-0.5 text-xs font-bold text-white">Dado pessoal enviado</span>}
                    {r.confianca !== undefined && <span className="ml-auto font-mono text-xs text-tinta-3">confiança {fmtConf(r.confianca)}</span>}
                  </div>
                  <p className="mt-1.5 text-sm">
                    {c.mascarar && r.textoEnviado !== r.textoOriginal ? <span className="font-mono text-[13px]">{r.textoEnviado}</span> : r.textoOriginal}
                  </p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-tinta px-3 py-2 font-mono text-xs text-papel">{r.bruto || '(vazio)'}</pre>
                  <p className="mt-1.5 text-xs font-medium text-tinta-2">{r.motivo}</p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </Cartao>
    </div>
  );
}

function Tutor({ ex }: { ex: Execucao }) {
  const { estado, atualizarMissao } = useEstado();
  const falha = ex.criterios.find((k) => !k.ok);
  if (!falha) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border-2 border-tinta bg-verde p-5 text-white">
        <Bot className="size-8 shrink-0 text-amarelo" aria-hidden />
        <p>
          <strong>Tutor:</strong> Todos os critérios passaram. Antes de comemorar: qual destes 8 chamados você ainda não confiaria à IA sem supervisão? Leve
          essa resposta para o diário.
        </p>
      </div>
    );
  }
  const d = dicas[falha.id];
  const nivel = estado.missao.dicas[falha.id] ?? 0;
  const textos = [d.pergunta, d.pista, d.concreta];
  const rotulos = ['Pergunta', 'Pista', 'Indicação'];
  return (
    <div className="rounded-2xl border-2 border-tinta bg-amarelo-claro p-5">
      <div className="flex items-start gap-3">
        <Bot className="mt-0.5 size-7 shrink-0" aria-hidden />
        <div className="flex-1">
          <p className="font-display text-lg font-bold">Tutor · {falha.titulo}</p>
          <p className="text-sm text-tinta-2">O tutor não entrega a resposta. Ele dá uma dica por vez, da mais aberta à mais direta.</p>
          <ol className="mt-3 flex flex-col gap-2">
            {textos.slice(0, nivel).map((t, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border-2 border-tinta bg-cartao p-3 text-[15px]">
                <span className="mr-2 text-xs font-bold uppercase tracking-wider text-tinta-3">
                  Nível {i + 1} · {rotulos[i]}
                </span>
                <br />
                {t}
              </motion.li>
            ))}
          </ol>
          {nivel < 3 && (
            <Botao variante="secundario" className="mt-3 py-2 text-sm" onClick={() => atualizarMissao((mm) => ({ dicas: { ...mm.dicas, [falha.id]: nivel + 1 } }))}>
              <MessageCircleQuestion className="size-4" aria-hidden /> {nivel === 0 ? 'Pedir uma dica' : `Pedir dica nível ${nivel + 1}`}
            </Botao>
          )}
        </div>
      </div>
    </div>
  );
}

function Historico({ notas }: { notas: number[] }) {
  const ultimas = notas.slice(-12);
  return (
    <Cartao className="p-5">
      <h2 className="font-display text-lg font-bold">Sua evolução</h2>
      <div className="mt-3 flex h-28 items-end gap-2" role="img" aria-label={`Notas das tentativas: ${ultimas.join(', ')}`}>
        {ultimas.map((n, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <span className="font-mono text-[11px] text-tinta-2">{n.toLocaleString('pt-BR')}</span>
            <div className={cx('w-full rounded-t-md border-2 border-b-0 border-tinta', n === 10 ? 'bg-verde' : n >= 7 ? 'bg-amarelo' : 'bg-coral')} style={{ height: `${Math.max(6, n * 8)}px` }} />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-tinta-3">Cada barra é um teste. Iterar é o método, não um sinal de fracasso.</p>
    </Cartao>
  );
}
