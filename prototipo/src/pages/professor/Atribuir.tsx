import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AlertCircle, ArrowRight, Calendar, Lightbulb02, Send01, Users01 } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import type { AtribuicaoResumo, DesafioCatalogo } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { Badge } from '@/components/base/badges/badges';
import { Card, PageHeader } from '@/components/app/ui';
import { CenaSucesso } from '@/components/app/illustrations';
import { type Carga, CarregandoBloco, ErroBloco, SeletorTurma, Vazio, dataHora, mensagemErro, useCarga, useTurmaEscolhida } from '@/components/professor/comum';
import { api } from '@/lib/api';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

const doisDig = (n: number) => String(n).padStart(2, '0');
const dataLocal = (d: Date) => `${d.getFullYear()}-${doisDig(d.getMonth() + 1)}-${doisDig(d.getDate())}`;
function emDias(dias: number) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return dataLocal(d);
}
function prazoData(data: string, hora: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^\d{2}:\d{2}$/.test(hora)) return null;
  const d = new Date(`${data}T${hora}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}
function prazoLongo(d: Date) {
  const dia = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `${dia}, às ${hora}`;
}

const nivelInfo = {
  1: { nome: 'Pergunta', texto: 'O tutor só faz perguntas que ajudam o estudante a pensar.' },
  2: { nome: 'Pista', texto: 'Perguntas e pistas de onde olhar, sem dizer o que fazer.' },
  3: { nome: 'Indicação', texto: 'Aponta o bloco ou a regra que precisa de atenção. Nunca dá a resposta pronta.' },
} as const;

function Passo({ n, titulo, children, descricao }: { n: number; titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <Card as="section" className="p-5 sm:p-6">
      <fieldset className="min-w-0">
        <legend className="flex items-center gap-3 text-lg font-bold text-primary">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-secondary text-sm text-brand-secondary" aria-hidden>{n}</span>
          <span><span className="sr-only">Passo {n}: </span>{titulo}</span>
        </legend>
        {descricao && <p className="mt-1 text-sm text-tertiary sm:pl-11">{descricao}</p>}
        <div className="mt-5">{children}</div>
      </fieldset>
    </Card>
  );
}

const cartao = ({ isSelected, isFocusVisible, isDisabled }: { isSelected: boolean; isFocusVisible: boolean; isDisabled: boolean }) => cx(
  'relative flex gap-3 rounded-2xl p-4 ring-1 transition outline-focus-ring',
  isDisabled ? 'cursor-not-allowed bg-secondary ring-secondary' : 'cursor-pointer',
  !isDisabled && (isSelected ? 'bg-brand-primary ring-2 ring-brand' : 'ring-secondary hover:bg-primary_hover'),
  isFocusVisible && 'outline-2 outline-offset-2',
);

function CartaoDesafio({ d, jaAtribuido }: { d: DesafioCatalogo; jaAtribuido: boolean }) {
  return (
    <AriaRadio value={d.id} isDisabled={!d.disponivel} className={cartao} aria-describedby={`desafio-${d.id}-resumo`}>
      {({ isSelected }) => (
        <>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-2">
              <span className={cx('text-md font-semibold', d.disponivel ? 'text-primary' : 'text-tertiary')}>{d.titulo}</span>
              {!d.disponivel && <Badge type="pill-color" color="gray" size="sm">Em breve</Badge>}
              {jaAtribuido && <Badge type="pill-color" color="warning" size="sm">Já atribuído a esta turma</Badge>}
            </span>
            <span className="mt-0.5 block text-sm text-tertiary">{d.trilha} · {d.duracao}</span>
            <span id={`desafio-${d.id}-resumo`} className="mt-2 block text-sm text-secondary">{d.resumo}</span>
            {d.competencias.length > 0 && (
              <span className="mt-3 flex flex-wrap gap-1.5" aria-label="Competências">
                {d.competencias.map((c) => <Badge key={c} type="color" color={d.disponivel ? 'brand' : 'gray'} size="sm">{c}</Badge>)}
              </span>
            )}
          </span>
          {d.disponivel && <RadioButtonBase isSelected={isSelected} className="mt-1" />}
        </>
      )}
    </AriaRadio>
  );
}

function ListaAtribuicoes({ carga, turmaNome }: { carga: Carga<AtribuicaoResumo[]>; turmaNome: string }) {
  return (
    <section aria-labelledby="atribuicoes-h" className="flex flex-col gap-4">
      <div>
        <h2 id="atribuicoes-h" className="text-lg font-bold text-primary">Já atribuídos a esta turma</h2>
        <p className="mt-0.5 text-sm text-tertiary">{turmaNome}</p>
      </div>
      {carga.carregando && <CarregandoBloco linhas={2} />}
      {carga.erro && <ErroBloco mensagem={carga.erro} onTentar={carga.recarregar} />}
      {carga.dados && carga.dados.length === 0 && <Vazio titulo="Nenhum desafio atribuído ainda" texto="Quando você atribuir, ele aparece aqui com o prazo." />}
      {carga.dados && carga.dados.length > 0 && (
        <Card>
          <ul className="divide-y divide-border-secondary">
            {[...carga.dados].sort((a, b) => b.criadaEm.localeCompare(a.criadaEm)).map((a) => {
              const vencido = new Date(a.prazo).getTime() < Date.now();
              return (
                <li key={a.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-md font-semibold text-primary">{a.desafioTitulo}</p>
                    <p className="text-sm text-tertiary">Prazo: {dataHora(a.prazo)} · dicas até o nível {a.nivelMaximoDica}</p>
                  </div>
                  <Badge type="pill-color" color={vencido ? 'gray' : 'success'} size="sm">{vencido ? 'Prazo encerrado' : 'Aberto'}</Badge>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </section>
  );
}

export default function Atribuir() {
  const { aviso } = useSessao();
  const { turmas, turmaId, turma, escolher } = useTurmaEscolhida();
  const desafios = useCarga(api.desafios.listar, []);
  const atribuicoes = useCarga(turmaId ? () => api.atribuicoes.listar(turmaId) : null, [turmaId]);

  const [desafioId, setDesafioId] = useState<string | null>(null);
  const [data, setData] = useState(() => emDias(14));
  const [hora, setHora] = useState('23:59');
  const [nivel, setNivel] = useState<1 | 2 | 3>(2);
  const [enviando, setEnviando] = useState(false);
  const [erroServidor, setErroServidor] = useState('');
  const [sucesso, setSucesso] = useState<{ atribuicao: AtribuicaoResumo; estudantes: number } | null>(null);

  const disponiveis = useMemo(() => (desafios.dados ?? []).filter((d) => d.disponivel), [desafios.dados]);
  useEffect(() => {
    if (!desafioId && disponiveis[0]) setDesafioId(disponiveis[0].id);
  }, [desafioId, disponiveis]);
  useEffect(() => { setErroServidor(''); }, [turmaId, desafioId, data, hora, nivel]);

  const desafio = disponiveis.find((d) => d.id === desafioId) ?? null;
  const prazo = prazoData(data, hora);
  const prazoInvalido = !prazo || prazo.getTime() <= Date.now();
  const hoje = emDias(0);
  const erroData = !/^\d{4}-\d{2}-\d{2}$/.test(data) ? 'Escolha uma data de entrega.'
    : data < hoje ? 'Essa data já passou. Escolha uma data a partir de hoje.'
    : null;
  const erroHora = !erroData && prazoInvalido
    ? (/^\d{2}:\d{2}$/.test(hora) ? 'Esse horário de hoje já passou. Escolha um horário mais tarde ou outro dia.' : 'Escolha um horário.')
    : null;
  const jaAtribuidos = new Set((atribuicoes.dados ?? []).map((a) => a.desafioId));
  const jaAtribuido = !!desafioId && jaAtribuidos.has(desafioId);
  const pronto = !!turma && !!desafio && !prazoInvalido && !jaAtribuido && !atribuicoes.carregando;

  const atribuir = async (e: FormEvent) => {
    e.preventDefault();
    if (!pronto || !turma || !desafio || !prazo) return;
    setEnviando(true);
    setErroServidor('');
    try {
      const a = await api.atribuicoes.criar({ turmaId: turma.id, desafioId: desafio.id, prazo: prazo.toISOString(), nivelMaximoDica: nivel });
      setSucesso({ atribuicao: a, estudantes: turma.estudantes });
      aviso(`Desafio atribuído à turma ${turma.nome}`);
      atribuicoes.recarregar();
    } catch (err) {
      setErroServidor(mensagemErro(err, 'Não foi possível atribuir o desafio.'));
    } finally {
      setEnviando(false);
    }
  };

  const cabecalho = (
    <PageHeader eyebrow="Atribuição" title="Atribuir desafio" description="Escolha a turma, o desafio e o prazo. O desafio aparece na hora na tela de início dos estudantes da turma." />
  );

  if (turmas.carregando || desafios.carregando) {
    return <div className="flex flex-col gap-8">{cabecalho}<CarregandoBloco linhas={3} /><CarregandoBloco linhas={4} /></div>;
  }
  if (turmas.erro || desafios.erro) {
    return (
      <div className="flex flex-col gap-8">
        {cabecalho}
        <ErroBloco mensagem={(turmas.erro || desafios.erro)!} onTentar={() => { if (turmas.erro) turmas.recarregar(); if (desafios.erro) desafios.recarregar(); }} />
      </div>
    );
  }
  if ((turmas.dados ?? []).length === 0) {
    return (
      <div className="flex flex-col gap-8">
        {cabecalho}
        <Vazio titulo="Você ainda não tem turmas" texto="Crie uma turma antes de atribuir um desafio." acao={<Button href="#/professor/turmas" size="lg" iconTrailing={ArrowRight}>Ir para turmas</Button>} />
      </div>
    );
  }

  if (sucesso) {
    const { atribuicao: a, estudantes } = sucesso;
    return (
      <div className="flex flex-col gap-8">
        {cabecalho}
        <Card as="section" aria-labelledby="sucesso-h" className="flex flex-col items-center px-6 py-10 text-center" role="status">
          <CenaSucesso className="w-40" />
          <h2 id="sucesso-h" className="mt-4 text-display-xs font-bold text-primary">Desafio atribuído</h2>
          <p className="mt-2 max-w-lg text-md text-tertiary">
            {a.desafioTitulo} foi para a turma {a.turmaNome}.{' '}
            {estudantes > 0
              ? `Ele já aparece na tela de início ${estudantes === 1 ? 'do estudante da turma' : `dos ${estudantes} estudantes da turma`}. Quem entrar depois também vê.`
              : 'Ele aparece na tela de início de quem entrar na turma.'}
          </p>
          <p className="mt-1 text-md text-secondary">Prazo: {dataHora(a.prazo)} · dicas até o nível {a.nivelMaximoDica}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button href={`#/professor/painel?turma=${encodeURIComponent(a.turmaId)}`} size="lg" iconTrailing={ArrowRight}>Ver painel da turma</Button>
            <Button color="secondary" size="lg" onPress={() => { setSucesso(null); setDesafioId(null); }}>Atribuir outro desafio</Button>
          </div>
        </Card>
      </div>
    );
  }

  const min = emDias(0);

  return (
    <form onSubmit={atribuir} className="flex flex-col gap-8" noValidate aria-label="Atribuir desafio">
      {cabecalho}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Passo n={1} titulo="Para qual turma?">
            <SeletorTurma turmas={turmas.dados ?? []} turmaId={turmaId} onEscolher={escolher} />
            {turma && (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-tertiary">
                <Users01 className="size-4" aria-hidden /> {turma.estudantes} {turma.estudantes === 1 ? 'estudante' : 'estudantes'} · convite <span className="font-mono">{turma.codigoConvite}</span>
              </p>
            )}
          </Passo>

          <Passo n={2} titulo="Qual desafio?" descricao="Nesta fase, só a triagem de chamados está pronta. Os outros chegam em breve.">
            {(desafios.dados ?? []).length === 0 ? (
              <p className="text-md text-tertiary">Nenhum desafio no catálogo.</p>
            ) : (
              <AriaRadioGroup aria-label="Desafio" value={desafioId} onChange={setDesafioId} className="flex flex-col gap-3">
                {[...(desafios.dados ?? [])].sort((a, b) => Number(b.disponivel) - Number(a.disponivel)).map((d) => (
                  <CartaoDesafio key={d.id} d={d} jaAtribuido={jaAtribuidos.has(d.id)} />
                ))}
              </AriaRadioGroup>
            )}
          </Passo>

          <Passo n={3} titulo="Prazo e ajuda do tutor">
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-secondary">Data de entrega</span>
                <input
                  type="date"
                  min={min}
                  className={cx('w-full rounded-lg bg-primary px-3.5 py-2.5 text-md text-primary shadow-xs ring-1 ring-primary outline-none ring-inset focus:ring-2 focus:ring-brand', erroData && 'ring-2 ring-error')}
                  value={data}
                  onChange={(e) => setData(e.target.value)}
                  aria-invalid={!!erroData}
                  aria-describedby={erroData ? 'data-erro prazo-ajuda' : 'prazo-ajuda'}
                  required
                />
                {erroData && <span id="data-erro" role="alert" className="text-sm font-medium text-error-primary">{erroData}</span>}
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-secondary">Horário</span>
                <input
                  type="time"
                  className={cx('w-full rounded-lg bg-primary px-3.5 py-2.5 text-md text-primary shadow-xs ring-1 ring-primary outline-none ring-inset focus:ring-2 focus:ring-brand', erroHora && 'ring-2 ring-error')}
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  aria-invalid={!!erroHora}
                  aria-describedby={erroHora ? 'hora-erro prazo-ajuda' : 'prazo-ajuda'}
                  required
                />
              </label>
              {erroHora && <p id="hora-erro" role="alert" className="text-sm font-medium text-error-primary sm:col-span-2">{erroHora}</p>}
            </div>
            <div id="prazo-ajuda" className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-tertiary">Atalhos:</span>
              {[7, 14, 21].map((d) => {
                const alvo = emDias(d);
                return (
                  <Button key={d} color="secondary" size="xs" onPress={() => setData(alvo)} aria-pressed={data === alvo} className={cx(data === alvo && 'bg-brand-primary text-brand-secondary ring-brand')}>
                    +{d} dias
                  </Button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-col gap-2 border-t border-secondary pt-6">
              <span id="nivel-l" className="flex items-center gap-1.5 text-sm font-medium text-secondary">
                <Lightbulb02 className="size-4 text-fg-brand-secondary" aria-hidden /> Até que nível o tutor pode ajudar?
              </span>
              <p className="text-sm text-tertiary">O tutor nunca entrega a resposta. Você escolhe o quanto ele pode chegar perto dela.</p>
              <ButtonGroup
                aria-labelledby="nivel-l"
                selectionMode="single"
                disallowEmptySelection
                selectedKeys={[String(nivel)]}
                onSelectionChange={(k) => { const v = [...k][0]; if (v) setNivel(Number(v) as 1 | 2 | 3); }}
                className="mt-1 w-full"
              >
                {([1, 2, 3] as const).map((n) => (
                  <ButtonGroupItem key={n} id={String(n)} className="flex-1 justify-center selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand">
                    {n}. {nivelInfo[n].nome}
                  </ButtonGroupItem>
                ))}
              </ButtonGroup>
              <p className="text-sm text-secondary" aria-live="polite">Nível {nivel}: {nivelInfo[nivel].texto}</p>
            </div>
          </Passo>
        </div>

        <aside className="xl:sticky xl:top-8" aria-labelledby="resumo-h">
          <Card className="overflow-hidden">
            <div className="bg-brand-primary p-6">
              <p id="resumo-h" className="text-sm font-semibold text-brand-secondary">Resumo</p>
              <p className="mt-1 text-lg font-bold text-primary">{desafio?.titulo ?? 'Escolha um desafio'}</p>
            </div>
            <dl className="flex flex-col gap-4 p-6 text-md">
              <div className="flex gap-3">
                <Users01 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden />
                <div>
                  <dt className="sr-only">Turma</dt>
                  <dd className="font-semibold text-primary">
                    {turma?.nome ?? 'Escolha a turma'}
                    {turma && (
                      <span className="block font-normal text-tertiary">
                        {turma.estudantes === 0 ? 'Nenhum estudante ainda' : `Aparece no início de ${turma.estudantes} ${turma.estudantes === 1 ? 'estudante' : 'estudantes'}`}
                      </span>
                    )}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Calendar className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden />
                <div>
                  <dt className="sr-only">Prazo</dt>
                  <dd className={cx('first-letter:uppercase', prazoInvalido ? 'text-error-primary' : 'text-secondary')}>{prazoInvalido || !prazo ? 'Prazo inválido' : prazoLongo(prazo)}</dd>
                </div>
              </div>
              <div className="flex gap-3">
                <Lightbulb02 className="mt-0.5 size-5 shrink-0 text-fg-quaternary" aria-hidden />
                <div>
                  <dt className="sr-only">Tutor</dt>
                  <dd className="text-secondary">Dicas até o nível {nivel} ({nivelInfo[nivel].nome.toLowerCase()})</dd>
                </div>
              </div>
            </dl>
            <div className="flex flex-col gap-3 border-t border-secondary p-6 pt-5">
              {jaAtribuido && <p className="text-sm text-warning-primary">Este desafio já foi atribuído a esta turma.</p>}
              {erroServidor && (
                <p role="alert" className="flex items-start gap-2 rounded-xl bg-error-primary p-3 text-sm font-medium text-error-primary">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {erroServidor}
                </p>
              )}
              <Button type="submit" size="xl" className="w-full" isDisabled={!pronto} isLoading={enviando} showTextWhileLoading iconLeading={Send01}>
                Atribuir desafio
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {turma && <ListaAtribuicoes carga={atribuicoes} turmaNome={turma.nome} />}
    </form>
  );
}
