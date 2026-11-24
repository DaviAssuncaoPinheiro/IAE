import { useEffect, useState } from 'react';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Button } from '@/components/base/buttons/button';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen01, ChevronSelectorVertical, Edit05, Eye, Home03, LayoutAlt01, LogOut01, Moon01, RefreshCcw01, Send01, Sun, Users01, Zap } from '@untitledui/icons';
import { Button as AriaButton } from 'react-aria-components';
import { NavList } from '@/components/application/app-navigation/base-components/nav-list';
import { MobileNavigationHeader } from '@/components/application/app-navigation/base-components/mobile-header';
import type { NavItemType } from '@/components/application/app-navigation/config';
import { Avatar } from '@/components/base/avatar/avatar';
import { Dropdown } from '@/components/base/dropdown/dropdown';
import { ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { ButtonUtility } from '@/components/base/buttons/button-utility';
import { Logo } from '@/components/app/brand';
import { useDemo } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { cx } from '@/utils/cx';
import { usuarios, rotuloPerfil, type Perfil } from '@/data/usuarios';

const navs: Record<Perfil, NavItemType[]> = {
  estudante: [
    { label: 'Início', href: '#/estudante', icon: Home03 },
    { label: 'Aulas', href: '#/estudante/aulas', icon: BookOpen01 },
    { label: 'Desafio', href: '#/estudante/desafio/especificacao', icon: Edit05 },
  ],
  professor: [
    { label: 'Turmas', href: '#/professor/turmas', icon: Users01 },
    { label: 'Atribuir desafio', href: '#/professor/atribuir', icon: Send01 },
    { label: 'Painel da turma', href: '#/professor/painel', icon: LayoutAlt01 },
    { label: 'Uso da IA', href: '#/professor/cota', icon: Zap },
  ],
  monitor: [{ label: 'Painel da turma', href: '#/monitor/painel', icon: LayoutAlt01 }],
};

const inicioPorPerfil: Record<Perfil, string> = { estudante: '/estudante', professor: '/professor/turmas', monitor: '/monitor/painel' };
const subtitulo: Record<Perfil, string> = { estudante: 'Eng. de Software · Turma A', professor: 'Semestre 2026.2', monitor: 'Monitoria · Turma A' };

function ContaMenu({ perfil }: { perfil: Perfil }) {
  const navegar = useNavigate();
  const { atualizar, reiniciar, mostrarToast } = useDemo();
  const u = usuarios[perfil];
  const [confirmar, setConfirmar] = useState(false);
  return (
    <>
    <Dropdown.Root>
      <AriaButton aria-label="Menu do perfil" className={({ isFocusVisible }) => cx('flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2.5 text-left outline-focus-ring transition hover:bg-primary_hover', isFocusVisible && 'outline-2 outline-offset-2')}>
        <Avatar initials={u.iniciais} size="md" className="bg-brand-secondary" contentClassName="text-brand-secondary" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-primary">{u.nome}</span>
          <span className="block truncate text-sm text-tertiary">{rotuloPerfil[perfil]}</span>
        </span>
        <ChevronSelectorVertical className="size-4 shrink-0 text-fg-quaternary" />
      </AriaButton>
      <Dropdown.Popover placement="top start" className="w-64">
        <div className="border-b border-secondary px-4 py-3">
          <p className="text-sm font-semibold text-primary">{u.nome}</p>
          <p className="truncate text-sm text-tertiary">{u.email}</p>
        </div>
        <Dropdown.Menu
          onAction={(k) => {
            const chave = String(k);
            if (chave === 'reiniciar') { setConfirmar(true); return; }
            if (chave === 'sair') { atualizar({ perfil: null }); navegar('/login'); return; }
            atualizar({ perfil: chave as Perfil });
            navegar(inicioPorPerfil[chave as Perfil]);
          }}
        >
          <Dropdown.Section>
            <Dropdown.SectionHeader className="px-4 pt-2 pb-1 text-xs font-semibold text-tertiary">Ver como (demonstração)</Dropdown.SectionHeader>
            {(Object.keys(usuarios) as Perfil[]).map((p) => (
              <Dropdown.Item key={p} id={p} label={`${usuarios[p].nome} · ${rotuloPerfil[p]}`} icon={p === perfil ? Eye : undefined} />
            ))}
          </Dropdown.Section>
          <Dropdown.Separator />
          <Dropdown.Item id="reiniciar" icon={RefreshCcw01} label="Reiniciar demonstração" />
          <Dropdown.Item id="sair" icon={LogOut01} label="Sair" />
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown.Root>
    <ModalOverlay isOpen={confirmar} onOpenChange={setConfirmar} isDismissable>
      <Modal className="max-w-[420px]">
        <Dialog aria-label="Reiniciar demonstração">
          <div className="p-6">
            <FeaturedIcon icon={RefreshCcw01} color="warning" theme="light" size="lg" />
            <h2 className="mt-4 text-lg font-bold text-primary">Reiniciar a demonstração?</h2>
            <p className="mt-2 text-md text-tertiary">Seu progresso nas aulas, o plano, os testes e o diário serão apagados deste navegador. Não dá para desfazer.</p>
          </div>
          <div className="flex flex-col-reverse gap-3 p-6 pt-0 sm:flex-row sm:justify-end">
            <Button color="secondary" size="lg" onPress={() => setConfirmar(false)}>Cancelar</Button>
            <Button color="primary-destructive" size="lg" onPress={() => { setConfirmar(false); reiniciar(); navegar('/login'); mostrarToast('Demonstração reiniciada'); }}>Apagar e reiniciar</Button>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
    </>
  );
}

function CartaoUsoIA() {
  const { estado } = useDemo();
  const uso = Math.min(1, estado.tokensUsados / estado.cota.limitePorEstudante);
  return (
    <div className="rounded-2xl bg-secondary p-4">
      <p className="text-sm font-semibold text-primary">Uso da IA este mês</p>
      <p className="mt-1 text-sm text-tertiary">Você usou {Math.round(uso * 100)}% do seu limite.</p>
      <ProgressBarBase value={uso * 100} className="mt-3" />
    </div>
  );
}

function Lateral({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  const { estado, salvando } = useDemo();
  const { theme, alternar } = useTheme();
  const ativo = pathname.startsWith('/estudante/desafio') ? '#/estudante/desafio/especificacao' : pathname.startsWith('/estudante/aula') ? '#/estudante/aulas' : `#${pathname}`;
  return (
    <aside className="flex h-full w-full max-w-full flex-col overflow-auto border-secondary bg-primary pt-6 md:border-r lg:w-(--largura)" style={{ '--largura': '280px' } as React.CSSProperties}>
      <div className="px-5">
        <Logo subtitulo={subtitulo[perfil]} />
      </div>
      <nav aria-label="Navegação principal">
        <NavList activeUrl={ativo} items={navs[perfil]} className="pt-7" />
      </nav>
      <div className="mt-auto flex flex-col gap-4 px-4 pb-5 pt-6">
        {perfil === 'estudante' && <CartaoUsoIA />}
        {perfil === 'monitor' && (
          <div className="rounded-2xl bg-secondary p-4 text-sm text-tertiary">
            <p className="font-semibold text-primary">Acesso de monitoria</p>
            <p className="mt-1">Você acompanha o painel, mas não altera turmas, prazos ou limites.</p>
          </div>
        )}
        <div className="flex items-center justify-between gap-2 px-1.5">
          <span className="text-xs text-tertiary" aria-live="polite">
            {perfil === 'estudante' ? (salvando ? 'Salvando…' : `Salvo às ${estado.salvoEm ?? '21:48'}`) : 'Demonstração · dados simulados'}
          </span>
          <ButtonUtility size="xs" color="tertiary" icon={theme === 'dark' ? Sun : Moon01} tooltip={theme === 'dark' ? 'Tema claro' : 'Tema escuro'} aria-label={theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'} onPress={alternar} />
        </div>
        <div className="border-t border-secondary pt-3">
          <ContaMenu perfil={perfil} />
        </div>
      </div>
    </aside>
  );
}

export default function AppShell({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="relative min-h-dvh bg-secondary lg:pl-[280px]">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-[280px] border-r border-secondary bg-primary lg:block" />
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:shadow-lg">Pular para o conteúdo</a>
      <MobileNavigationHeader><Lateral perfil={perfil} /></MobileNavigationHeader>
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex"><Lateral perfil={perfil} /></div>
      <motion.main
        id="conteudo"
        key={pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
        className="mx-auto w-full max-w-[1200px] px-4 pb-12 pt-8 md:px-10 md:pt-8"
      >
        <Outlet />
      </motion.main>
    </div>
  );
}
