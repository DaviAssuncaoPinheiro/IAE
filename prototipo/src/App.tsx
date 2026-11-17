import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import type { Perfil } from '@shared/contrato';
import { SessaoProvider, useSessao, inicioPorPerfil } from './lib/sessao';
import { ThemeProvider } from './lib/theme';
import AppShell from './components/AppShell';
import { ToastBridge } from './components/app/toast-bridge';
import Login from './pages/Login';
import InicioEstudante from './pages/estudante/Inicio';
import Modulo from './pages/estudante/Modulo';
import DesafioLayout, { DesafioAtual } from './pages/estudante/DesafioLayout';
import Problema from './pages/estudante/desafio/Problema';
import Especificacao from './pages/estudante/desafio/Especificacao';
import Montagem from './pages/estudante/desafio/Montagem';
import Execucao from './pages/estudante/desafio/Execucao';
import Banca from './pages/estudante/desafio/Banca';
import Diario from './pages/estudante/desafio/Diario';
import Turmas from './pages/professor/Turmas';
import Atribuir from './pages/professor/Atribuir';
import Painel from './pages/professor/Painel';
import Cota from './pages/professor/Cota';
import EntregaAluno from './pages/professor/EntregaAluno';

function Carregando() {
  return <div className="grid min-h-dvh place-items-center bg-secondary text-tertiary" role="status">Carregando…</div>;
}

function Area({ perfil }: { perfil: Perfil }) {
  const { usuario, carregando } = useSessao();
  if (carregando) return <Carregando />;
  if (!usuario) return <Navigate to="/login" replace />;
  if (usuario.perfil !== perfil) return <Navigate to={inicioPorPerfil[usuario.perfil]} replace />;
  return <AppShell perfil={perfil} />;
}

function Raiz() {
  const { usuario, carregando } = useSessao();
  if (carregando) return <Carregando />;
  return <Navigate to={usuario ? inicioPorPerfil[usuario.perfil] : '/login'} replace />;
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <SessaoProvider>
          <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/estudante" element={<Area perfil="estudante" />}>
                <Route index element={<InicioEstudante />} />
                <Route path="modulo/:moduloId" element={<Modulo />} />
                <Route path="desafio/atual" element={<DesafioAtual />} />
                <Route path="desafio/:atribuicaoId" element={<DesafioLayout />}>
                  <Route index element={<Navigate to="problema" replace />} />
                  <Route path="problema" element={<Problema />} />
                  <Route path="especificacao" element={<Especificacao />} />
                  <Route path="montagem" element={<Montagem />} />
                  <Route path="execucao" element={<Execucao />} />
                  <Route path="banca" element={<Banca />} />
                  <Route path="diario" element={<Diario />} />
                </Route>
              </Route>
              <Route path="/professor" element={<Area perfil="professor" />}>
                <Route index element={<Navigate to="turmas" replace />} />
                <Route path="turmas" element={<Turmas />} />
                <Route path="atribuir" element={<Atribuir />} />
                <Route path="painel" element={<Painel />} />
                <Route path="cota" element={<Cota />} />
                <Route path="entrega/:entregaId" element={<EntregaAluno />} />
              </Route>
              <Route path="/monitor" element={<Area perfil="monitor" />}>
                <Route index element={<Navigate to="painel" replace />} />
                <Route path="painel" element={<Painel somenteLeitura />} />
                <Route path="entrega/:entregaId" element={<EntregaAluno />} />
              </Route>
              <Route path="*" element={<Raiz />} />
            </Routes>
            <ToastBridge />
          </HashRouter>
        </SessaoProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
