import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CalendarClock, Coins, Download, Eye, Hourglass, MessageCircle, Search, Send, TrendingUp, Upload, UserX, Zap } from 'lucide-react';
import { Barra } from '../../components/ui';
import { useDemo, fmt, pct } from '../../lib/store';
import { alunosAtencao, alunosPainel, conceitosErro, resumoTurma, type StatusAluno } from '../../data/turmas';

const statusInfo: Record<StatusAluno, { rotulo: string; chip: string; barra: string }> = {
  concluido: { rotulo: 'Concluído', chip: 'bg-ok-soft text-ok', barra: '#1F7A45' },
  andamento: { rotulo: 'Em andamento', chip: 'bg-brand-soft text-brand-ink', barra: '#7FC2B6' },
  atrasado: { rotulo: 'Atrasado', chip: 'bg-bad-soft text-bad', barra: '#B4321F' },
  'nao-iniciado': { rotulo: 'Não iniciado', chip: 'bg-sunken text-ink-2', barra: '#C4BBA7' },
};

const iconeAtencao = { inatividade: UserX, cota: Coins, dependencia: Zap };

function Kpi({ rotulo, valor, detalhe, icone: Icone, destaque }: { rotulo: string; valor: string; detalhe: string; icone: typeof TrendingUp; destaque?: boolean }) {
  return (
    <div className={`card p-5 ${destaque ? 'border-bad/30 bg-bad-soft/30' : ''}`}>
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink-2">{rotulo}</p>
        <Icone className={`h-[18px] w-[18px] ${destaque ? 'text-bad' : 'text-ink-3'}`} aria-hidden />
      </div>
      <p className="mt-2 font-display text-[32px] font-bold leading-none">{valor}</p>
      <p className="mt-1.5 text-[13px] text-ink-3">{detalhe}</p>
    </div>
  );
}

export default function Painel({ somenteLeitura = false }: { somenteLeitura?: boolean }) {
  const { estado, mostrarToast } = useDemo();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<StatusAluno | 'todos'>('todos');
  const turma = estado.turmas[0];
  const usoCota = 871_400 / estado.cota.limiteTurma;

  const distrib: [StatusAluno, number][] = [
    ['concluido', resumoTurma.entregues], ['andamento', resumoTurma.emAndamento], ['atrasado', resumoTurma.atrasados], ['nao-iniciado', resumoTurma.naoIniciados],
  ];

  const alunos = useMemo(() => {
    const q = busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return alunosPainel.filter((a) => (filtro === 'todos' || a.status === filtro) && a.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
  }, [busca, filtro]);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow flex items-center gap-2">Painel da turma {somenteLeitura && <span className="chip bg-tutor-soft normal-case tracking-normal text-tutor-ink"><Eye className="h-3.5 w-3.5" aria-hidden /> Somente leitura · monitoria</span>}</p>
          <h1 className="mt-2 text-[32px] font-bold leading-tight">{turma.nome}</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-ink-2">Desafio ativo: <strong className="font-semibold text-ink">Triagem automática de chamados de suporte</strong><span className="inline-flex items-center gap-1 text-ink-3"><CalendarClock className="h-4 w-4" aria-hidden /> prazo 31/10</span></p>
        </div>
        {!somenteLeitura && (
          <div className="flex gap-2">
            <button onClick={() => mostrarToast('Relatório da turma exportado (CSV simulado)')} className="btn-secondary"><Download className="h-4 w-4" aria-hidden /> Exportar</button>
            <Link to="/professor/atribuir" className="btn-primary"><Send className="h-4 w-4" aria-hidden /> Atribuir desafio</Link>
          </div>
        )}
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi rotulo="Progresso médio" valor={pct(turma.progressoMedio)} detalhe="+8 p.p. em relação à semana passada" icone={TrendingUp} />
        <Kpi rotulo="Entregas finalizadas" valor={`${resumoTurma.entregues}/${resumoTurma.totalEstudantes}`} detalhe="9 dias até o prazo" icone={Upload} />
        <Kpi rotulo="Precisam de atenção" valor={String(alunosAtencao.length)} detalhe="inatividade, cota ou dependência do tutor" icone={AlertTriangle} destaque />
        <Kpi rotulo="Cota da turma usada" valor={pct(usoCota)} detalhe={`${fmt(871_400)} de ${fmt(estado.cota.limiteTurma)} tokens`} icone={Coins} />
      </div>

      <section aria-labelledby="dist-h" className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="dist-h" className="font-sans text-[15px] font-semibold">Situação no desafio</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
            {distrib.map(([s, n]) => (
              <li key={s} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: statusInfo[s].barra }} aria-hidden />{statusInfo[s].rotulo} <strong className="font-semibold text-ink">{n}</strong></li>
            ))}
          </ul>
        </div>
        <div className="mt-4 flex h-3.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={distrib.map(([s, n]) => `${statusInfo[s].rotulo}: ${n}`).join(', ')}>
          {distrib.map(([s, n]) => <span key={s} style={{ width: `${(n / resumoTurma.totalEstudantes) * 100}%`, background: statusInfo[s].barra }} />)}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-labelledby="conc-h" className="card p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="conc-h" className="font-sans text-[16px] font-semibold">Conceitos com mais erro</h2>
            <span className="text-[12.5px] text-ink-3">% de estudantes que falharam em critérios do conceito</span>
          </div>
          <ul className="mt-5 space-y-4">
            {conceitosErro.map((c, i) => (
              <li key={c.conceito}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[14px]">
                  <span className={i === 0 ? 'font-semibold' : 'text-ink-2'}>{c.conceito}</span>
                  <span className="shrink-0 font-mono text-[12.5px] text-ink-3"><strong className="text-[14px] font-semibold text-ink">{pct(c.taxa)}</strong> · {c.alunos} estudantes</span>
                </div>
                <div className="h-6 overflow-hidden rounded-md bg-paper">
                  <div className="h-full rounded-md transition-[width] duration-700" style={{ width: `${c.taxa * 100}%`, background: i === 0 ? '#B4321F' : '#E3A091' }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-lg bg-marker-soft/60 p-3 text-[13.5px] leading-snug text-ink-2"><strong className="text-ink">Sugestão:</strong> revisar “Validar antes de confiar” (Trilha 2, módulo 4) na próxima aula. 18 estudantes confiaram na saída do modelo sem conferir.</p>
        </section>

        <section aria-labelledby="aten-h" className="card flex flex-col">
          <div className="flex items-center gap-2 border-b border-line px-5 py-4">
            <AlertTriangle className="h-[18px] w-[18px] text-bad" aria-hidden />
            <h2 id="aten-h" className="flex-1 font-sans text-[16px] font-semibold">Precisam de atenção</h2>
            <span className="chip bg-bad-soft text-bad">{alunosAtencao.length}</span>
          </div>
          <ul className="divide-y divide-line">
            {alunosAtencao.map((a) => {
              const Ic = iconeAtencao[a.tipo];
              return (
                <li key={a.nome} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-paper text-ink-2"><Ic className="h-4 w-4" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14.5px] font-semibold">{a.nome}</p>
                    <p className="text-[13px] leading-snug text-ink-2">{a.motivo}</p>
                  </div>
                  {!somenteLeitura && (
                    <button onClick={() => mostrarToast(`Mensagem enviada para ${a.nome.split(' ')[0]}`)} className="btn-ghost btn-sm h-9 w-9 shrink-0 px-0" aria-label={`Enviar mensagem para ${a.nome}`}><MessageCircle className="h-4 w-4" /></button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="alunos-h" className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <h2 id="alunos-h" className="mr-auto font-sans text-[16px] font-semibold">Progresso por estudante</h2>
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por situação">
            {(['todos', 'andamento', 'concluido', 'atrasado', 'nao-iniciado'] as const).map((f) => (
              <button key={f} onClick={() => setFiltro(f)} aria-pressed={filtro === f} className={`rounded-full px-3 py-1 text-[13px] font-medium transition-colors ${filtro === f ? 'bg-ink text-white' : 'text-ink-2 hover:bg-sunken'}`}>
                {f === 'todos' ? 'Todos' : statusInfo[f].rotulo}
              </button>
            ))}
          </div>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden />
            <label htmlFor="busca" className="sr-only">Buscar estudante</label>
            <input id="busca" className="field py-2 pl-9 text-[14px]" placeholder="Buscar estudante" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-[14px]">
            <thead className="bg-paper/70 text-[12.5px] text-ink-3">
              <tr>
                <th scope="col" className="px-5 py-2.5 font-semibold">Estudante</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Etapa atual</th>
                <th scope="col" className="w-[180px] px-3 py-2.5 font-semibold">Progresso</th>
                <th scope="col" className="px-3 py-2.5 font-semibold">Situação</th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Dicas</th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">Tokens</th>
                <th scope="col" className="px-5 py-2.5 font-semibold">Última atividade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {alunos.map((a) => (
                <tr key={a.id} className="transition-colors hover:bg-paper/60">
                  <th scope="row" className="px-5 py-3 font-semibold">{a.nome}</th>
                  <td className="px-3 py-3 text-ink-2">{a.etapa}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5"><Barra valor={a.progresso} altura="h-1.5" corHex={statusInfo[a.status].barra} rotulo={`Progresso de ${a.nome}`} /><span className="w-9 shrink-0 text-right font-mono text-[12px] text-ink-3">{pct(a.progresso)}</span></div>
                  </td>
                  <td className="px-3 py-3"><span className={`chip ${statusInfo[a.status].chip}`}>{statusInfo[a.status].rotulo}</span></td>
                  <td className={`px-3 py-3 text-right font-mono text-[13px] ${a.dicas >= 7 ? 'font-semibold text-bad' : 'text-ink-2'}`}>{a.dicas}</td>
                  <td className={`px-3 py-3 text-right font-mono text-[13px] ${a.tokens > 45000 ? 'font-semibold text-bad' : 'text-ink-2'}`}>{fmt(a.tokens)}</td>
                  <td className="px-5 py-3 text-ink-2"><span className="inline-flex items-center gap-1.5">{a.ultimaAtividade.startsWith('há') && <Hourglass className="h-3.5 w-3.5 text-ink-3" aria-hidden />}{a.ultimaAtividade}</span></td>
                </tr>
              ))}
              {alunos.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-ink-2">Nenhum estudante encontrado com esse filtro. <button className="font-semibold text-brand hover:underline" onClick={() => { setBusca(''); setFiltro('todos'); }}>Limpar filtros</button></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-[13px] text-ink-3">Mostrando {alunos.length} de {resumoTurma.totalEstudantes} estudantes</p>
      </section>
    </div>
  );
}
