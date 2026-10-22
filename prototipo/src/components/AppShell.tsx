import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpenText, ChevronDown, CircleCheck, FlaskConical, Gauge, Home, LayoutDashboard, LogOut, Menu, RotateCcw, Send, Users, X, Eye,
} from 'lucide-react';
import { Logo, Barra } from './ui';
import { useDemo, fmt } from '../lib/store';
import { usuarios, rotuloPerfil, type Perfil } from '../data/usuarios';

const navs: Record<Perfil, { to: string; rotulo: string; icone: typeof Home; match?: string }[]> = {
  estudante: [
    { to: '/estudante', rotulo: 'Início', icone: Home },
    { to: '/estudante/modulo', rotulo: 'Módulo atual', icone: BookOpenText },
    { to: '/estudante/desafio/especificacao', rotulo: 'Desafio em andamento', icone: FlaskConical, match: '/estudante/desafio' },
  ],
  professor: [
    { to: '/professor/turmas', rotulo: 'Turmas', icone: Users },
    { to: '/professor/atribuir', rotulo: 'Atribuir desafio', icone: Send },
    { to: '/professor/painel', rotulo: 'Painel da turma', icone: LayoutDashboard },
    { to: '/professor/cota', rotulo: 'Cota de uso', icone: Gauge },
  ],
  monitor: [{ to: '/monitor/painel', rotulo: 'Painel da turma', icone: LayoutDashboard }],
};

const inicioPorPerfil: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

function Sidebar({ perfil, aoNavegar }: { perfil: Perfil; aoNavegar?: () => void }) {
  const { estado } = useDemo();
  const { pathname } = useLocation();
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);
  const uso = estado.tokensUsados / limite;
  return (
    <div className="dark-scope flex h-full flex-col bg-ink-900 text-[#D9D4C8]">
      <div className="flex h-16 items-center px-5">
        <Logo claro />
      </div>
      <p className="px-5 pb-2 pt-4 font-mono text-2xs uppercase text-[#8C909A]">{perfil === 'estudante' ? 'Aprender' : perfil === 'professor' ? 'Gestão' : 'Monitoria'}</p>
      <nav aria-label="Navegação principal" className="flex flex-col gap-0.5 px-3">
        {navs[perfil].map((n) => {
          const ativo = n.match ? pathname.startsWith(n.match) : pathname === n.to;
          return (
            <NavLink
              key={n.to}
              to={n.to}
              onClick={aoNavegar}
              aria-current={ativo ? 'page' : undefined}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14.5px] font-medium transition-colors ${ativo ? 'bg-white/[0.08] text-white' : 'text-[#BDB8AC] hover:bg-white/[0.05] hover:text-white'}`}
            >
              {ativo && <span className="absolute -left-3 top-2 bottom-2 w-1 rounded-r-full bg-marker" aria-hidden />}
              <n.icone className={`h-[18px] w-[18px] ${ativo ? 'text-marker' : 'text-[#8C909A] group-hover:text-[#D9D4C8]'}`} aria-hidden />
              {n.rotulo}
            </NavLink>
          );
        })}
      </nav>

      {perfil === 'monitor' && (
        <div className="mx-4 mt-6 rounded-xl border border-white/10 p-3.5 text-[13px] leading-relaxed text-[#BDB8AC]">
          <Eye className="mb-2 h-4 w-4 text-marker" aria-hidden />
          Acesso de monitoria: você acompanha o painel, mas não altera turmas, prazos ou cotas.
        </div>
      )}

      <div className="mt-auto p-4">
        {perfil === 'estudante' && (
          <div className="rounded-xl bg-white/[0.06] p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-semibold text-white">Cota de IA</span>
              <span className="font-mono text-2xs text-[#8C909A]">OUT/2026</span>
            </div>
            <p className="mt-2 font-display text-2xl font-semibold text-white">{fmt(restante)}</p>
            <p className="text-xs text-[#A8A396]">tokens restantes de {fmt(limite)}</p>
            <div className="mt-3">
              <Barra valor={uso} cor={uso > 0.8 ? 'bg-[#F59E8B]' : 'bg-marker'} trilho="bg-white/10" altura="h-1.5" rotulo="Uso da cota individual" />
            </div>
          </div>
        )}
        <p className="mt-4 px-1 text-[11.5px] leading-snug text-[#8C909A]">Protótipo acadêmico · respostas de IA e correções são simuladas.</p>
      </div>
    </div>
  );
}

function MenuPerfil({ perfil }: { perfil: Perfil }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navegar = useNavigate();
  const { atualizar, reiniciar, mostrarToast } = useDemo();
  const u = usuarios[perfil];
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setAberto(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('mousedown', fora);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc); };
  }, [aberto]);
  const trocar = (p: Perfil) => {
    atualizar({ perfil: p });
    setAberto(false);
    navegar(inicioPorPerfil[p]);
  };
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-haspopup="menu" className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2.5 transition-colors hover:bg-sunken">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft font-display text-sm font-bold text-brand-ink">{u.iniciais}</span>
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-sm font-semibold">{u.nome}</span>
          <span className="block text-xs text-ink-3">{rotuloPerfil[perfil]}</span>
        </span>
        <ChevronDown className={`h-4 w-4 text-ink-3 transition-transform ${aberto ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {aberto && (
        <div role="menu" className="absolute right-0 top-full z-40 mt-2 w-72 rounded-xl border border-line bg-white p-1.5 shadow-lift animate-pop">
          <p className="px-3 pb-1.5 pt-2 eyebrow">Trocar perfil · demonstração</p>
          {(Object.keys(usuarios) as Perfil[]).map((p) => (
            <button key={p} role="menuitemradio" aria-checked={p === perfil} onClick={() => trocar(p)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-sunken ${p === perfil ? 'bg-sunken' : ''}`}>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-paper text-[11px] font-bold text-ink-2">{usuarios[p].iniciais}</span>
              <span className="flex-1">
                <span className="block font-semibold">{usuarios[p].nome}</span>
                <span className="block text-xs text-ink-3">{rotuloPerfil[p]}</span>
              </span>
              {p === perfil && <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />}
            </button>
          ))}
          <div className="my-1.5 h-px bg-line" />
          <button role="menuitem" onClick={() => { reiniciar(); setAberto(false); navegar('/login'); mostrarToast('Demonstração reiniciada'); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-sunken hover:text-ink">
            <RotateCcw className="h-4 w-4" aria-hidden /> Reiniciar demonstração
          </button>
          <button role="menuitem" onClick={() => { atualizar({ perfil: null }); navegar('/login'); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-sunken hover:text-ink">
            <LogOut className="h-4 w-4" aria-hidden /> Sair
          </button>
        </div>
      )}
    </div>
  );
}

function IndicadorSalvamento() {
  const { salvando, estado } = useDemo();
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-ink-3" aria-live="polite">
      {salvando ? (
        <>
          <span className="h-2 w-2 rounded-full bg-marker animate-blink" aria-hidden /> Salvando…
        </>
      ) : (
        <>
          <CircleCheck className="h-4 w-4 text-ok" aria-hidden /> {estado.salvoEm ? `Salvo automaticamente às ${estado.salvoEm}` : 'Progresso salvo automaticamente'}
        </>
      )}
    </span>
  );
}

export default function AppShell({ perfil }: { perfil: Perfil }) {
  const [gaveta, setGaveta] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setGaveta(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="min-h-screen lg:pl-[248px]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">Pular para o conteúdo</a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">
        <Sidebar perfil={perfil} />
      </aside>
      {gaveta && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink-950/50 animate-fade" onClick={() => setGaveta(false)} aria-hidden />
          <div className="relative h-full w-[264px] animate-rise">
            <Sidebar perfil={perfil} aoNavegar={() => setGaveta(false)} />
            <button onClick={() => setGaveta(false)} className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-lg text-white hover:bg-white/10" aria-label="Fechar menu">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-paper px-4 sm:px-8">
        <button onClick={() => setGaveta(true)} className="btn-ghost h-10 w-10 px-0 lg:hidden" aria-label="Abrir menu">
          <Menu className="h-5 w-5" />
        </button>
        <span className="lg:hidden"><Logo compacto /></span>
        <div className="flex-1">{perfil === 'estudante' && <span className="hidden md:inline-flex"><IndicadorSalvamento /></span>}</div>
        <span className="hidden rounded-full border border-dashed border-line-strong px-2.5 py-1 font-mono text-2xs uppercase text-ink-3 md:inline-block">Modo demonstração</span>
        <MenuPerfil perfil={perfil} />
      </header>
      <main id="conteudo" key={pathname} className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-8 animate-rise sm:px-8">
        <Outlet />
      </main>
    </div>
  );
}
