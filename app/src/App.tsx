import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { EstadoProvider } from './lib/estado';
import Topo from './componentes/Topo';
import Inicio from './paginas/Inicio';

const Aula = lazy(() => import('./paginas/Aula'));
const MissaoPlano = lazy(() => import('./paginas/missao/Plano'));
const Laboratorio = lazy(() => import('./paginas/missao/Laboratorio'));
const Diario = lazy(() => import('./paginas/missao/Diario'));
const Certificado = lazy(() => import('./paginas/missao/Certificado'));
const Professor = lazy(() => import('./paginas/Professor'));

function RolarParaTopo() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Topo />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <Suspense fallback={<div className="py-24 text-center text-tinta-3">Carregando…</div>}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="nao-imprimir border-t border-linha py-6 text-center text-xs text-tinta-3">
        AgentLab · Informática Aplicada à Educação · Davi Guilherme, Rafael Santos e Pedro Yutaro
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <EstadoProvider>
        <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <RolarParaTopo />
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Inicio />} />
              <Route path="aula/:slug" element={<Aula />} />
              <Route path="missao" element={<MissaoPlano />} />
              <Route path="missao/laboratorio" element={<Laboratorio />} />
              <Route path="missao/diario" element={<Diario />} />
              <Route path="missao/certificado" element={<Certificado />} />
              <Route path="professor" element={<Professor />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </EstadoProvider>
    </MotionConfig>
  );
}
