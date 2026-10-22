import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, Info, LayoutDashboard, Plus, Send, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { PageHeader, Stagger, StaggerItem } from '@/components/app/page';
import { useDemo, pct } from '@/lib/store';
import type { Turma } from '@/data/turmas';

const cores = ['#0E5E57', '#5B3FD1', '#B4561F', '#1F5FA8', '#8A3B6F'];

function gerarCodigo(nome: string) {
  const prefixo = nome.replace(/[^A-Za-zÀ-ú]/g, '').slice(0, 3).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '') || 'TUR';
  const sufixo = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefixo}-${sufixo}`;
}

function iniciais(nome: string) {
  const partes = nome.replace(/·/g, ' ').split(/\s+/).filter((p) => p.length > 2 || /^[A-Z]$/.test(p));
  return (partes[0]?.[0] ?? 'T') + (partes[partes.length - 1]?.[0] ?? '');
}

function CartaoTurma({ t }: { t: Turma }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(t.codigoConvite); } catch { /* sem permissão: mantém só o feedback visual */ }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1600);
  };
  return (
    <StaggerItem as="article" className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition-[box-shadow,border-color,transform] hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-md">
      <div className="p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg text-[13px] font-semibold uppercase text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]" style={{ background: `linear-gradient(145deg, ${t.cor}, color-mix(in oklch, ${t.cor} 70%, black))` }} aria-hidden>
            {iniciais(t.nome)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-[-0.01em]">{t.nome}</h2>
            <p className="text-[13px] text-muted-foreground">{t.semestre} · {t.turno}</p>
          </div>
          <Badge variant="secondary" className="shrink-0"><Users aria-hidden /> {t.estudantes}</Badge>
        </div>
        <dl className="mt-5 grid grid-cols-3 gap-3">
          {[['Progresso', pct(t.progressoMedio)], ['Desafios', String(t.desafiosAtivos)], ['Cota usada', pct(t.usoCota)]].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-muted-foreground">{k}</dt>
              <dd className="num mt-0.5 text-xl font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <Progress value={t.progressoMedio * 100} className="mt-3 h-1.5" aria-label={`Progresso médio de ${t.nome}`} />
      </div>
      <div className="mt-auto flex items-center gap-2 border-t bg-muted/30 px-4 py-2.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <button onClick={copiar} className="flex items-center gap-1.5 rounded-md border border-dashed bg-background px-2 py-1 font-mono text-[12px] text-muted-foreground transition-colors hover:border-solid hover:text-foreground" aria-label={`Copiar código de convite ${t.codigoConvite}`}>
              {copiado ? <Check className="size-3.5 text-success" aria-hidden /> : <Copy className="size-3.5" aria-hidden />} {copiado ? 'Copiado' : t.codigoConvite}
            </button>
          </TooltipTrigger>
          <TooltipContent>Código de convite da turma</TooltipContent>
        </Tooltip>
        <div className="ml-auto flex gap-1">
          <Button asChild variant="ghost" size="sm"><Link to="/professor/atribuir" state={{ turmaId: t.id }}><Send /> Atribuir</Link></Button>
          <Button asChild variant="outline" size="sm"><Link to="/professor/painel"><LayoutDashboard /> Painel</Link></Button>
        </div>
      </div>
    </StaggerItem>
  );
}

export default function Turmas() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const [aberto, setAberto] = useState(false);
  const [nome, setNome] = useState('');
  const [disciplina, setDisciplina] = useState('Engenharia de Software');
  const [semestre, setSemestre] = useState('2026.2');
  const [turno, setTurno] = useState('Noturno');
  const [erro, setErro] = useState('');
  const total = estado.turmas.reduce((s, t) => s + t.estudantes, 0);

  const criar = (e: FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 3) { setErro('Dê um nome à turma (mínimo de 3 caracteres).'); return; }
    const nova: Turma = {
      id: `t-${Date.now()}`, nome: nome.trim(), disciplina, semestre, turno, codigoConvite: gerarCodigo(nome), estudantes: 0,
      progressoMedio: 0, desafiosAtivos: 0, usoCota: 0, cor: cores[estado.turmas.length % cores.length],
    };
    atualizar((s) => ({ turmas: [...s.turmas, nova] }));
    setAberto(false); setNome(''); setErro('');
    mostrarToast(`Turma criada. Código de convite: ${nova.codigoConvite}`);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Semestre 2026.2"
        title="Suas turmas"
        description={`${estado.turmas.length} turmas · ${total} estudantes matriculados`}
        actions={<Button onClick={() => setAberto(true)}><Plus /> Criar turma</Button>}
      />

      <Stagger className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {estado.turmas.map((t) => <CartaoTurma key={t.id} t={t} />)}
        <StaggerItem>
          <button onClick={() => setAberto(true)} className="group flex h-full min-h-[226px] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed text-muted-foreground transition-colors hover:border-primary/50 hover:bg-brand-soft/40 hover:text-foreground">
            <span className="grid size-10 place-items-center rounded-full bg-background shadow-sm ring-1 ring-border transition-transform group-hover:scale-105"><Plus className="size-5" aria-hidden /></span>
            <span className="text-sm font-medium text-foreground">Nova turma</span>
            <span className="max-w-[26ch] text-center text-[13px]">Gera um código de convite para os estudantes entrarem.</span>
          </button>
        </StaggerItem>
      </Stagger>

      <Dialog open={aberto} onOpenChange={(o) => { setAberto(o); if (!o) setErro(''); }}>
        <DialogContent className="sm:max-w-lg">
          <form onSubmit={criar} noValidate className="grid gap-5">
            <DialogHeader>
              <DialogTitle>Criar turma</DialogTitle>
              <DialogDescription>Os estudantes entram com o código de convite gerado ao final.</DialogDescription>
            </DialogHeader>
            <FieldGroup className="gap-5">
              <Field data-invalid={!!erro}>
                <FieldLabel htmlFor="nome-turma">Nome da turma</FieldLabel>
                <Input id="nome-turma" placeholder="Ex.: Engenharia de Software · Turma C" value={nome} onChange={(e) => { setNome(e.target.value); setErro(''); }} aria-invalid={!!erro} aria-describedby={erro ? 'erro-nome' : undefined} />
                {erro && <FieldError id="erro-nome">{erro}</FieldError>}
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="disciplina">Disciplina</FieldLabel>
                  <Select value={disciplina} onValueChange={setDisciplina}>
                    <SelectTrigger id="disciplina" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['Engenharia de Software', 'Projeto Integrador', 'Desenvolvimento Web'].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel htmlFor="semestre">Semestre</FieldLabel>
                  <Select value={semestre} onValueChange={setSemestre}>
                    <SelectTrigger id="semestre" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['2026.2', '2027.1'].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field>
                <FieldLabel id="turno-l">Turno</FieldLabel>
                <ToggleGroup type="single" variant="outline" value={turno} onValueChange={(v) => v && setTurno(v)} aria-labelledby="turno-l" className="w-full">
                  {['Matutino', 'Vespertino', 'Noturno'].map((t) => <ToggleGroupItem key={t} value={t} className="flex-1 data-[state=on]:bg-brand-soft data-[state=on]:text-brand-ink">{t}</ToggleGroupItem>)}
                </ToggleGroup>
              </Field>
              <p className="flex gap-2 rounded-lg bg-muted/60 p-3 text-[13px] text-muted-foreground"><Info className="mt-px size-4 shrink-0" aria-hidden /> <span>A turma começa com a cota padrão: 1.500.000 tokens no mês e 50.000 por estudante. Dá para ajustar depois em <strong className="font-medium text-foreground">Cota de uso</strong>.</span></p>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAberto(false)}>Cancelar</Button>
              <Button type="submit"><Plus /> Criar turma</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
