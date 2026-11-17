import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, Check, Copy01, Plus, Send01, Users01 } from '@untitledui/icons';
import type { NovaTurmaEntrada, TurmaResumo } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Select } from '@/components/base/select/select';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Dialog, Modal, ModalOverlay } from '@/components/application/modals/modal';
import { Card, PageHeader } from '@/components/app/ui';
import { CarregandoBloco, ErroBloco, Vazio, mensagemErro, rotuloTurno, useCarga } from '@/components/professor/comum';
import { api } from '@/lib/api';
import { useSessao } from '@/lib/sessao';

function semestres() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const atual = agora.getMonth() < 6 ? `${ano}.1` : `${ano}.2`;
  const proximo = agora.getMonth() < 6 ? `${ano}.2` : `${ano + 1}.1`;
  return [atual, proximo];
}

function CartaoTurma({ t }: { t: TurmaResumo }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try { await navigator.clipboard.writeText(t.codigoConvite); } catch { /* sem permissão: mostra o código mesmo assim */ }
    setCopiado(true);
    window.setTimeout(() => setCopiado(false), 1800);
  };
  const enc = encodeURIComponent(t.id);
  return (
    <Card as="article" className="flex flex-col p-6" aria-labelledby={`turma-${t.id}`}>
      <p className="text-sm font-semibold text-brand-secondary">{t.disciplina}</p>
      <h2 id={`turma-${t.id}`} className="mt-1 text-lg font-bold text-primary">{t.nome}</h2>
      <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-md text-tertiary">
        <Users01 className="size-4" aria-hidden /> {t.estudantes} {t.estudantes === 1 ? 'estudante' : 'estudantes'} · {rotuloTurno[t.turno]} · {t.semestre}
      </p>
      <div className="mt-6">
        <p className="mb-2 text-sm font-medium text-secondary">Progresso médio</p>
        <ProgressBar value={Math.round(t.progressoMedio * 100)} labelPosition="right" />
      </div>
      <p className="mt-4 text-sm text-tertiary">
        {t.atribuicoes === 0 ? 'Nenhum desafio atribuído ainda.' : `${t.atribuicoes} ${t.atribuicoes === 1 ? 'desafio atribuído' : 'desafios atribuídos'}.`}
      </p>
      <div className="mt-5 flex flex-col gap-3 border-t border-secondary pt-5">
        <button
          type="button"
          onClick={copiar}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary outline-focus-ring transition hover:bg-secondary_hover focus-visible:outline-2 focus-visible:outline-offset-2"
          aria-label={`Copiar código de convite ${t.codigoConvite}`}
        >
          {copiado ? <Check className="size-4 text-fg-success-primary" aria-hidden /> : <Copy01 className="size-4 text-fg-quaternary" aria-hidden />}
          {copiado ? 'Código copiado' : <>Convite: <span className="font-mono">{t.codigoConvite}</span></>}
        </button>
        <span className="sr-only" role="status">{copiado ? 'Código copiado' : ''}</span>
        <div className="flex flex-wrap gap-2">
          <Button href={`#/professor/painel?turma=${enc}`} color="secondary" size="md" iconTrailing={ArrowRight}>Abrir painel</Button>
          <Button href={`#/professor/atribuir?turma=${enc}`} color="tertiary" size="md" iconLeading={Send01}>Atribuir desafio</Button>
        </div>
      </div>
    </Card>
  );
}

type Erros = Partial<Record<'nome' | 'disciplina' | 'semestre', string>>;

function validar(e: NovaTurmaEntrada): Erros {
  const erros: Erros = {};
  if (e.nome.trim().length < 3) erros.nome = 'Dê um nome à turma com pelo menos 3 letras.';
  else if (e.nome.trim().length > 80) erros.nome = 'Use no máximo 80 caracteres.';
  if (e.disciplina.trim().length < 3) erros.disciplina = 'Informe a disciplina com pelo menos 3 letras.';
  if (!/^\d{4}\.[12]$/.test(e.semestre)) erros.semestre = 'Escolha o semestre.';
  return erros;
}

function ModalCriarTurma({ aberto, onFechar, onCriada }: { aberto: boolean; onFechar: () => void; onCriada: (t: TurmaResumo) => void }) {
  const opcoesSemestre = semestres();
  const vazio: NovaTurmaEntrada = { nome: '', disciplina: '', semestre: opcoesSemestre[0], turno: 'noite' };
  const [form, setForm] = useState<NovaTurmaEntrada>(vazio);
  const [erros, setErros] = useState<Erros>({});
  const [erroServidor, setErroServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [tentou, setTentou] = useState(false);

  const mudar = <K extends keyof NovaTurmaEntrada>(k: K, v: NovaTurmaEntrada[K]) => {
    const novo = { ...form, [k]: v };
    setForm(novo);
    setErroServidor('');
    if (tentou) setErros(validar(novo));
  };

  const fechar = () => {
    if (enviando) return;
    setForm(vazio); setErros({}); setErroServidor(''); setTentou(false);
    onFechar();
  };

  const criar = async (ev: FormEvent) => {
    ev.preventDefault();
    setTentou(true);
    const e = validar(form);
    setErros(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setErroServidor('');
    try {
      const t = await api.turmas.criar({ ...form, nome: form.nome.trim(), disciplina: form.disciplina.trim() });
      setEnviando(false);
      onCriada(t);
      setForm(vazio); setErros({}); setTentou(false);
    } catch (err) {
      setEnviando(false);
      setErroServidor(mensagemErro(err, 'Não foi possível criar a turma.'));
    }
  };

  return (
    <ModalOverlay isOpen={aberto} onOpenChange={(o) => { if (!o) fechar(); }} isDismissable={!enviando}>
      <Modal className="max-w-[520px]">
        <Dialog aria-labelledby="criar-turma-h">
          <form onSubmit={criar} noValidate>
            <div className="flex flex-col gap-5 p-6">
              <div>
                <FeaturedIcon icon={Users01} color="brand" theme="light" size="lg" />
                <h2 id="criar-turma-h" className="mt-4 text-lg font-bold text-primary">Criar turma</h2>
                <p className="mt-1 text-md text-tertiary">Ao final, você recebe um código de convite para os estudantes entrarem.</p>
              </div>
              <Input
                id="nome-turma"
                label="Nome da turma"
                placeholder="Ex.: Engenharia de Software, Turma C"
                value={form.nome}
                onChange={(v) => mudar('nome', v)}
                isInvalid={!!erros.nome}
                hint={erros.nome}
                isRequired
                autoFocus
              />
              <Input
                id="disciplina-turma"
                label="Disciplina"
                placeholder="Ex.: Engenharia de Software"
                value={form.disciplina}
                onChange={(v) => mudar('disciplina', v)}
                isInvalid={!!erros.disciplina}
                hint={erros.disciplina}
                isRequired
              />
              <Select
                label="Semestre"
                selectedKey={form.semestre}
                onSelectionChange={(k) => { if (k != null) mudar('semestre', String(k)); }}
                items={opcoesSemestre.map((s) => ({ id: s, label: s }))}
                isInvalid={!!erros.semestre}
                hint={erros.semestre}
              >
                {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
              </Select>
              <div className="flex flex-col gap-1.5">
                <span id="turno-l" className="text-sm font-medium text-secondary">Turno</span>
                <ButtonGroup
                  aria-labelledby="turno-l"
                  selectionMode="single"
                  disallowEmptySelection
                  selectedKeys={[form.turno]}
                  onSelectionChange={(k) => { const v = [...k][0]; if (v) mudar('turno', String(v) as NovaTurmaEntrada['turno']); }}
                  className="w-full"
                >
                  {(['manha', 'tarde', 'noite'] as const).map((t) => (
                    <ButtonGroupItem key={t} id={t} className="flex-1 justify-center selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">{rotuloTurno[t]}</ButtonGroupItem>
                  ))}
                </ButtonGroup>
              </div>
              {erroServidor && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-error-primary p-3 text-sm font-medium text-error-primary">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {erroServidor}
                </p>
              )}
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-secondary p-6 pt-5 sm:flex-row sm:justify-end">
              <Button color="secondary" size="lg" onPress={fechar} isDisabled={enviando}>Cancelar</Button>
              <Button type="submit" size="lg" isLoading={enviando} showTextWhileLoading>Criar turma</Button>
            </div>
          </form>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}

export default function Turmas() {
  const { aviso } = useSessao();
  const turmas = useCarga(api.turmas.listar, []);
  const [aberto, setAberto] = useState(false);
  const lista = turmas.dados ?? [];
  const total = lista.reduce((s, t) => s + t.estudantes, 0);

  const criada = (t: TurmaResumo) => {
    turmas.setDados([...lista, t]);
    setAberto(false);
    aviso(`Turma criada. Código de convite: ${t.codigoConvite}`);
  };

  const descricao = turmas.dados
    ? `${lista.length} ${lista.length === 1 ? 'turma' : 'turmas'} e ${total} ${total === 1 ? 'estudante' : 'estudantes'}. Compartilhe o código de convite: o estudante digita o código na tela de início e entra na turma.`
    : 'Compartilhe o código de convite: o estudante digita o código na tela de início e entra na turma.';

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Turmas"
        title="Suas turmas"
        description={descricao}
        actions={<Button size="lg" iconLeading={Plus} onPress={() => setAberto(true)}>Criar turma</Button>}
      />

      {turmas.carregando && (
        <div className="grid gap-6 md:grid-cols-2">
          <CarregandoBloco linhas={4} />
          <CarregandoBloco linhas={4} className="max-md:hidden" />
        </div>
      )}
      {turmas.erro && <ErroBloco mensagem={turmas.erro} onTentar={turmas.recarregar} />}
      {turmas.dados && lista.length === 0 && (
        <Vazio titulo="Você ainda não tem turmas" texto="Crie a primeira turma para receber um código de convite e atribuir desafios." />
      )}
      {lista.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {lista.map((t) => <CartaoTurma key={t.id} t={t} />)}
        </div>
      )}

      <ModalCriarTurma aberto={aberto} onFechar={() => setAberto(false)} onCriada={criada} />
    </div>
  );
}
