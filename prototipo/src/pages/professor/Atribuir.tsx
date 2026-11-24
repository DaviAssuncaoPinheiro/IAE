import { useState, type FormEvent, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, Check, Lightbulb02, Send01, Users01 } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import { Button } from '@/components/base/buttons/button';
import { Toggle } from '@/components/base/toggle/toggle';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { Badge } from '@/components/base/badges/badges';
import { Card, PageHeader } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { catalogoDesafios } from '@/data/turmas';

const HOJE = '2026-10-22';
function somarDias(dias: number) {
  const d = new Date(`${HOJE}T12:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}
function dataLonga(data: string, hora: string) {
  if (!data) return '—';
  const d = new Date(`${data}T${hora || '23:59'}:00`);
  return `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}, ${hora}`;
}

function Passo({ n, titulo, children }: { n: number; titulo: string; children: ReactNode }) {
  return (
    <Card as="section" className="p-6">
      <fieldset>
        <legend className="mb-5 flex items-center gap-3 text-lg font-bold text-primary">
          <span className="grid size-8 place-items-center rounded-full bg-brand-secondary text-sm text-brand-secondary">{n}</span> {titulo}
        </legend>
        {children}
      </fieldset>
    </Card>
  );
}

const cartao = ({ isSelected, isFocusVisible }: { isSelected: boolean; isFocusVisible: boolean }) => cx(
  'relative flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 transition outline-focus-ring',
  isSelected ? 'bg-brand-primary ring-2 ring-brand' : 'ring-secondary hover:bg-primary_hover',
  isFocusVisible && 'outline-2 outline-offset-2',
);

const nivelInfo = { 1: 'Só perguntas que fazem pensar.', 2: 'Perguntas e pistas de onde olhar.', 3: 'Até apontar o bloco que resolve. Nunca a resposta pronta.' } as const;

export default function Atribuir() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const loc = useLocation() as { state?: { turmaId?: string } };
  const [turmaId, setTurmaId] = useState(loc.state?.turmaId ?? 'pi-2');
  const [desafioId, setDesafioId] = useState('triagem-chamados');
  const [data, setData] = useState('2026-11-07');
  const [hora, setHora] = useState('23:59');
  const [nivel, setNivel] = useState<1 | 2 | 3>(3);
  const [diario, setDiario] = useState(true);
  const turma = estado.turmas.find((t) => t.id === turmaId)!;
  const desafio = catalogoDesafios.find((d) => d.id === desafioId)!;
  const dataInvalida = !data || data <= HOJE;
  const jaAtribuido = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === desafioId);

  const atribuir = (e: FormEvent) => {
    e.preventDefault();
    if (dataInvalida || jaAtribuido) return;
    atualizar((s) => ({
      atribuicoes: [...s.atribuicoes, { id: `at-${Date.now()}`, turmaId, desafioId, prazo: `${data}T${hora}`, nivelMaximoDica: nivel }],
      turmas: s.turmas.map((t) => (t.id === turmaId ? { ...t, desafiosAtivos: t.desafiosAtivos + 1 } : t)),
    }));
    mostrarToast(`Desafio atribuído a ${turma.estudantes} estudantes`);
    navegar('/professor/painel');
  };

  const campo = 'w-full rounded-xl bg-primary px-3.5 py-2.5 text-md text-primary shadow-xs ring-1 ring-primary outline-none focus:ring-2 focus:ring-brand';

  return (
    <form onSubmit={atribuir} className="flex flex-col gap-8" noValidate>
      <PageHeader eyebrow="Atribuição" title="Atribuir desafio" description="Escolha a turma, o desafio e o prazo. Os estudantes são avisados na hora." />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Passo n={1} titulo="Para qual turma?">
            <AriaRadioGroup aria-label="Turma" value={turmaId} onChange={setTurmaId} className="grid gap-3 md:grid-cols-3">
              {estado.turmas.map((t) => (
                <AriaRadio key={t.id} value={t.id} className={cartao}>
                  {({ isSelected }) => (<>
                    <span className="flex-1">
                      <span className="block text-md font-semibold text-primary">{t.nome}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary"><Users01 className="size-4" aria-hidden /> {t.estudantes} estudantes · {t.turno}</span>
                    </span>
                    <RadioButtonBase isSelected={isSelected} className="mt-1" />
                  </>)}
                </AriaRadio>
              ))}
            </AriaRadioGroup>
          </Passo>

          <Passo n={2} titulo="Qual desafio?">
            <AriaRadioGroup aria-label="Desafio" value={desafioId} onChange={setDesafioId} className="flex flex-col gap-3">
              {catalogoDesafios.map((d) => {
                const ativo = estado.atribuicoes.some((a) => a.turmaId === turmaId && a.desafioId === d.id);
                const embreve = d.trilha === 'Em breve';
                return (
                  <AriaRadio key={d.id} value={d.id} isDisabled={embreve} className={(r) => cx(cartao(r), embreve && 'cursor-not-allowed opacity-55 hover:bg-transparent')}>
                    {({ isSelected }) => (<>
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-2 text-md font-semibold text-primary">{d.titulo}{ativo && <Badge type="pill-color" color="warning" size="sm">Já atribuído a esta turma</Badge>}{embreve && <Badge type="pill-color" color="gray" size="sm">Em breve</Badge>}</span>
                        <span className="mt-0.5 block text-sm text-tertiary">{d.descricao}</span>
                      </span>
                      <RadioButtonBase isSelected={isSelected} className="mt-1" />
                    </>)}
                  </AriaRadio>
                );
              })}
            </AriaRadioGroup>
          </Passo>

          <Passo n={3} titulo="Prazo e ajuda do tutor">
            <div className="grid gap-4 md:grid-cols-[1fr_160px]">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-secondary">Data de entrega</span>
                <input id="data" type="date" min={somarDias(1)} className={cx(campo, dataInvalida && 'ring-2 ring-error_subtle')} value={data} onChange={(e) => setData(e.target.value)} aria-invalid={dataInvalida} aria-describedby="data-ajuda" />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-secondary">Horário</span>
                <input id="hora" type="time" className={campo} value={hora} onChange={(e) => setHora(e.target.value)} />
              </label>
            </div>
            <div id="data-ajuda" className="mt-3 flex flex-wrap items-center gap-2">
              {dataInvalida ? <p className="mr-1 text-sm font-medium text-error-primary">Escolha uma data a partir de amanhã.</p> : <span className="mr-1 text-sm text-tertiary">Atalhos:</span>}
              {[['+7 dias', 7], ['+14 dias', 14], ['+21 dias', 21]].map(([r, d]) => (
                <Button key={r} color="secondary" size="xs" onPress={() => setData(somarDias(d as number))} className={cx(data === somarDias(d as number) && 'bg-brand-primary text-brand-secondary ring-brand')}>{r as string}</Button>
              ))}
            </div>

            <div className="mt-7 grid gap-6 border-t border-secondary pt-6 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <span id="nivel-l" className="flex items-center gap-1.5 text-sm font-medium text-secondary"><Lightbulb02 className="size-4 text-fg-brand-secondary" aria-hidden /> Até que nível o tutor pode ajudar?</span>
                <ButtonGroup aria-labelledby="nivel-l" selectedKeys={[String(nivel)]} onSelectionChange={(k) => { const v = [...k][0]; if (v) setNivel(Number(v) as 1 | 2 | 3); }} className="w-full">
                  {([1, 2, 3] as const).map((n) => <ButtonGroupItem key={n} id={String(n)} className="flex-1 justify-center selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">Nível {n}</ButtonGroupItem>)}
                </ButtonGroup>
                <p className="text-sm text-tertiary">{nivelInfo[nivel]}</p>
              </div>
              <div className="min-w-0"><Toggle className="w-full" isSelected={diario} onChange={setDiario} label="Diário de decisões obrigatório" hint="A entrega só termina com o diário completo." size="md" /></div>
            </div>
          </Passo>
        </div>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-8">
          <Card className="overflow-hidden">
            <div className="bg-brand-primary p-6">
              <p className="text-sm font-semibold text-brand-secondary">Resumo</p>
              <p className="mt-1 text-lg font-bold text-primary">{desafio.titulo}</p>
            </div>
            <dl className="flex flex-col gap-4 p-6 text-md">
              <div className="flex gap-3"><Users01 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden /><div><dt className="sr-only">Turma</dt><dd className="font-semibold text-primary">{turma.nome}<span className="block font-normal text-tertiary">{turma.estudantes} estudantes serão avisados</span></dd></div></div>
              <div className="flex gap-3"><Calendar className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden /><div><dt className="sr-only">Prazo</dt><dd className={cx('first-letter:uppercase', dataInvalida ? 'text-error-primary' : 'text-secondary')}>{dataInvalida ? 'Prazo inválido' : dataLonga(data, hora)}</dd></div></div>
              <div className="flex gap-3"><Lightbulb02 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden /><div><dt className="sr-only">Tutor</dt><dd className="text-secondary">Dicas até o nível {nivel}{diario ? ' · diário obrigatório' : ''}</dd></div></div>
            </dl>
            <div className="border-t border-secondary p-6 pt-5">
              <Button type="submit" size="xl" className="w-full" isDisabled={dataInvalida || jaAtribuido} iconLeading={jaAtribuido ? Check : Send01}>{jaAtribuido ? 'Já atribuído' : 'Atribuir desafio'}</Button>
            </div>
          </Card>
          <Card className="p-6">
            <p className="text-md font-bold text-primary">O que a turma vai fazer</p>
            <ol className="mt-4 flex flex-col gap-3 text-md text-secondary">
              {[
                ['Plano', 'responde 4 perguntas antes de montar'],
                ['Montar', 'liga os blocos e testa com 8 chamados'],
                ['Resultado', 'recebe a nota em 7 critérios'],
                ['Diário', 'explica o que aceitou da IA e por quê'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-secondary text-xs font-bold text-brand-secondary">{i + 1}</span>
                  <span><strong className="font-semibold text-primary">{t}:</strong> {d}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 border-t border-secondary pt-4 text-sm text-tertiary">Não exige programação. Leva cerca de 30 minutos, depois das 4 aulas da trilha.</p>
          </Card>
        </aside>
      </div>
    </form>
  );
}
