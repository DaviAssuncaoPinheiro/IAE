import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Braces, FileCode2, FileText, Lightbulb, Loader2, Play, SendHorizontal, ShieldCheck, Terminal, Upload } from 'lucide-react';
import CodeEditor from '../../components/CodeEditor';
import { Barra, Modal } from '../../components/ui';
import { useDemo, fmt, type MensagemTutor } from '../../lib/store';
import {
  dicas, jsonExecucao, pedeResposta, respostaGenerica, respostaRecusa, saidaExecucao, TOKENS_POR_DICA, TOKENS_POR_EXECUCAO, type LinhaConsole,
} from '../../data/desafio';

const corLinha: Record<LinhaConsole['tipo'], string> = {
  info: 'text-[#8A919C]', ok: 'text-[#8FD6B4]', warn: 'text-[#F6C453]', erro: 'text-[#F59E8B]', saida: 'text-[#E6E1D6]',
};

function Tutor() {
  const { estado, atualizar } = useDemo();
  const [texto, setTexto] = useState('');
  const [digitando, setDigitando] = useState(false);
  const fim = useRef<HTMLDivElement>(null);
  const reveladas = estado.dicasReveladas;
  const proxima = dicas[reveladas];
  const executou = estado.execucoes > 0;

  useEffect(() => { fim.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [estado.mensagens.length, digitando]);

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

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const t = texto.trim();
    if (!t) return;
    setTexto('');
    atualizar((s) => ({ mensagens: [...s.mensagens, { id: String(Date.now()), autor: 'aluno', texto: t }] }));
    responder(pedeResposta(t) ? { autor: 'tutor', texto: respostaRecusa, recusa: true } : { autor: 'tutor', texto: respostaGenerica });
  };

  return (
    <section aria-labelledby="tutor-h" className="card flex h-full max-h-[calc(100vh-92px)] min-h-[560px] flex-col overflow-hidden xl:sticky xl:top-[76px]">
      <div className="border-b border-line px-5 pb-3.5 pt-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-tutor text-white"><Lightbulb className="h-[18px] w-[18px]" aria-hidden /></span>
          <div className="flex-1">
            <h2 id="tutor-h" className="font-sans text-[15px] font-semibold">Tutor</h2>
            <p className="text-xs text-ink-3">Sem código pronto · ~{TOKENS_POR_DICA} tokens por dica</p>
          </div>
        </div>
        <ol className="mt-3 grid grid-cols-3 gap-1.5" aria-label={`Dicas reveladas: ${reveladas} de 3`}>
          {dicas.map((d) => {
            const on = d.nivel <= reveladas;
            return (
              <li key={d.nivel} className={`rounded-lg px-2 py-1.5 text-center transition-colors ${on ? 'bg-tutor-soft text-tutor-ink' : 'bg-paper text-ink-3'}`}>
                <span className="block font-mono text-[10px] uppercase tracking-wider">Nível {d.nivel}</span>
                <span className="block text-[12px] font-semibold leading-tight">{d.rotulo.split(' ')[0]}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="scroll-thin flex-1 space-y-2.5 overflow-y-auto bg-paper/50 px-3.5 py-3.5" aria-live="polite">
        {estado.mensagens.length === 0 && (
          <div className="rounded-xl border border-dashed border-line-strong bg-white/70 p-4 text-[13.5px] leading-relaxed text-ink-2">
            {executou
              ? 'Travou em algum ponto? Peça uma dica. Elas começam com uma pergunta e ficam mais concretas a cada nível.'
              : 'Execute o código primeiro: o tutor usa a saída da execução para orientar as dicas.'}
          </div>
        )}
        {estado.mensagens.map((m) =>
          m.autor === 'aluno' ? (
            <div key={m.id} className="ml-8 rounded-2xl rounded-br-md bg-ink-900 px-3.5 py-2 text-[13.5px] leading-snug text-white animate-pop">{m.texto}</div>
          ) : (
            <div key={m.id} className={`mr-2 rounded-2xl rounded-bl-md border bg-white px-3.5 py-2.5 text-[13.5px] leading-[1.55] text-ink-2 shadow-card animate-pop ${m.recusa ? 'border-marker/60' : 'border-tutor/20'}`}>
              {m.nivel && (
                <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-tutor-soft px-2 py-0.5 text-[11.5px] font-semibold text-tutor-ink">
                  Nível {m.nivel} · {m.rotulo}
                </span>
              )}
              {m.recusa && (
                <span className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-marker-soft px-2 py-0.5 text-[11.5px] font-semibold text-marker-ink">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Sem respostas prontas
                </span>
              )}
              <p>{m.texto}</p>
            </div>
          ),
        )}
        {digitando && (
          <div className="mr-auto inline-flex gap-1 rounded-2xl rounded-bl-md border border-tutor/20 bg-white px-3.5 py-3" aria-label="Tutor digitando">
            {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 rounded-full bg-tutor animate-blink" style={{ animationDelay: `${i * 160}ms` }} />)}
          </div>
        )}
        <div ref={fim} />
      </div>

      <div className="space-y-2.5 border-t border-line p-3.5">
        <button onClick={pedirDica} disabled={!proxima || !executou || digitando} className="btn w-full border border-tutor/30 bg-tutor-soft text-tutor-ink hover:bg-[#E0DAF8] disabled:border-line disabled:bg-paper disabled:text-ink-3">
          <Lightbulb className="h-4 w-4" aria-hidden />
          {proxima ? `Pedir dica nível ${proxima.nivel} · ${proxima.rotulo.toLowerCase()}` : 'Todas as dicas reveladas'}
        </button>
        <form onSubmit={enviar} className="flex gap-2">
          <label htmlFor="pergunta" className="sr-only">Pergunte ao tutor</label>
          <input id="pergunta" className="field py-2 text-[14px]" placeholder="Pergunte ao tutor…" value={texto} onChange={(e) => setTexto(e.target.value)} />
          <button type="submit" className="btn-primary h-[42px] w-[42px] shrink-0 bg-tutor px-0 hover:bg-tutor-ink" aria-label="Enviar pergunta" disabled={!texto.trim() || digitando}><SendHorizontal className="h-4 w-4" /></button>
        </form>
      </div>
    </section>
  );
}

export default function Ambiente() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [aba, setAba] = useState<'codigo' | 'spec'>('codigo');
  const [saida, setSaida] = useState<'console' | 'json'>('console');
  const [linhas, setLinhas] = useState<LinhaConsole[]>(estado.execucoes > 0 ? saidaExecucao : []);
  const [rodando, setRodando] = useState(false);
  const [confirmar, setConfirmar] = useState(false);
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);

  const executar = () => {
    if (rodando) return;
    setRodando(true);
    setLinhas([]);
    setSaida('console');
    saidaExecucao.forEach((l, i) => {
      window.setTimeout(() => {
        setLinhas((ls) => [...ls, l]);
        if (i === saidaExecucao.length - 1) {
          setRodando(false);
          atualizar((e) => ({ execucoes: e.execucoes + 1, tokensUsados: e.tokensUsados + TOKENS_POR_EXECUCAO }));
        }
      }, 260 + i * 230);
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
    mostrarToast('Entrega enviada. Testes automáticos concluídos.');
    navegar('/estudante/desafio/resultado');
  };

  const s = estado.especificacao;

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-5">
        <section aria-label="Editor de código" className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-white px-3 py-2">
            <div role="tablist" aria-label="Arquivos" className="flex gap-1">
              <button role="tab" aria-selected={aba === 'codigo'} onClick={() => setAba('codigo')} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-[13px] ${aba === 'codigo' ? 'bg-sunken font-medium text-ink' : 'text-ink-3 hover:text-ink'}`}><FileCode2 className="h-4 w-4" aria-hidden /> triagem.py</button>
              <button role="tab" aria-selected={aba === 'spec'} onClick={() => setAba('spec')} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 font-mono text-[13px] ${aba === 'spec' ? 'bg-sunken font-medium text-ink' : 'text-ink-3 hover:text-ink'}`}><FileText className="h-4 w-4" aria-hidden /> especificacao.md</button>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden text-xs text-ink-3 2xl:inline">≈ {fmt(TOKENS_POR_EXECUCAO)} tokens por execução</span>
              <button onClick={executar} disabled={rodando} className="btn-primary btn-sm" aria-keyshortcuts="Control+Enter">
                {rodando ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Play className="h-4 w-4 fill-current" aria-hidden />}
                {rodando ? 'Executando…' : 'Executar'}
              </button>
              <button onClick={() => setConfirmar(true)} disabled={estado.execucoes === 0 || rodando} className="btn-secondary btn-sm" title={estado.execucoes === 0 ? 'Execute ao menos uma vez antes de enviar' : undefined}>
                <Upload className="h-4 w-4" aria-hidden /> Enviar entrega
              </button>
            </div>
          </div>
          {aba === 'codigo' ? (
            <CodeEditor valor={estado.codigo} aoMudar={(v) => atualizar({ codigo: v })} rotulo="Código do arquivo triagem.py" destaqueLinha={estado.dicasReveladas >= 3 ? 24 : undefined} />
          ) : (
            <div className="max-h-[384px] min-h-[300px] space-y-4 overflow-auto bg-paper/60 p-6 text-[14px] leading-relaxed">
              <p className="eyebrow">Especificação enviada · somente leitura</p>
              <div><p className="font-semibold">Objetivo</p><p className="text-ink-2">{s.objetivo}</p></div>
              <div><p className="font-semibold">Entradas</p><p className="text-ink-2">{s.entradas}</p></div>
              <div><p className="font-semibold">Saídas</p><p className="font-mono text-[13px] text-ink-2">{s.saidas}</p></div>
              <div><p className="font-semibold">Critérios de aceitação</p><ul className="list-disc pl-5 text-ink-2">{s.criterios.filter(Boolean).map((c) => <li key={c}>{c}</li>)}</ul></div>
              <div><p className="font-semibold">Uso da IA</p><p className="text-ink-2">{s.usoIA}</p></div>
            </div>
          )}
        </section>

        <section aria-label="Saída da execução" className="overflow-hidden rounded-card bg-ink-900 shadow-card ring-1 ring-ink-700">
          <div className="flex items-center gap-1 border-b border-white/10 px-3 py-2">
            {([['console', 'Console', Terminal], ['json', 'Saída JSON', Braces]] as const).map(([id, rot, Ic]) => (
              <button key={id} onClick={() => setSaida(id)} aria-pressed={saida === id} className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium ${saida === id ? 'bg-white/10 text-white' : 'text-[#8A919C] hover:text-white'}`}>
                <Ic className="h-4 w-4" aria-hidden /> {rot}
              </button>
            ))}
            <span className="ml-auto font-mono text-2xs uppercase text-[#8A919C]">sandbox · rede bloqueada</span>
          </div>
          <div className="scroll-dark h-[184px] overflow-auto px-5 py-3.5 font-mono text-[13px] leading-6" role="log" aria-live="polite">
            {linhas.length === 0 && !rodando && <p className="text-[#8A919C]">Nenhuma execução ainda. Clique em Executar ou use Ctrl + Enter.</p>}
            {saida === 'console'
              ? linhas.map((l, i) => <div key={i} className={`${corLinha[l.tipo]} animate-fade whitespace-pre`}>{l.texto}</div>)
              : linhas.length > 0 && <pre className="whitespace-pre text-[#E6E1D6]">{jsonExecucao}</pre>}
            {rodando && <span className="inline-block h-4 w-2 translate-y-0.5 bg-marker animate-blink" aria-hidden />}
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 px-5 py-3 text-[13px] text-[#BDB8AC]">
            <span>Última execução: <strong className="font-semibold text-white">{estado.execucoes > 0 ? `${fmt(TOKENS_POR_EXECUCAO)} tokens` : '—'}</strong></span>
            <span>Execuções: <strong className="font-semibold text-white">{estado.execucoes}</strong></span>
            <div className="flex min-w-[220px] flex-1 items-center gap-3">
              <span className="whitespace-nowrap">Cota: <strong className="font-semibold text-white">{fmt(restante)}</strong> de {fmt(limite)}</span>
              <Barra valor={estado.tokensUsados / limite} cor="bg-marker" trilho="bg-white/10" altura="h-1.5" rotulo="Uso da cota individual" />
            </div>
          </div>
        </section>
      </div>

      <Tutor />

      <Modal aberto={confirmar} aoFechar={() => setConfirmar(false)} titulo="Enviar entrega?" descricao="Os testes automáticos vão rodar nos 20 chamados do conjunto de avaliação.">
        <div className="space-y-3 px-6 py-5 text-[14.5px] text-ink-2">
          <p>Depois do envio você vê o resultado e registra o <strong className="text-ink">diário de decisões</strong>. A entrega só é finalizada quando o diário estiver completo.</p>
          <p className="rounded-lg bg-paper p-3 text-[13px]">Execuções: {estado.execucoes} · Dicas usadas: {estado.dicasReveladas} de 3 · Tokens restantes: {fmt(restante)}</p>
        </div>
        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button className="btn-secondary" onClick={() => setConfirmar(false)}>Continuar editando</button>
          <button className="btn-primary" onClick={enviarEntrega}><Upload className="h-4 w-4" aria-hidden /> Enviar e rodar testes</button>
        </div>
      </Modal>
    </div>
  );
}
