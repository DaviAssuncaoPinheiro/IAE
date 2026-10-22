import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, LabelList, XAxis, YAxis } from 'recharts';
import { AlertTriangle, CalendarClock, Coins, Download, Eye, Hourglass, Lightbulb, MessageCircle, Search, Send, TrendingUp, Upload, UserX, Zap } from 'lucide-react';
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { PageHeader, Stagger, StaggerItem } from '@/components/app/page';
import { useDemo, fmt, pct } from '@/lib/store';
import { cn } from '@/lib/utils';
import { alunosAtencao, alunosPainel, conceitosErro, resumoTurma, type StatusAluno } from '@/data/turmas';

const statusInfo: Record<StatusAluno, { rotulo: string; badge: string; cor: string }> = {
  concluido: { rotulo: 'Concluído', badge: 'border-success/30 bg-success-soft text-success', cor: 'var(--success)' },
  andamento: { rotulo: 'Em andamento', badge: 'border-primary/25 bg-brand-soft text-brand-ink', cor: 'var(--primary)' },
  atrasado: { rotulo: 'Sem atividade', badge: 'border-warning/30 bg-warning-soft text-warning', cor: 'var(--warning)' },
  'nao-iniciado': { rotulo: 'Não iniciado', badge: 'bg-secondary text-secondary-foreground', cor: 'color-mix(in oklch, var(--muted-foreground) 45%, transparent)' },
};

const iconeAtencao = { inatividade: UserX, cota: Coins, dependencia: Zap };
const iniciais = (n: string) => n.split(' ').filter(Boolean).map((p) => p[0]).slice(0, 2).join('');

const chartConfig = { taxa: { label: 'Estudantes com erro', color: 'var(--chart-1)' } } satisfies ChartConfig;

function Kpi({ rotulo, valor, sufixo, detalhe, tendencia, icone: Icone, alerta }: { rotulo: string; valor: number; sufixo?: string; detalhe: string; tendencia: string; icone: typeof TrendingUp; alerta?: boolean }) {
  return (
    <Card className={cn('@container/card h-full gap-4 bg-gradient-to-t shadow-xs', alerta ? 'border-destructive/25 from-danger-soft/70 to-card' : 'from-primary/[0.04] to-card dark:from-primary/[0.07]')}>
      <CardHeader>
        <CardDescription className="truncate">{rotulo}</CardDescription>
        <CardAction><Icone className={cn('size-4', alerta ? 'text-danger' : 'text-muted-foreground')} aria-hidden /></CardAction>
        <CardTitle className="num col-span-2 flex items-center gap-2.5 text-[30px] font-semibold leading-none">
          <span><NumberTicker value={valor} />{sufixo && <span className="text-muted-foreground">{sufixo}</span>}</span>
          <Badge variant="outline" className={cn('text-xs font-medium tracking-normal', alerta ? 'border-destructive/30 text-danger' : 'text-muted-foreground')}>{tendencia}</Badge>
        </CardTitle>
      </CardHeader>
      <CardFooter className="text-[13px] text-muted-foreground">{detalhe}</CardFooter>
    </Card>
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

  const dadosConceitos = conceitosErro.map((c) => ({ ...c, taxa: Math.round(c.taxa * 100) }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={<>Painel da turma {somenteLeitura && <Badge variant="outline" className="border-tutor/30 bg-tutor-soft font-sans text-[11.5px] normal-case tracking-normal text-tutor"><Eye aria-hidden /> Somente leitura · monitoria</Badge>}</>}
        title={turma.nome}
        description={<span className="flex flex-wrap items-center gap-x-2">Desafio ativo: <strong className="font-medium text-foreground">Triagem automática de chamados de suporte</strong><span className="inline-flex items-center gap-1"><CalendarClock className="size-4" aria-hidden /> prazo 31/10</span></span>}
        actions={!somenteLeitura && (
          <>
            <Button variant="outline" onClick={() => mostrarToast('Relatório da turma exportado (CSV simulado)')}><Download /> Exportar</Button>
            <Button asChild><Link to="/professor/atribuir"><Send /> Atribuir desafio</Link></Button>
          </>
        )}
      />

      <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StaggerItem><Kpi rotulo="Progresso médio" valor={Math.round(turma.progressoMedio * 100)} sufixo="%" tendencia="+8 p.p." detalhe="em relação à semana passada" icone={TrendingUp} /></StaggerItem>
        <StaggerItem><Kpi rotulo="Entregas finalizadas" valor={resumoTurma.entregues} sufixo={`/${resumoTurma.totalEstudantes}`} tendencia="9 dias" detalhe="até o prazo de 31/10" icone={Upload} /></StaggerItem>
        <StaggerItem><Kpi rotulo="Precisam de atenção" valor={alunosAtencao.length} tendencia="revisar" detalhe="inatividade, cota ou dependência do tutor" icone={AlertTriangle} alerta /></StaggerItem>
        <StaggerItem><Kpi rotulo="Cota da turma usada" valor={Math.round(usoCota * 100)} sufixo="%" tendencia="no ritmo" detalhe={`${fmt(871_400)} de ${fmt(estado.cota.limiteTurma)} tokens`} icone={Coins} /></StaggerItem>
      </Stagger>

      <Card aria-labelledby="dist-h" className="gap-4 py-5">
        <CardHeader className="px-5">
          <CardTitle id="dist-h" className="whitespace-nowrap text-[15px]">Situação no desafio</CardTitle>
          <CardAction>
            <ul className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-[13px] text-muted-foreground">
              {distrib.map(([s, n]) => (
                <li key={s} className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px]" style={{ background: statusInfo[s].cor }} aria-hidden />{statusInfo[s].rotulo} <strong className="num font-semibold text-foreground">{n}</strong></li>
              ))}
            </ul>
          </CardAction>
        </CardHeader>
        <CardContent className="px-5">
          <div className="flex h-3 gap-1 overflow-hidden rounded-full" role="img" aria-label={distrib.map(([s, n]) => `${statusInfo[s].rotulo}: ${n}`).join(', ')}>
            {distrib.map(([s, n]) => <span key={s} className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(n / resumoTurma.totalEstudantes) * 100}%`, background: statusInfo[s].cor }} />)}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card aria-labelledby="conc-h" className="gap-4">
          <CardHeader>
            <CardTitle id="conc-h" className="text-[15px]">Conceitos com mais erro</CardTitle>
            <CardDescription>% de estudantes que falharam em critérios do conceito</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="aspect-auto h-[232px] w-full" role="img" aria-label={conceitosErro.map((c) => `${c.conceito}: ${pct(c.taxa)}`).join('; ')}>
              <BarChart accessibilityLayer data={dadosConceitos} layout="vertical" margin={{ left: 0, right: 44 }}>
                <YAxis dataKey="conceito" type="category" tickLine={false} axisLine={false} width={214} tick={({ x, y, payload }: { x: number; y: number; payload: { value: string } }) => <text x={x - 6} y={y} dy={4} textAnchor="end" fontSize={12.5} className="fill-muted-foreground">{payload.value}</text>} />
                <XAxis type="number" dataKey="taxa" hide domain={[0, 100]} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel formatter={(v, _n, item) => (<span className="flex w-full justify-between gap-4"><span className="text-muted-foreground">{item.payload.conceito}</span><span className="num font-medium">{v as number}% · {item.payload.alunos} estudantes</span></span>)} />} />
                <Bar dataKey="taxa" radius={6} barSize={22} fill="var(--color-taxa)" fillOpacity={0.9}>
                  <LabelList dataKey="taxa" position="right" offset={8} className="fill-foreground" fontSize={12} formatter={(v: number) => `${v}%`} />
                </Bar>
              </BarChart>
            </ChartContainer>
            <p className="mt-3 flex gap-2.5 rounded-lg border border-warning/25 bg-warning-soft/60 p-3 text-[13.5px] leading-snug text-foreground/80"><Lightbulb className="mt-px size-4 shrink-0 text-warning" aria-hidden /> <span><strong className="font-medium text-foreground">Sugestão:</strong> revisar “Validar antes de confiar” (Trilha 2, módulo 4) na próxima aula. 18 estudantes confiaram na saída do modelo sem conferir.</span></p>
          </CardContent>
        </Card>

        <Card aria-labelledby="aten-h" className="gap-0 py-0">
          <CardHeader className="border-b py-4">
            <CardTitle id="aten-h" className="flex items-center gap-2 text-[15px]"><AlertTriangle className="size-4 text-danger" aria-hidden /> Precisam de atenção</CardTitle>
            <CardAction><Badge variant="outline" className="border-destructive/30 bg-danger-soft text-danger">{alunosAtencao.length}</Badge></CardAction>
          </CardHeader>
          <ul className="divide-y">
            {alunosAtencao.map((a) => {
              const Ic = iconeAtencao[a.tipo];
              return (
                <li key={a.nome} className="flex items-start gap-3 px-5 py-3.5">
                  <span className="relative">
                    <Avatar className="size-9"><AvatarFallback className="text-xs font-medium">{iniciais(a.nome)}</AvatarFallback></Avatar>
                    <span className="absolute -bottom-1 -right-1 grid size-4.5 place-items-center rounded-full bg-card ring-2 ring-card"><Ic className="size-3 text-danger" aria-hidden /></span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium">{a.nome}</p>
                    <p className="text-[13px] leading-snug text-muted-foreground">{a.motivo}</p>
                  </div>
                  {!somenteLeitura && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon-sm" onClick={() => mostrarToast(`Mensagem enviada para ${a.nome.split(' ')[0]}`)} aria-label={`Enviar mensagem para ${a.nome}`}><MessageCircle /></Button>
                      </TooltipTrigger>
                      <TooltipContent>Enviar mensagem</TooltipContent>
                    </Tooltip>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <Card aria-labelledby="alunos-h" className="gap-0 overflow-hidden py-0">
        <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3.5">
          <h2 id="alunos-h" className="mr-auto text-[15px] font-semibold">Progresso por estudante</h2>
          <Tabs value={filtro} onValueChange={(v) => setFiltro(v as StatusAluno | 'todos')}>
            <TabsList aria-label="Filtrar por situação" className="h-8">
              {(['todos', 'andamento', 'concluido', 'atrasado', 'nao-iniciado'] as const).map((f) => (
                <TabsTrigger key={f} value={f} className="px-2.5 text-[12.5px]">{f === 'todos' ? 'Todos' : statusInfo[f].rotulo}</TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="relative w-full sm:w-56">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <label htmlFor="busca" className="sr-only">Buscar estudante</label>
            <Input id="busca" className="h-8 pl-8 text-[13.5px]" placeholder="Buscar estudante" value={busca} onChange={(e) => setBusca(e.target.value)} />
          </div>
        </div>
        <Table className="min-w-[780px]">
          <TableHeader className="bg-muted/50">
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Estudante</TableHead>
              <TableHead>Etapa atual</TableHead>
              <TableHead className="w-[190px]">Progresso</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="text-right">Dicas</TableHead>
              <TableHead className="text-right">Tokens</TableHead>
              <TableHead className="pr-5">Última atividade</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alunos.map((a) => (
              <TableRow key={a.id}>
                <TableHead scope="row" className="h-auto py-2.5 pl-5 font-medium text-foreground">
                  <span className="flex items-center gap-2.5">
                    <Avatar className="size-7"><AvatarFallback className="text-[10.5px] font-medium">{iniciais(a.nome)}</AvatarFallback></Avatar>
                    {a.nome}
                  </span>
                </TableHead>
                <TableCell className="text-muted-foreground">{a.etapa}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Progress value={a.progresso * 100} className="h-1.5 [&>[data-slot=progress-indicator]]:bg-(--cor)" style={{ '--cor': statusInfo[a.status].cor } as React.CSSProperties} aria-label={`Progresso de ${a.nome}`} />
                    <span className="num w-9 shrink-0 text-right font-mono text-xs text-muted-foreground">{pct(a.progresso)}</span>
                  </div>
                </TableCell>
                <TableCell><Badge variant="outline" className={statusInfo[a.status].badge}>{statusInfo[a.status].rotulo}</Badge></TableCell>
                <TableCell className={cn('num text-right font-mono text-[13px]', a.dicas >= 7 ? 'font-semibold text-danger' : 'text-muted-foreground')}>{a.dicas}</TableCell>
                <TableCell className={cn('num text-right font-mono text-[13px]', a.tokens > 45000 ? 'font-semibold text-danger' : 'text-muted-foreground')}>{fmt(a.tokens)}</TableCell>
                <TableCell className="pr-5 text-muted-foreground"><span className="inline-flex items-center gap-1.5">{a.ultimaAtividade.startsWith('há') && <Hourglass className="size-3.5" aria-hidden />}{a.ultimaAtividade}</span></TableCell>
              </TableRow>
            ))}
            {alunos.length === 0 && (
              <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Nenhum estudante encontrado com esse filtro. <button className="font-medium text-primary hover:underline" onClick={() => { setBusca(''); setFiltro('todos'); }}>Limpar filtros</button></TableCell></TableRow>
            )}
          </TableBody>
        </Table>
        <p className="border-t px-5 py-3 text-[13px] text-muted-foreground">Mostrando {alunos.length} de {resumoTurma.totalEstudantes} estudantes</p>
      </Card>
    </div>
  );
}
