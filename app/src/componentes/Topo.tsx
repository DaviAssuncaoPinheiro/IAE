import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { GraduationCap, RotateCcw } from 'lucide-react';
import { progressoGeral, useEstado } from '@/lib/estado';
import { Logo, cx } from './ui';

export default function Topo() {
  const { estado, reiniciar } = useEstado();
  const { pct } = progressoGeral(estado);
  const [confirmar, setConfirmar] = useState(false);

  return (
    <header className="nao-imprimir sticky top-0 z-30 border-b-2 border-tinta bg-papel/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="AgentLab, início">
          <Logo />
        </Link>
        {estado.nome && (
          <div className="ml-2 hidden items-center gap-2 sm:flex" title="Seu progresso">
            <div className="h-2.5 w-28 overflow-hidden rounded-full border-2 border-tinta bg-cartao">
              <div className="h-full bg-verde transition-all duration-500" style={{ width: `${Math.round(pct * 100)}%` }} />
            </div>
            <span className="text-xs font-semibold text-tinta-2">{Math.round(pct * 100)}%</span>
          </div>
        )}
        <nav className="ml-auto flex items-center gap-1">
          <NavLink
            to="/professor"
            className={({ isActive }) => cx('inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold', isActive ? 'bg-tinta text-papel' : 'text-tinta-2 hover:bg-papel-2')}
          >
            <GraduationCap className="size-4" aria-hidden />
            <span className="hidden sm:inline">Para professores</span>
          </NavLink>
          {estado.nome &&
            (confirmar ? (
              <span className="flex items-center gap-1 text-sm">
                <button className="rounded-lg bg-coral px-3 py-2 font-semibold text-white" onClick={() => { reiniciar(); setConfirmar(false); }}>
                  Apagar progresso
                </button>
                <button className="rounded-lg px-2 py-2 text-tinta-2 hover:bg-papel-2" onClick={() => setConfirmar(false)}>
                  Cancelar
                </button>
              </span>
            ) : (
              <button
                onClick={() => setConfirmar(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-tinta-2 hover:bg-papel-2"
                title="Recomeçar do zero"
              >
                <RotateCcw className="size-4" aria-hidden />
                <span className="hidden md:inline">Recomeçar</span>
              </button>
            ))}
        </nav>
      </div>
    </header>
  );
}
