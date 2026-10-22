import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, LayoutDashboard, Plus, Send, Users } from 'lucide-react';
import { Barra, Modal } from '../../components/ui';
import { useDemo, pct } from '../../lib/store';
import type { Turma } from '../../data/turmas';

const cores = ['#0E5E57', '#5B3FD1', '#B4561F', '#1F5FA8', '#8A3B6F'];

function gerarCodigo(nome: string) {
  const prefixo = nome.replace(/[^A-Za-zÀ-ú]/g, '').slice(0, 3).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '') || 'TUR';
  const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefixo}-${sufixo}`;
}

function CartaoTurma({ t }: { t: Turma }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(t.codigoConvite); } catch { /* sem permissão: mantém só o feedback visual */ }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1600);
  };
  return (
    <article className="card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
      <span className="absolute inset-x-0 top-0 h-1" style={{ background: t.cor }} aria-hidden />
      <div className="p-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow">{t.semestre} · {t.turno}</p>
            <h2 className="mt-1 font-sans text-[17px] font-semibold leading-snug">{t.nome}</h2>
          </div>
          <span className="chip shrink-0 bg-paper text-ink-2"><Users className="h-3.5 w-3.5" aria-hidden /> {t.estudantes}</span>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div><dt className="text-xs text-ink-3">Progresso</dt><dd className="font-display text-xl font-semibold">{pct(t.progressoMedio)}</dd></div>
          <div><dt className="text-xs text-ink-3">Desafios</dt><dd className="font-display text-xl font-semibold">{t.desafiosAtivos}</dd></div>
          <div><dt className="text-xs text-ink-3">Cota usada</dt><dd className="font-display text-xl font-semibold">{pct(t.usoCota)}</dd></div>
        </dl>
        <div className="mt-3"><Barra valor={t.progressoMedio} altura="h-1.5" corHex={t.cor} rotulo={`Progresso médio de ${t.nome}`} /></div>
      </div>
      <div className="mt-auto flex items-center gap-2 border-t border-line bg-paper/50 px-5 py-3">
        <button onClick={copiar} className="flex items-center gap-1.5 rounded-md px-1.5 py-1 font-mono text-[12.5px] text-ink-2 hover:bg-sunken hover:text-ink" aria-label={`Copiar código de convite ${t.codigoConvite}`}>
          {copiado ? <Check className="h-3.5 w-3.5 text-ok" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />} {copiado ? 'Copiado' : t.codigoConvite}
        </button>
        <div className="ml-auto flex gap-1">
          <Link to="/professor/atribuir" state={{ turmaId: t.id }} className="btn-ghost btn-sm"><Send className="h-3.5 w-3.5" aria-hidden /> Atribuir</Link>
          <Link to="/professor/painel" className="btn-secondary btn-sm"><LayoutDashboard className="h-3.5 w-3.5" aria-hidden /> Painel</Link>
        </div>
      </div>
    </article>
  );
}

export default function Turmas() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [disciplina, setDisciplina] = useState('Engenharia de Software');
  const [semestre, setSemestre] = useState('2026.2');
  const [turno, setTurno] = useState('Noturno');
  const [erro, setErro] = useState('');
  const total = estado.turmas.reduce((s, t) => s + t.estudantes, 0);

  const criar = (e: FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 3) { setErro('Dê um nome à turma (mínimo de 3 caracteres).'); return; }
    const nova: Turma = {
      id: `t-${Date.now()}`, nome: nome.trim(), disciplina, semestre, turno, codigoConvite: gerarCodigo(nome), estudantes: 0,
      progressoMedio: 0, desafiosAtivos: 0, usoCota: 0, cor: cores[estado.turmas.length % cores.length],
    };
    atualizar((s) => ({ turmas: [...s.turmas, nova] }));
    setAberto(false); setNome(''); setErro('');
    mostrarToast(`Turma criada. Código de convite: ${nova.codigoConvite}`);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Semestre 2026.2</p>
          <h1 className="mt-2 text-[34px] font-bold leading-tight">Suas turmas</h1>
          <p className="mt-1 text-ink-2">{estado.turmas.length} turmas · {total} estudantes matriculados</p>
        </div>
        <button onClick={() => setAberto(true)} className="btn-primary"><Plus className="h-4 w-4" aria-hidden /> Criar turma</button>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {estado.turmas.map((t) => <CartaoTurma key={t.id} t={t} />)}
        <button onClick={() => setAberto(true)} className="flex min-h-[220px] flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-line-strong text-ink-2 transition-colors hover:border-brand hover:bg-brand-soft/40 hover:text-brand-ink">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-card"><Plus className="h-5 w-5" aria-hidden /></span>
          <span className="font-semibold">Nova turma</span>
          <span className="max-w-[24ch] text-center text-[13px] text-ink-3">Gera um código de convite para os estudantes entrarem.</span>
        </button>
      </div>

      <Modal aberto={aberto} aoFechar={() => { setAberto(false); setErro(''); }} titulo="Criar turma" descricao="Os estudantes entram com o código de convite gerado ao final.">
        <form onSubmit={criar} noValidate>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label htmlFor="nome-turma" className="label">Nome da turma</label>
              <input id="nome-turma" className={`field ${erro ? 'border-bad focus:border-bad focus:ring-bad/15' : ''}`} placeholder="Ex.: Engenharia de Software · Turma C" value={nome} onChange={(e) => { setNome(e.target.value); setErro(''); }} aria-invalid={!!erro} aria-describedby={erro ? 'erro-nome' : undefined} />
              {erro && <p id="erro-nome" className="mt-1.5 text-[13px] font-semibold text-bad">{erro}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="disciplina" className="label">Disciplina</label>
                <select id="disciplina" className="field" value={disciplina} onChange={(e) => setDisciplina(e.target.value)}>
                  <option>Engenharia de Software</option>
                  <option>Projeto Integrador</option>
                  <option>Desenvolvimento Web</option>
                </select>
              </div>
              <div>
                <label htmlFor="semestre" className="label">Semestre</label>
                <select id="semestre" className="field" value={semestre} onChange={(e) => setSemestre(e.target.value)}>
                  <option>2026.2</option>
                  <option>2027.1</option>
                </select>
              </div>
            </div>
            <fieldset>
              <legend className="label">Turno</legend>
              <div className="flex gap-2">
                {['Matutino', 'Vespertino', 'Noturno'].map((t) => (
                  <label key={t} className={`flex-1 cursor-pointer rounded-lg border px-3 py-2 text-center text-sm font-semibold transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-[2.5px] has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${turno === t ? 'border-brand bg-brand-soft text-brand-ink' : 'border-line-strong text-ink-2 hover:border-ink-3'}`}>
                    <input type="radio" name="turno" className="sr-only" checked={turno === t} onChange={() => setTurno(t)} /> {t}
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="rounded-lg bg-paper p-3 text-[13px] text-ink-2">A turma começa com a cota padrão: 1.500.000 tokens no mês e 50.000 por estudante. Dá para ajustar depois em <strong className="text-ink">Cota de uso</strong>.</p>
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
            <button type="button" className="btn-secondary" onClick={() => setAberto(false)}>Cancelar</button>
            <button type="submit" className="btn-primary"><Plus className="h-4 w-4" aria-hidden /> Criar turma</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
