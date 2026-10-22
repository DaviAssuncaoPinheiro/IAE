import { useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarClock, Check, Clock, Lightbulb, Lock, Send, Users } from 'lucide-react';
import { useDemo } from '../../lib/store';
import { catalogoDesafios } from '../../data/turmas';

const HOJE = '2026-10-22';

function somarDias(dias: number) {
  const d = new Date(`${HOJE}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function dataLonga(data: string, hora: string) {
  if (!data) return '—';
  const d = new Date(`${data}T${hora || '23:59'}:00`);
  return `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}, ${hora}`;
}

function Passo({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <fieldset className="card p-6">
      <legend className="sr-only">{titulo}</legend>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-ink font-mono text-xs font-bold text-white">{n}</span>
        <h2 className="font-sans text-[16px] font-semibold" aria-hidden>{titulo}</h2>
      </div>
      {children}
    </fieldset>
  );
}

const radioCard = 'relative cursor-pointer rounded-xl border p-4 transition-all has-[:focus-visible]:outline has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand';

export default function Atribuir() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const loc = useLocation() as { state?: { turmaId?: string } };
  const [turmaId, setTurmaId] = useState(loc.state?.turmaId ?? 'pi-2');
  const [desafioId, setDesafioId] = useState('triagem-chamados');
  const [data, setData] = useState('2026-11-07');
  const [hora, setHora] = useState('23:59');
  const [nivel, setNivel] = useState<1 | 2 | 3>(3);
  const [diario, setDiario] = useState(true);
  const turma = estado.turmas.find((t) => t.id === turmaId)!;
  const desafio = catalogoDesafios.find((d) => d.id === desafioId)!;
  const dataInvalida = !data || data <= HOJE;
  const jaAtribuido = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === desafioId);

  const atribuir = (e: FormEvent) => {
    e.preventDefault();
    if (dataInvalida || jaAtribuido) return;
    atualizar((s) => ({
      atribuicoes: [...s.atribuicoes, { id: `at-${Date.now()}`, turmaId, desafioId, prazo: `${data}T${hora}`, nivelMaximoDica: nivel }],
      turmas: s.turmas.map((t) => (t.id === turmaId ? { ...t, desafiosAtivos: t.desafiosAtivos + 1 } : t)),
    }));
    mostrarToast(`Desafio atribuído a ${turma.estudantes} estudantes`);
    navegar('/professor/painel');
  };

  return (
    <form onSubmit={atribuir} className="space-y-6" noValidate>
      <header>
        <p className="eyebrow">Atribuição</p>
        <h1 className="mt-2 text-[34px] font-bold leading-tight">Atribuir desafio</h1>
        <p className="mt-1 text-ink-2">Escolha a turma, o desafio e o prazo. Os estudantes são avisados na hora.</p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <Passo n={1} titulo="Turma">
            <div className="grid gap-3 md:grid-cols-3">
              {estado.turmas.map((t) => (
                <label key={t.id} className={`${radioCard} ${turmaId === t.id ? 'border-brand bg-brand-soft/50 shadow-[0_0_0_1px_#0E5E57]' : 'border-line-strong hover:border-ink-3'}`}>
                  <input type="radio" name="turma" className="sr-only" checked={turmaId === t.id} onChange={() => setTurmaId(t.id)} />
                  <span className="block text-[14.5px] font-semibold leading-snug">{t.nome}</span>
                  <span className="mt-1 flex items-center gap-1.5 text-[13px] text-ink-3"><Users className="h-3.5 w-3.5" aria-hidden /> {t.estudantes} estudantes · {t.turno}</span>
                </label>
              ))}
            </div>
          </Passo>

          <Passo n={2} titulo="Desafio">
            <div className="space-y-2.5">
              {catalogoDesafios.map((d) => {
                const sel = desafioId === d.id;
                const ativo = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === d.id);
                return (
                  <label key={d.id} className={`${radioCard} flex gap-4 ${sel ? 'border-brand bg-brand-soft/50 shadow-[0_0_0_1px_#0E5E57]' : 'border-line-strong hover:border-ink-3'}`}>
                    <input type="radio" name="desafio" className="sr-only" checked={sel} onChange={() => setDesafioId(d.id)} />
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${sel ? 'border-brand bg-brand' : 'border-line-strong bg-white'}`} aria-hidden>{sel && <span className="h-1.5 w-1.5 rounded-full bg-white" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="text-[15px] font-semibold">{d.titulo}</span>
                        {ativo && <span className="chip bg-marker-soft text-marker-ink">Já atribuído a esta turma</span>}
                      </span>
                      <span className="mt-0.5 block text-[13.5px] text-ink-2">{d.descricao}</span>
                      <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-3">
                        <span>{d.trilha}</span><span>Bloom: {d.bloom}</span><span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" aria-hidden />{d.duracao}</span>
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </Passo>

          <Passo n={3} titulo="Prazo e regras">
            <div className="grid gap-4 md:grid-cols-[1fr_160px]">
              <div>
                <label htmlFor="data" className="label">Data de entrega</label>
                <input id="data" type="date" min={somarDias(1)} className={`field ${dataInvalida ? 'border-bad' : ''}`} value={data} onChange={(e) => setData(e.target.value)} aria-invalid={dataInvalida} aria-describedby="data-ajuda" />
              </div>
              <div>
                <label htmlFor="hora" className="label">Horário</label>
                <input id="hora" type="time" className="field" value={hora} onChange={(e) => setHora(e.target.value)} />
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2" id="data-ajuda">
              {dataInvalida ? <p className="text-[13px] font-semibold text-bad">Escolha uma data a partir de amanhã.</p> : <span className="text-[13px] text-ink-3">Atalhos:</span>}
              {[['+7 dias', 7], ['+14 dias', 14], ['+21 dias', 21]].map(([r, d]) => (
                <button key={r} type="button" onClick={() => setData(somarDias(d as number))} className="rounded-full border border-line-strong px-2.5 py-0.5 text-[12.5px] font-medium text-ink-2 hover:border-ink-3 hover:text-ink">{r}</button>
              ))}
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div>
                <p className="label flex items-center gap-1.5"><Lightbulb className="h-4 w-4 text-tutor" aria-hidden /> Nível máximo de dica do tutor</p>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-sunken p-1" role="radiogroup" aria-label="Nível máximo de dica">
                  {([1, 2, 3] as const).map((n) => (
                    <label key={n} className={`cursor-pointer rounded-lg py-2 text-center text-[13px] font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${nivel === n ? 'bg-white text-ink shadow-card' : 'text-ink-2 hover:text-ink'}`}>
                      <input type="radio" name="nivel" className="sr-only" checked={nivel === n} onChange={() => setNivel(n)} />
                      Nível {n}
                    </label>
                  ))}
                </div>
                <p className="hint mt-1.5">{nivel === 1 ? 'Só perguntas orientadoras.' : nivel === 2 ? 'Perguntas e pistas.' : 'Até a indicação concreta de onde olhar. Nunca código.'}</p>
              </div>
              <div className="space-y-2.5">
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
                  <input type="checkbox" checked={diario} onChange={(e) => setDiario(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] accent-brand" />
                  <span className="text-[14px]"><span className="font-semibold">Diário de decisões obrigatório</span><span className="block text-[13px] text-ink-3">A entrega só finaliza com o diário completo.</span></span>
                </label>
                <div className="flex items-start gap-3 rounded-xl border border-dashed border-line-strong bg-paper/60 p-3">
                  <Lock className="mt-0.5 h-[18px] w-[18px] text-ink-3" aria-hidden />
                  <span className="text-[14px]"><span className="font-semibold">Especificação antes do código</span><span className="block text-[13px] text-ink-3">Regra da plataforma, sempre ativa.</span></span>
                </div>
              </div>
            </div>
          </Passo>
        </div>

        <aside className="xl:sticky xl:top-20 xl:self-start">
          <div className="overflow-hidden rounded-card bg-ink-900 text-white shadow-lift">
            <div className="p-6">
              <p className="font-mono text-2xs uppercase text-marker">Resumo</p>
              <p className="mt-3 font-display text-xl font-semibold leading-snug">{desafio.titulo}</p>
              <p className="mt-1 text-[13px] text-[#BDB8AC]">{desafio.trilha}</p>
              <dl className="mt-5 space-y-3 text-[14px]">
                <div className="flex gap-3"><Users className="mt-0.5 h-4 w-4 shrink-0 text-[#8C909A]" aria-hidden /><div><dt className="sr-only">Turma</dt><dd>{turma.nome}<span className="block text-[13px] text-[#A8A396]">{turma.estudantes} estudantes serão avisados</span></dd></div></div>
                <div className="flex gap-3"><CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-[#8C909A]" aria-hidden /><div><dt className="sr-only">Prazo</dt><dd className="first-letter:uppercase">{dataInvalida ? 'Prazo inválido' : dataLonga(data, hora)}</dd></div></div>
                <div className="flex gap-3"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#8C909A]" aria-hidden /><div><dt className="sr-only">Tutor</dt><dd>Dicas até o nível {nivel}{diario ? ' · diário obrigatório' : ''}</dd></div></div>
              </dl>
            </div>
            <div className="dark-scope border-t border-white/10 p-4">
              <button type="submit" disabled={dataInvalida || jaAtribuido} className="btn w-full bg-marker text-ink hover:bg-[#F8CF6E] disabled:bg-white/10 disabled:text-[#8C909A]">
                {jaAtribuido ? <><Check className="h-4 w-4" aria-hidden /> Já atribuído</> : <><Send className="h-4 w-4" aria-hidden /> Atribuir desafio</>}
              </button>
            </div>
          </div>
          <div className="mt-4 card p-5">
            <p className="text-sm font-semibold">Atribuições ativas</p>
            <ul className="mt-3 space-y-2.5">
              {estado.atribuicoes.map((a) => {
                const t = estado.turmas.find((x) => x.id === a.turmaId);
                const d = catalogoDesafios.find((x) => x.id === a.desafioId);
                return (
                  <li key={a.id} className="text-[13.5px] leading-snug">
                    <span className="font-semibold">{d?.titulo}</span>
                    <span className="block text-ink-3">{t?.nome} · até {new Date(a.prazo).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>
    </form>
  );
}
