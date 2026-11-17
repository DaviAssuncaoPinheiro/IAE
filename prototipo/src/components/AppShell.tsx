import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen01, ChevronSelectorVertical, Edit05, Eye, Home03, LayoutAlt01, LogOut01, Moon01, RefreshCcw01, Send01, Sun, Users01, Zap } from '@untitledui/icons';
import { Button as AriaButton } from 'react-aria-components';
import type { Perfil } from '@shared/contrato';
import { NavList } from '@/components/application/app-navigation/base-components/nav-list';
import { MobileNavigationHeader } from '@/components/application/app-navigation/base-components/mobile-header';
import type { NavItemType } from '@/components/application/app-navigation/config';
import { Avatar } from '@/components/base/avatar/avatar';
import { Dropdown } from '@/components/base/dropdown/dropdown';
import { ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { ButtonUtility } from '@/components/base/buttons/button-utility';
import { Logo } from '@/components/app/brand';
import { api, ApiErro } from '@/lib/api';
import { USUARIOS_DEMO, inicioPorPerfil, useSessao } from '@/lib/sessao';
import { useTheme } from '@/lib/theme';
import { cx } from '@/utils/cx';

export const rotuloPerfil: Record<Perfil, string> = { estudante: 'Estudante', professor: 'Professor', monitor: 'Monitor' };

const navsFixas: Record<Exclude<Perfil, 'estudante'>, NavItemType[]> = {
  professor: [
    { label: 'Turmas', href: '#/professor/turmas', icon: Users01 },
    { label: 'Atribuir desafio', href: '#/professor/atribuir', icon: Send01 },
    { label: 'Painel da turma', href: '#/professor/painel', icon: LayoutAlt01 },
    { label: 'Uso da IA', href: '#/professor/cota', icon: Zap },
  ],
  monitor: [{ label: 'Painel da turma', href: '#/monitor/painel', icon: LayoutAlt01 }],
};

const DESAFIO_HREF = '#/estudante/desafio/atual';

/** Id do módulo atual do estudante, para o link "Módulo atual" da barra lateral. */
function useModuloAtual(ativo: boolean) {
  const { pathname } = useLocation();
  const [moduloId, setModuloId] = useState<string | null>(null);
  const noInicio = pathname === '/estudante';
  useEffect(() => {
    if (!ativo) return;
    let vivo = true;
    api.estudante.inicio().then((i) => { if (vivo) setModuloId(i.moduloAtual?.id ?? null); }).catch(() => {});
    return () => { vivo = false; };
  }, [ativo, noInicio]);
  return moduloId;
}

function ContaMenu() {
  const navegar = useNavigate();
  const { usuario, trocarPerfil, reiniciar, sair, aviso } = useSessao();
  if (!usuario) return null;

  const agir = async (chave: string) => {
    try {
      if (chave === 'reiniciar') {
        await reiniciar();
        navegar('/login');
        aviso('Demonstração reiniciada.');
        return;
      }
      if (chave === 'sair') {
        await sair();
        navegar('/login');
        return;
      }
      const u = await trocarPerfil(chave as Perfil);
      navegar(inicioPorPerfil[u.perfil]);
    } catch (e) {
      aviso(e instanceof ApiErro ? e.message : 'Não foi possível concluir. Tente de novo.');
    }
  };

  return (
    <Dropdown.Root>
      <AriaButton aria-label="Menu do perfil" className={({ isFocusVisible }) => cx('flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left outline-focus-ring transition hover:bg-primary_hover', isFocusVisible && 'outline-2 outline-offset-2')}>
        <Avatar initials={usuario.iniciais} size="md" className="bg-brand-secondary" contentClassName="text-brand-secondary" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-primary">{usuario.nome}</span>
          <span className="block truncate text-sm text-tertiary">{rotuloPerfil[usuario.perfil]}</span>
        </span>
        <ChevronSelectorVertical className="size-4 shrink-0 text-fg-quaternary" />
      </AriaButton>
      <Dropdown.Popover placement="top start" className="w-64">
        <div className="border-b border-secondary px-4 py-3">
          <p className="text-sm font-semibold text-primary">{usuario.nome}</p>
          <p className="truncate text-sm text-tertiary">{usuario.email}</p>
        </div>
        <Dropdown.Menu onAction={(k) => void agir(String(k))}>
          <Dropdown.Section>
            <Dropdown.SectionHeader className="px-4 pt-2 pb-1 text-xs font-semibold text-tertiary">Ver como (demonstração)</Dropdown.SectionHeader>
            {(Object.keys(USUARIOS_DEMO) as Perfil[]).map((p) => (
              <Dropdown.Item key={p} id={p} label={`${USUARIOS_DEMO[p].nome} · ${rotuloPerfil[p]}`} icon={p === usuario.perfil ? Eye : undefined} />
            ))}
          </Dropdown.Section>
          <Dropdown.Separator />
          <Dropdown.Item id="reiniciar" icon={RefreshCcw01} label="Reiniciar demonstração" />
          <Dropdown.Item id="sair" icon={LogOut01} label="Sair" />
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown.Root>
  );
}

function CartaoUsoIA() {
  const { uso } = useSessao();
  if (!uso) return null;
  const fracao = uso.limiteEstudante > 0 ? Math.min(1, uso.usadoEstudante / uso.limiteEstudante) : 0;
  const alto = fracao >= uso.alerta;
  return (
    <div className="rounded-2xl bg-secondary p-4">
      <p className="text-sm font-semibold text-primary">Uso da IA este mês</p>
      <p className={cx('mt-1 text-sm', alto ? 'font-medium text-warning-primary' : 'text-tertiary')}>
        Você usou {Math.round(fracao * 100)}% do seu limite.{fracao >= 1 ? ' O limite acabou.' : alto ? ' Use com calma.' : ''}
      </p>
      <ProgressBarBase value={fracao * 100} className="mt-3" />
    </div>
  );
}

function Salvamento() {
  const { salvando, salvoEm, erroSalvar } = useSessao();
  if (erroSalvar && !salvando) {
    return (
      <span className="text-xs font-semibold text-error-primary" role="alert" title={erroSalvar}>
        Não salvo. {erroSalvar}
      </span>
    );
  }
  return (
    <span className="text-xs text-tertiary" aria-live="polite">
      {salvando ? 'Salvando…' : salvoEm ? `Salvo às ${salvoEm}` : ''}
    </span>
  );
}

function Lateral({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  const { usuario } = useSessao();
  const { theme, alternar } = useTheme();
  const moduloId = useModuloAtual(perfil === 'estudante');

  const moduloHref = moduloId ? `#/estudante/modulo/${moduloId}` : '#/estudante';
  const itens: NavItemType[] = perfil === 'estudante'
    ? [
        { label: 'Início', href: '#/estudante', icon: Home03 },
        { label: 'Módulo atual', href: moduloHref, icon: BookOpen01 },
        { label: 'Desafio', href: DESAFIO_HREF, icon: Edit05 },
      ]
    : navsFixas[perfil];

  const ativo = pathname.startsWith('/estudante/desafio')
    ? DESAFIO_HREF
    : pathname.startsWith('/estudante/modulo')
      ? (moduloId && pathname === `/estudante/modulo/${moduloId}` ? moduloHref : `#${pathname}`)
      : `#${pathname}`;

  return (
    <aside className="flex h-full w-full max-w-full flex-col overflow-auto border-secondary bg-primary pt-6 md:border-r lg:w-(--largura)" style={{ '--largura': '280px' } as React.CSSProperties}>
      <div className="px-5">
        <Logo subtitulo={usuario?.turmaNome ?? undefined} />
      </div>
      <nav aria-label="Navegação principal">
        <NavList activeUrl={ativo} items={itens} className="pt-7" />
      </nav>
      <div className="mt-auto flex flex-col gap-4 px-4 pb-5 pt-6">
        {perfil === 'estudante' && <CartaoUsoIA />}
        {perfil === 'monitor' && (
          <div className="rounded-2xl bg-secondary p-4 text-sm text-tertiary">
            <p className="font-semibold text-primary">Acesso de monitoria</p>
            <p className="mt-1">Você acompanha o painel, mas não altera turmas, prazos ou limites.</p>
          </div>
        )}
        <div className="flex min-h-8 items-center justify-between gap-2 px-1.5">
          <Salvamento />
          <ButtonUtility size="xs" color="tertiary" icon={theme === 'dark' ? Sun : Moon01} tooltip={theme === 'dark' ? 'Tema claro' : 'Tema escuro'} aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onPress={alternar} />
        </div>
        <div className="border-t border-secondary pt-3">
          <ContaMenu />
        </div>
      </div>
    </aside>
  );
}

/** Dentro do desafio, trocar de etapa não remonta a moldura (que guarda a entrega carregada). */
function chaveDaRota(pathname: string) {
  const m = pathname.match(/^\/estudante\/desafio\/[^/]+/);
  return m ? m[0] : pathname;
}

export default function AppShell({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const largo = pathname.startsWith('/estudante/desafio/');
  return (
    <div className="min-h-dvh bg-secondary lg:pl-[280px]">
      <a href="#conteudo" onClick={(e) => { e.preventDefault(); document.getElementById('conteudo')?.focus(); }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:shadow-lg">Pular para o conteúdo</a>
      <MobileNavigationHeader><Lateral perfil={perfil} /></MobileNavigationHeader>
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex"><Lateral perfil={perfil} /></div>
      <motion.main
        id="conteudo"
        tabIndex={-1}
        key={chaveDaRota(pathname)}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        className={cx('mx-auto w-full px-4 pb-12 pt-6 outline-none md:px-10 md:pt-8', largo ? 'max-w-[1600px]' : 'max-w-[1200px]')}
      >
        {/* No celular a barra lateral fica fechada: o estado do salvamento aparece aqui para não sumir. */}
        {perfil === 'estudante' && <div className="mb-3 flex justify-end lg:hidden"><Salvamento /></div>}
        <Outlet />
      </motion.main>
    </div>
  );
}
