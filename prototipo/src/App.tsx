import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DemoProvider, useDemo } from './lib/store';
import type { Perfil } from './data/usuarios';
import AppShell from './components/AppShell';
import { ToastBridge } from './components/app/toast-bridge';
import { ThemeProvider } from './lib/theme';
import { MotionConfig } from 'motion/react';
import Login from './pages/Login';
import InicioEstudante from './pages/estudante/Inicio';
import Aulas from './pages/estudante/Aulas';
import Aula from './pages/estudante/Aula';
import DesafioLayout from './pages/estudante/DesafioLayout';
import Especificacao from './pages/estudante/Especificacao';
import Ambiente from './pages/estudante/Ambiente';
import Resultado from './pages/estudante/Resultado';
import Diario from './pages/estudante/Diario';
import Turmas from './pages/professor/Turmas';
import Atribuir from './pages/professor/Atribuir';
import Painel from './pages/professor/Painel';
import Cota from './pages/professor/Cota';

const inicio: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };

function Area({ perfil }: { perfil: Perfil }) {
  const { estado } = useDemo();
  if (!estado.perfil) return <Navigate to="/login" replace />;
  if (estado.perfil !== perfil) return <Navigate to={inicio[estado.perfil]} replace />;
  return <AppShell perfil={perfil} />;
}

function Raiz() {
  const { estado } = useDemo();
  return <Navigate to={estado.perfil ? inicio[estado.perfil] : '/login'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
    <MotionConfig reducedMotion="user">
    <DemoProvider>
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/estudante" element={<Area perfil="estudante" />}>
            <Route index element={<InicioEstudante />} />
            <Route path="aulas" element={<Aulas />} />
            <Route path="aula/:id" element={<Aula />} />
            <Route path="modulo" element={<Navigate to="/estudante/aulas" replace />} />
            <Route path="desafio" element={<DesafioLayout />}>
              <Route index element={<Navigate to="especificacao" replace />} />
              <Route path="especificacao" element={<Especificacao />} />
              <Route path="ambiente" element={<Ambiente />} />
              <Route path="resultado" element={<Resultado />} />
              <Route path="diario" element={<Diario />} />
            </Route>
          </Route>
          <Route path="/professor" element={<Area perfil="professor" />}>
            <Route index element={<Navigate to="turmas" replace />} />
            <Route path="turmas" element={<Turmas />} />
            <Route path="atribuir" element={<Atribuir />} />
            <Route path="painel" element={<Painel />} />
            <Route path="cota" element={<Cota />} />
          </Route>
          <Route path="/monitor" element={<Area perfil="monitor" />}>
            <Route index element={<Navigate to="painel" replace />} />
            <Route path="painel" element={<Painel somenteLeitura />} />
          </Route>
          <Route path="*" element={<Raiz />} />
        </Routes>
        <ToastBridge />
      </HashRouter>
    </DemoProvider>
    </MotionConfig>
    </ThemeProvider>
  );
}
