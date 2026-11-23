import { useState, type FormEvent } from 'react';
import { ArrowRight, Check, Copy01, Plus, Users01 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Select } from '@/components/base/select/select';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Card, PageHeader } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import type { Turma } from '@/data/turmas';

const cores = ['#0E5E57', '#5B3FD1', '#B4561F', '#1F5FA8', '#8A3B6F'];

function gerarCodigo(nome: string) {
  const prefixo = nome.replace(/[^A-Za-zÀ-ú]/g, '').slice(0, 3).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '') || 'TUR';
  return `${prefixo}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function CartaoTurma({ t }: { t: Turma }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(t.codigoConvite); } catch { /* sem permissão: só feedback visual */ }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1600);
  };
  return (
    <Card as="article" className="flex flex-col p-6">
      <h2 className="text-lg font-bold text-primary">{t.nome}</h2>
      <p className="mt-1 flex items-center gap-1.5 text-md text-tertiary"><Users01 className="size-4" aria-hidden /> {t.estudantes} estudantes · {t.turno} · {t.semestre}</p>
      <div className="mt-6">
        <p className="mb-2 text-sm font-medium text-secondary">Progresso médio</p>
        <ProgressBar value={Math.round(t.progressoMedio * 100)} labelPosition="right" />
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-5">
        <button onClick={copiar} className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary outline-focus-ring transition hover:bg-secondary_hover focus-visible:outline-2" aria-label={`Copiar código de convite ${t.codigoConvite}`}>
          {copiado ? <Check className="size-4 text-fg-success-primary" aria-hidden /> : <Copy01 className="size-4 text-fg-quaternary" aria-hidden />}
          {copiado ? 'Código copiado' : <>Convite: <span className="font-mono">{t.codigoConvite}</span></>}
        </button>
        <Button href="#/professor/painel" color="secondary" size="md" iconTrailing={ArrowRight}>Abrir painel</Button>
      </div>
    </Card>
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
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Semestre 2026.2"
        title="Suas turmas"
        description={`${estado.turmas.length} turmas e ${total} estudantes. Compartilhe o código de convite para os estudantes entrarem.`}
        actions={<Button size="lg" iconLeading={Plus} onPress={() => setAberto(true)}>Criar turma</Button>}
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {estado.turmas.map((t) => <CartaoTurma key={t.id} t={t} />)}
      </div>

      <ModalOverlay isOpen={aberto} onOpenChange={(o) => { setAberto(o); if (!o) setErro(''); }} isDismissable>
        <Modal className="max-w-[520px]">
          <Dialog aria-label="Criar turma">
            <form onSubmit={criar} noValidate>
              <div className="flex flex-col gap-5 p-6">
                <div>
                  <FeaturedIcon icon={Users01} color="brand" theme="light" size="lg" />
                  <h2 className="mt-4 text-lg font-bold text-primary">Criar turma</h2>
                  <p className="mt-1 text-md text-tertiary">Ao final, você recebe um código de convite para os estudantes.</p>
                </div>
                <Input id="nome-turma" label="Nome da turma" placeholder="Ex.: Engenharia de Software · Turma C" value={nome} onChange={(v) => { setNome(v); setErro(''); }} isInvalid={!!erro} hint={erro || undefined} size="md" />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Select label="Disciplina" aria-label="Disciplina" selectedKey={disciplina} onSelectionChange={(k) => setDisciplina(String(k))} items={['Engenharia de Software', 'Projeto Integrador', 'Desenvolvimento Web'].map((d) => ({ id: d, label: d }))}>
                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                  </Select>
                  <Select label="Semestre" aria-label="Semestre" selectedKey={semestre} onSelectionChange={(k) => setSemestre(String(k))} items={['2026.2', '2027.1'].map((d) => ({ id: d, label: d }))}>
                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <span id="turno-l" className="text-sm font-medium text-secondary">Turno</span>
                  <ButtonGroup aria-labelledby="turno-l" selectedKeys={[turno]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setTurno(String(v)); }} className="w-full">
                    {['Matutino', 'Vespertino', 'Noturno'].map((t) => <ButtonGroupItem key={t} id={t} className="flex-1 justify-center selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">{t}</ButtonGroupItem>)}
                  </ButtonGroup>
                </div>
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-secondary p-6 pt-5 sm:flex-row sm:justify-end">
                <Button color="secondary" size="lg" onPress={() => setAberto(false)}>Cancelar</Button>
                <Button type="submit" size="lg">Criar turma</Button>
              </div>
            </form>
          </Dialog>
        </Modal>
      </ModalOverlay>
    </div>
  );
}
