import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenText, Check, ChevronRight, CircleCheck, CircleX, Clock, ShieldCheck } from 'lucide-react';
import { Barra, Termo } from '../../components/ui';
import { useDemo } from '../../lib/store';
import { glossario, moduloAtual } from '../../data/trilhas';

const T = ({ k, children }: { k: keyof typeof glossario | string; children: ReactNode }) => (
  <Termo termo={k} definicao={glossario[k]}>{children}</Termo>
);

const alternativas = [
  { id: 'a', texto: 'Aumentar a temperatura para o modelo “pensar” melhor.', certa: false, explica: 'Temperatura alta deixa a saída mais variada, o oposto do que um contrato precisa.' },
  { id: 'b', texto: 'Conferir os campos contra o schema e tratar o que não bater.', certa: true, explica: 'Isso. O prompt pede, mas é o seu código que garante o contrato.' },
  { id: 'c', texto: 'Pedir no prompt, em letras maiúsculas, para nunca errar.', certa: false, explica: 'Reforçar a instrução ajuda pouco: o modelo continua podendo errar.' },
];

export default function Modulo() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [resposta, setResposta] = useState<string | null>(null);
  const lidas = new Set(estado.secoesLidas);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((en) => {
          if (en.isIntersecting) {
            const id = en.target.id;
            atualizar((e) => (e.secoesLidas.includes(id) ? {} : { secoesLidas: [...e.secoesLidas, id] }));
          }
        });
      },
      { rootMargin: '0px 0px -55% 0px' },
    );
    moduloAtual.secoes.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [atualizar]);

  const progresso = estado.moduloConcluido ? 1 : lidas.size / moduloAtual.secoes.length;
  const concluir = () => {
    atualizar({ moduloConcluido: true, secoesLidas: moduloAtual.secoes.map((s) => s.id) });
    mostrarToast('Módulo concluído. Progresso salvo.');
  };

  return (
    <div>
      <nav aria-label="Caminho" className="flex flex-wrap items-center gap-1.5 text-[13px] text-ink-3">
        <Link to="/estudante" className="hover:text-ink">Início</Link><ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span>Trilha 2 · Aplicações com APIs de IA</span><ChevronRight className="h-3.5 w-3.5" aria-hidden />
        <span className="text-ink-2">Módulo {moduloAtual.ordem} de {moduloAtual.totalTrilha}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_260px]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="eyebrow">Neste módulo</p>
            <ol className="mt-3 space-y-1">
              {moduloAtual.secoes.map((s, i) => {
                const ok = lidas.has(s.id) || estado.moduloConcluido;
                return (
                  <li key={s.id}>
                    <a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[14px] text-ink-2 hover:bg-sunken hover:text-ink">
                      <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold ${ok ? 'bg-brand text-white' : 'border border-line-strong text-ink-3'}`}>{ok ? <Check className="h-3 w-3" aria-label="lida" /> : i + 1}</span>
                      {s.titulo}
                    </a>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 rounded-xl bg-white p-4 shadow-card ring-1 ring-line">
              <div className="flex items-center justify-between text-[13px]"><span className="font-semibold">Seu progresso</span><span className="font-mono text-ink-3">{Math.round(progresso * 100)}%</span></div>
              <div className="mt-2"><Barra valor={progresso} altura="h-1.5" rotulo="Progresso no módulo" /></div>
              <p className="mt-2 text-xs text-ink-3">Salvo a cada seção. Pode parar e voltar depois.</p>
            </div>
          </div>
        </aside>

        <article className="min-w-0 max-w-[70ch]">
          <p className="eyebrow">Módulo 0{moduloAtual.ordem} · Leitura guiada</p>
          <h1 className="mt-2 text-[34px] font-bold leading-[1.1] sm:text-[40px]">{moduloAtual.titulo}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-[13px]">
            <span className="chip bg-white text-ink-2 ring-1 ring-line"><Clock className="h-3.5 w-3.5" aria-hidden /> {moduloAtual.duracaoMin} min</span>
            <span className="chip bg-white text-ink-2 ring-1 ring-line"><BookOpenText className="h-3.5 w-3.5" aria-hidden /> 4 seções + checagem</span>
            <span className="chip bg-tutor-soft text-tutor-ink">Prepara para: Triagem de chamados</span>
          </div>

          <div className="mt-8 space-y-10 text-[16.5px] leading-[1.75] text-ink-2 [&_h2]:mb-3 [&_h2]:text-[24px] [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:text-ink [&_h2]:scroll-mt-24 [&_strong]:text-ink">
            <section id="por-que" className="scroll-mt-24">
              <h2>Por que texto livre não basta</h2>
              <p>Quando outro sistema vai consumir a resposta de um modelo, “quase certo” é o mesmo que errado. Um campo com nome diferente, um valor que ninguém previu ou um parágrafo de cortesia antes do JSON quebram a integração em produção.</p>
              <p className="mt-4">O modelo processa e devolve <T k="Token">tokens</T>, não objetos. Ele não sabe que existe um banco de dados esperando a resposta. Quem sabe é você, e por isso o formato precisa ser combinado e conferido.</p>
            </section>

            <section id="contrato" className="scroll-mt-24">
              <h2>O contrato: JSON Schema</h2>
              <p>Antes de escrever o prompt, defina o contrato da saída com um <T k="JSON Schema">JSON Schema</T>. Ele diz quais campos existem, de que tipo são e quais valores são aceitos.</p>
              <pre className="scroll-dark mt-5 overflow-x-auto rounded-xl bg-ink-900 p-5 font-mono text-[13px] leading-6 text-[#E6E1D6]"><code>{`{
  "type": "object",
  "required": ["categoria", "prioridade"],
  "properties": {
    "categoria": {
      "enum": ["acesso", "financeiro", "técnico", "comercial", "outros"]
    },
    "prioridade": { "enum": ["baixa", "média", "alta", "crítica"] },
    "confianca":  { "type": "number", "minimum": 0, "maximum": 1 }
  }
}`}</code></pre>
            </section>

            <section id="prompt" className="scroll-mt-24">
              <h2>Prompt de sistema e exemplos</h2>
              <p>O <T k="Prompt de sistema">prompt de sistema</T> descreve o papel do modelo e repete o formato esperado. Dois ou três exemplos de entrada e saída, a técnica <T k="Few-shot">few-shot</T>, costumam reduzir bastante os desvios.</p>
              <p className="mt-4">Para classificação, use <T k="Temperatura">temperatura</T> 0: você quer a mesma resposta para o mesmo chamado, não criatividade.</p>
            </section>

            <section id="validar" className="scroll-mt-24">
              <h2>Validar antes de confiar</h2>
              <p>Mesmo com tudo isso, o modelo pode inventar um valor plausível e fora do combinado. É uma forma de <T k="Alucinação">alucinação</T>. O prompt pede; <strong>quem garante o contrato é o seu código</strong>.</p>
              <div className="mt-5 flex gap-4 rounded-xl border border-brand/25 bg-brand-soft/60 p-5 text-[15px] leading-relaxed">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                <div>
                  <p className="font-semibold text-brand-ink">Uso crítico</p>
                  <p className="mt-1 text-ink-2">Decida, antes de implementar, o que acontece quando a validação falha: tentar de novo, usar um valor padrão seguro ou mandar para uma pessoa revisar. Essa decisão vai para o seu diário.</p>
                </div>
              </div>
            </section>

            <section id="checagem" className="scroll-mt-24">
              <h2>Checagem rápida</h2>
              <fieldset className="card p-5">
                <legend className="sr-only">Pergunta de checagem</legend>
                <p className="text-[16px] font-semibold text-ink">O modelo devolveu <code className="rounded bg-sunken px-1.5 py-0.5 font-mono text-[14px]">"prioridade": "urgentíssima"</code>. Qual é a melhor reação do seu sistema?</p>
                <div className="mt-4 space-y-2">
                  {alternativas.map((a) => {
                    const marcada = resposta === a.id;
                    const estilo = marcada ? (a.certa ? 'border-ok bg-ok-soft/60' : 'border-bad bg-bad-soft/60') : 'border-line-strong hover:border-ink-3 hover:bg-paper';
                    return (
                      <label key={a.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-[15px] leading-snug transition-colors ${estilo}`}>
                        <input type="radio" name="checagem" className="mt-0.5 h-4 w-4 accent-brand" checked={marcada} onChange={() => setResposta(a.id)} />
                        <span className="flex-1">
                          <span className="text-ink">{a.texto}</span>
                          {marcada && (
                            <span className={`mt-1.5 flex items-center gap-1.5 text-[13.5px] font-medium ${a.certa ? 'text-ok' : 'text-bad'}`} role="status">
                              {a.certa ? <CircleCheck className="h-4 w-4" aria-hidden /> : <CircleX className="h-4 w-4" aria-hidden />} {a.explica}
                            </span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </section>
          </div>

          <div className="mt-10 flex flex-col gap-4 rounded-card border border-line bg-white p-5 sm:flex-row sm:items-center">
            {estado.moduloConcluido ? (
              <>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ok-soft text-ok"><Check className="h-5 w-5" aria-hidden /></span>
                <p className="flex-1 text-[15px]"><strong>Módulo concluído.</strong> <span className="text-ink-2">Agora aplique no desafio de triagem.</span></p>
                <button onClick={() => navegar('/estudante/desafio/especificacao')} className="btn-primary">Ir para o desafio <ArrowRight className="h-4 w-4" aria-hidden /></button>
              </>
            ) : (
              <>
                <p className="flex-1 text-[15px] text-ink-2">Terminou a leitura e a checagem? Marque para liberar o próximo módulo.</p>
                <button onClick={concluir} className="btn-primary"><Check className="h-4 w-4" aria-hidden /> Marcar como concluído</button>
              </>
            )}
          </div>
        </article>

        <aside className="hidden xl:block">
          <div className="sticky top-24 card p-5">
            <p className="eyebrow">Glossário do módulo</p>
            <dl className="mt-3 space-y-3.5">
              {Object.entries(glossario).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[14px] font-semibold text-ink">{k}</dt>
                  <dd className="mt-0.5 line-clamp-3 text-[13px] leading-snug text-ink-3">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
