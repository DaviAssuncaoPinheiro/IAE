import { Fragment, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpenText, ChevronsUpDown, CloudCheck, Eye, FlaskConical, Gauge, House, LayoutDashboard, Loader2, LogOut, Moon, RotateCcw, Send, Sun, Users,
} from 'lucide-react';
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger, useSidebar,
} from '@/components/ui/sidebar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { LogoMark } from '@/components/app/brand';
import { useDemo, fmt } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { usuarios, rotuloPerfil, type Perfil } from '@/data/usuarios';

type Item = { to: string; rotulo: string; icone: typeof House; match?: string };

const navs: Record<Perfil, Item[]> = {
  estudante: [
    { to: '/estudante', rotulo: 'Início', icone: House },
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
const subtitulo: Record<Perfil, string> = { estudante: 'Eng. de Software · Turma A', professor: 'UNIFACS · 2026.2', monitor: 'Monitoria · Turma A' };

const etapas: Record<string, string> = { especificacao: 'Especificação', ambiente: 'Implementação', resultado: 'Resultado', diario: 'Diário de decisões' };

function migalhas(pathname: string): { rotulo: string; to?: string }[] {
  if (pathname === '/estudante') return [{ rotulo: 'Início' }];
  if (pathname === '/estudante/modulo') return [{ rotulo: 'Trilha 2 · APIs de IA', to: '/estudante' }, { rotulo: 'Módulo 4 de 6' }];
  if (pathname.startsWith('/estudante/desafio')) {
    const slug = pathname.split('/').pop() ?? '';
    return [{ rotulo: 'Desafios', to: '/estudante' }, { rotulo: 'Triagem de chamados', to: '/estudante/desafio/especificacao' }, { rotulo: etapas[slug] ?? '' }];
  }
  const mapa: Record<string, string> = { turmas: 'Turmas', atribuir: 'Atribuir desafio', painel: 'Painel da turma', cota: 'Cota de uso' };
  const fim = pathname.split('/').pop() ?? '';
  return [{ rotulo: pathname.startsWith('/monitor') ? 'Monitoria' : 'Gestão' }, { rotulo: mapa[fim] ?? '' }];
}

function NavUser({ perfil }: { perfil: Perfil }) {
  const { isMobile } = useSidebar();
  const navegar = useNavigate();
  const { atualizar, reiniciar, mostrarToast } = useDemo();
  const u = usuarios[perfil];
  const trocar = (p: string) => {
    atualizar({ perfil: p as Perfil });
    navegar(inicioPorPerfil[p as Perfil]);
  };
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" aria-label="Menu do perfil" className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground">
              <Avatar className="size-8 rounded-lg">
                <AvatarFallback className="rounded-lg bg-brand-soft text-xs font-semibold text-brand-ink">{u.iniciais}</AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">{u.nome}</span>
                <span className="truncate text-xs text-muted-foreground">{rotuloPerfil[perfil]}</span>
              </div>
              <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-lg" side={isMobile ? 'bottom' : 'right'} align="end" sideOffset={4}>
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <Avatar className="size-8 rounded-lg"><AvatarFallback className="rounded-lg bg-brand-soft text-xs font-semibold text-brand-ink">{u.iniciais}</AvatarFallback></Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{u.nome}</span>
                  <span className="truncate text-xs text-muted-foreground">{u.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="eyebrow py-1">Trocar perfil · demonstração</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={perfil} onValueChange={trocar}>
              {(Object.keys(usuarios) as Perfil[]).map((p) => (
                <DropdownMenuRadioItem key={p} value={p}>
                  <span className="grid leading-tight">
                    <span>{usuarios[p].nome}</span>
                    <span className="text-xs text-muted-foreground">{rotuloPerfil[p]}</span>
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onSelect={() => { reiniciar(); navegar('/login'); mostrarToast('Demonstração reiniciada'); }}>
                <RotateCcw /> Reiniciar demonstração
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => { atualizar({ perfil: null }); navegar('/login'); }}>
                <LogOut /> Sair
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function CotaSidebar() {
  const { estado } = useDemo();
  const limite = estado.cota.limitePorEstudante;
  const restante = Math.max(0, limite - estado.tokensUsados);
  const uso = estado.tokensUsados / limite;
  return (
    <div className="rounded-xl border bg-background/70 p-3.5 shadow-xs group-data-[collapsible=icon]:hidden">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">Cota de IA · outubro</span>
        <span className={`size-1.5 rounded-full ${uso > 0.8 ? 'bg-danger' : 'bg-success'}`} aria-hidden />
      </div>
      <p className="num mt-1.5 text-lg font-semibold">{fmt(restante)}</p>
      <p className="text-xs text-muted-foreground">tokens restantes de {fmt(limite)}</p>
      <Progress value={uso * 100} className="mt-2.5 h-1.5" aria-label="Uso da cota individual" />
    </div>
  );
}

function AppSidebar({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to={inicioPorPerfil[perfil]} onClick={() => setOpenMobile(false)}>
                <LogoMark />
                <span className="grid flex-1 text-left leading-tight">
                  <span className="truncate text-[15px] font-semibold tracking-[-0.02em]">AgentLab</span>
                  <span className="truncate text-xs text-muted-foreground">{subtitulo[perfil]}</span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{perfil === 'estudante' ? 'Aprender' : perfil === 'professor' ? 'Gestão' : 'Monitoria'}</SidebarGroupLabel>
          <SidebarMenu aria-label="Navegação principal">
            {navs[perfil].map((n) => {
              const ativo = n.match ? pathname.startsWith(n.match) : pathname === n.to;
              return (
                <SidebarMenuItem key={n.to}>
                  <SidebarMenuButton asChild isActive={ativo} tooltip={n.rotulo}>
                    <Link to={n.to} onClick={() => setOpenMobile(false)} aria-current={ativo ? 'page' : undefined}>
                      <n.icone />
                      <span>{n.rotulo}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
        {perfil === 'monitor' && (
          <div className="mx-2 rounded-xl border border-dashed bg-background/60 p-3 text-xs leading-relaxed text-muted-foreground group-data-[collapsible=icon]:hidden">
            <Eye className="mb-1.5 size-4 text-tutor" aria-hidden />
            Acesso de monitoria: você acompanha o painel, mas não altera turmas, prazos ou cotas.
          </div>
        )}
      </SidebarContent>
      <SidebarFooter>
        {perfil === 'estudante' && <CotaSidebar />}
        <p className="px-2 text-[11px] leading-snug text-muted-foreground group-data-[collapsible=icon]:hidden">Protótipo acadêmico · respostas de IA e correções são simuladas.</p>
        <NavUser perfil={perfil} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function IndicadorSalvamento() {
  const { salvando, estado } = useDemo();
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground" aria-live="polite">
      {salvando ? (
        <><Loader2 className="size-3.5 animate-spin" aria-hidden /> Salvando…</>
      ) : (
        <><CloudCheck className="size-4 text-success" aria-hidden /> {estado.salvoEm ? `Salvo às ${estado.salvoEm}` : 'Salvo automaticamente'}</>
      )}
    </span>
  );
}

function AlternarTema() {
  const { theme, alternar } = useTheme();
  const escuro = theme === 'dark';
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" onClick={alternar} aria-label={escuro ? 'Usar tema claro' : 'Usar tema escuro'} aria-pressed={escuro}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={theme} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }} className="grid">
              {escuro ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </motion.span>
          </AnimatePresence>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{escuro ? 'Tema claro' : 'Tema escuro'}</TooltipContent>
    </Tooltip>
  );
}

export default function AppShell({ perfil }: { perfil: Perfil }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const trilha = migalhas(pathname);
  return (
    <SidebarProvider style={{ '--sidebar-width': '15.5rem' } as React.CSSProperties}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:shadow-lg">Pular para o conteúdo</a>
      <AppSidebar perfil={perfil} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md md:rounded-t-xl md:px-5">
          <SidebarTrigger className="-ml-1" aria-label="Alternar barra lateral" />
          <Separator orientation="vertical" className="mx-1.5 data-[orientation=vertical]:h-4" />
          <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap">
              {trilha.map((m, i) => (
                <Fragment key={i}>
                  {i > 0 && <BreadcrumbSeparator className={i < trilha.length - 1 ? 'hidden md:block' : 'hidden sm:block'} />}
                  <BreadcrumbItem className={i < trilha.length - 1 ? 'hidden md:inline-flex' : 'truncate'}>
                    {i === trilha.length - 1 ? <BreadcrumbPage className="truncate">{m.rotulo}</BreadcrumbPage> : m.to ? <BreadcrumbLink asChild><Link to={m.to}>{m.rotulo}</Link></BreadcrumbLink> : <span>{m.rotulo}</span>}
                  </BreadcrumbItem>
                </Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            {perfil === 'estudante' && <span className="hidden md:inline-flex"><IndicadorSalvamento /></span>}
            <Badge variant="outline" className="hidden border-dashed font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground lg:inline-flex">Modo demonstração</Badge>
            <AlternarTema />
          </div>
        </header>
        <motion.div
          id="conteudo"
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
          className="mx-auto w-full max-w-[1320px] px-4 pb-14 pt-6 md:px-7 md:pt-7"
        >
          <Outlet />
        </motion.div>
      </SidebarInset>
    </SidebarProvider>
  );
}
