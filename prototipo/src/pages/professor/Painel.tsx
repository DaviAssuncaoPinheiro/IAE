import { useMemo, useState } from 'react';
import { ArrowRight, Download01, Eye, InfoCircle, SearchLg, Send01 } from '@untitledui/icons';
import type { AlunoPainel, PainelTurma, SituacaoAluno } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Select } from '@/components/base/select/select';
import { Avatar } from '@/components/base/avatar/avatar';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { ProgressBar, ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { Table, TableCard } from '@/components/application/table/table';
import { Card, PageHeader } from '@/components/app/ui';
import { CenaVazia } from '@/components/app/illustrations';
import {
  CarregandoBloco, Esqueleto, ErroBloco, SeletorTurma, Vazio, ajudaDimensao, dataHora, nota, ordemDimensoes,
  rotuloDimensao, rotuloEtapa, rotuloSituacao, useCarga, useTurmaEscolhida,
} from '@/components/professor/comum';
import { api } from '@/lib/api';
import { fmt, pct, useSessao } from '@/lib/sessao';

type Filtro = SituacaoAluno | 'todos';
const ordemSituacao: SituacaoAluno[] = ['precisa_ajuda', 'em_andamento', 'nao_iniciada', 'finalizada'];
const semAcento = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** Mesma regra de prazoRelativo (tela do estudante): dias de calendário entre hoje e a data do prazo, na hora local. */
function textoPrazo(iso: string) {
  const fim = new Date(iso);
  const hoje = new Date();
  if (Number.isNaN(fim.getTime())) return null;
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const dias = Math.round((dia(fim) - dia(hoje)) / 86_400_000);
  if (fim.getTime() < hoje.getTime()) return 'o prazo já terminou';
  if (dias <= 0) return 'o prazo termina hoje';
  if (dias === 1) return 'o prazo termina amanhã';
  return `faltam ${dias} dias para o prazo`;
}

function Numero({ rotulo, valor, apoio }: { rotulo: string; valor: string; apoio: string }) {
  return (
    <div className="flex flex-col gap-1 p-5 sm:p-6">
      <p className="text-sm font-medium text-tertiary">{rotulo}</p>
      <p className="font-display text-display-sm font-bold text-primary sm:text-display-md">{valor}</p>
      <p className="text-sm text-tertiary">{apoio}</p>
    </div>
  );
}

function exportarCsv(p: PainelTurma) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const linhas = [
    ['Estudante', 'Situação', 'Etapa', 'Nota final', 'Dicas usadas', 'Tokens', 'Motivo'],
    ...p.alunos.map((a) => [
      a.nome,
      rotuloSituacao[a.situacao].rotulo,
      a.etapa ? rotuloEtapa[a.etapa] : '',
      a.notaFinal == null ? '' : nota(a.notaFinal),
      a.dicasUsadas,
      a.tokens,
      a.motivo ?? '',
    ]),
  ];
  const csv = '﻿' + linhas.map((l) => l.map(esc).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `painel-${p.turma.nome.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Dimensoes({ p }: { p: PainelTurma }) {
  const porDim = new Map(p.dimensoes.map((d) => [d.dimensao, d.media]));
  return (
    <Card as="section" aria-labelledby="dim-h" className="p-5 sm:p-6">
      <h2 id="dim-h" className="text-lg font-bold text-primary">Média da turma na banca</h2>
      <p className="mt-0.5 text-sm text-tertiary">Nota de 0 a 10 em cada dimensão, considerando quem já rodou a banca.</p>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {ordemDimensoes.map((d) => {
          const media = porDim.get(d) ?? null;
          return (
            <li key={d} className="flex flex-col gap-2 rounded-2xl bg-secondary p-4">
              <p className="text-sm font-semibold text-secondary">{rotuloDimensao[d]}</p>
              {media == null ? (
                <p className="text-lg font-semibold text-tertiary">Sem dados</p>
              ) : (
                <p className="text-display-xs font-bold text-primary">
                  {nota(media)}<span className="text-md font-medium text-tertiary"> de 10</span>
                </p>
              )}
              <ProgressBarBase value={media == null ? 0 : media * 10} />
              <p className="text-xs text-tertiary">{ajudaDimensao[d]}</p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const linkEntrega = (base: string, a: AlunoPainel) => (a.entregaId ? `#${base}/entrega/${encodeURIComponent(a.entregaId)}` : null);

function PrecisamAjuda({ alunos, base }: { alunos: AlunoPainel[]; base: string }) {
  return (
    <Card as="section" aria-labelledby="ajuda-h">
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <h2 id="ajuda-h" className="text-lg font-bold text-primary">Quem precisa de ajuda</h2>
        <p className="mt-0.5 text-sm text-tertiary">Uma conversa curta costuma bastar para destravar.</p>
      </div>
      {alunos.length === 0 ? (
        <p className="px-5 py-6 text-md text-tertiary sm:px-6">Ninguém travado agora.</p>
      ) : (
        <ul className="mt-4 divide-y divide-border-secondary">
          {alunos.map((a) => (
            <li key={a.id} className="flex items-start gap-3 px-5 py-4 sm:px-6">
              <Avatar size="md" initials={a.iniciais} />
              <div className="min-w-0 flex-1">
                <p className="text-md font-semibold text-primary">{a.nome}</p>
                <p className="text-sm text-secondary">{a.motivo ?? 'Sem motivo registrado.'}</p>
                <p className="mt-0.5 text-xs text-tertiary">
                  {a.etapa ? `Etapa: ${rotuloEtapa[a.etapa]}` : 'Ainda não começou'}
                  {a.atualizadoEm ? ` · última atividade em ${dataHora(a.atualizadoEm)}` : ''}
                </p>
              </div>
              {linkEntrega(base, a) && (
                <Button href={linkEntrega(base, a)!} color="link-color" size="sm" iconTrailing={ArrowRight} aria-label={`Ver entrega de ${a.nome}`} className="mt-1 shrink-0">Ver entrega</Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function OndeErra({ erros }: { erros: PainelTurma['erros'] }) {
  const ordenados = [...erros].sort((a, b) => b.fracao - a.fracao);
  return (
    <Card as="section" aria-labelledby="erros-h" className="p-5 sm:p-6">
      <h2 id="erros-h" className="text-lg font-bold text-primary">Onde a turma mais erra</h2>
      <p className="mt-0.5 text-sm text-tertiary">Parte dos estudantes que falhou em cada verificação da banca.</p>
      {ordenados.length === 0 ? (
        <p className="mt-5 text-md text-tertiary">Ainda não há resultados da banca.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {ordenados.map((e) => (
            <li key={e.verificacao}>
              <p className="mb-1.5 text-md text-secondary">{e.rotulo}</p>
              <ProgressBar value={Math.round(e.fracao * 100)} labelPosition="right" />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function TabelaAlunos({ alunos, base }: { alunos: AlunoPainel[]; base: string }) {
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const contagem = useMemo(() => {
    const c: Record<Filtro, number> = { todos: alunos.length, finalizada: 0, em_andamento: 0, precisa_ajuda: 0, nao_iniciada: 0 };
    alunos.forEach((a) => { c[a.situacao] += 1; });
    return c;
  }, [alunos]);
  const visiveis = useMemo(() => {
    const q = semAcento(busca.trim());
    return alunos
      .filter((a) => (filtro === 'todos' || a.situacao === filtro) && semAcento(a.nome).includes(q))
      .sort((a, b) => ordemSituacao.indexOf(a.situacao) - ordemSituacao.indexOf(b.situacao) || a.nome.localeCompare(b.nome, 'pt-BR'));
  }, [alunos, busca, filtro]);

  const opcoes: { id: Filtro; label: string }[] = [
    { id: 'todos', label: `Todas as situações (${contagem.todos})` },
    ...(['finalizada', 'em_andamento', 'precisa_ajuda', 'nao_iniciada'] as const).map((s) => ({ id: s, label: `${rotuloSituacao[s].rotulo} (${contagem[s]})` })),
  ];

  return (
    <TableCard.Root className="rounded-[20px] ring-secondary">
      <div className="flex flex-col gap-4 border-b border-secondary px-5 py-5 sm:px-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-lg font-bold text-primary">Todos os estudantes</h2>
          <p className="text-sm text-tertiary" aria-live="polite">Mostrando {visiveis.length} de {alunos.length}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Select
            label="Situação"
            size="sm"
            selectedKey={filtro}
            onSelectionChange={(k) => { if (k != null) setFiltro(k as Filtro); }}
            items={opcoes}
            className="sm:w-60"
          >
            {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
          </Select>
          <Input label="Buscar" aria-label="Buscar estudante pelo nome" placeholder="Nome do estudante" icon={SearchLg} size="sm" value={busca} onChange={setBusca} className="sm:w-56" />
        </div>
      </div>
      {visiveis.length === 0 ? (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <CenaVazia className="w-40" />
          <p className="mt-3 text-md font-semibold text-primary">{alunos.length === 0 ? 'Nenhum estudante na turma ainda' : 'Nenhum estudante encontrado'}</p>
          <p className="mt-1 text-sm text-tertiary">{alunos.length === 0 ? 'Compartilhe o código de convite para os estudantes entrarem.' : 'Tente outro nome ou outra situação.'}</p>
          {alunos.length > 0 && <Button color="link-color" size="md" className="mt-3" onPress={() => { setBusca(''); setFiltro('todos'); }}>Limpar filtros</Button>}
        </div>
      ) : (
        <Table aria-label="Situação de cada estudante no desafio">
          <Table.Header>
            <Table.Head id="nome" label="Estudante" isRowHeader className="w-full" />
            <Table.Head id="situacao" label="Situação" />
            <Table.Head id="etapa" label="Etapa" />
            <Table.Head id="nota" label="Nota final" />
            <Table.Head id="dicas" label="Dicas usadas" />
            <Table.Head id="tokens" label="Tokens" />
            <Table.Head id="entrega" label="Entrega" />
          </Table.Header>
          <Table.Body items={visiveis}>
            {(a) => (
              <Table.Row id={a.id}>
                <Table.Cell>
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" initials={a.iniciais} />
                    <span className="whitespace-nowrap text-sm font-semibold text-primary">{a.nome}</span>
                  </div>
                </Table.Cell>
                <Table.Cell><Badge type="pill-color" color={rotuloSituacao[a.situacao].cor} size="sm">{rotuloSituacao[a.situacao].rotulo}</Badge></Table.Cell>
                <Table.Cell className="whitespace-nowrap">{a.etapa ? rotuloEtapa[a.etapa] : 'Não começou'}</Table.Cell>
                <Table.Cell className="whitespace-nowrap tabular-nums">{a.notaFinal == null ? <span className="text-quaternary">Sem nota</span> : <span className="font-semibold text-primary">{nota(a.notaFinal)}</span>}</Table.Cell>
                <Table.Cell className="tabular-nums">{a.dicasUsadas}</Table.Cell>
                <Table.Cell className="whitespace-nowrap tabular-nums">{fmt(a.tokens)}</Table.Cell>
                <Table.Cell className="whitespace-nowrap">
                  {linkEntrega(base, a)
                    ? <Button href={linkEntrega(base, a)!} color="link-color" size="sm" aria-label={`Ver entrega de ${a.nome}`}>Ver entrega</Button>
                    : <span className="text-quaternary">Sem entrega</span>}
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table>
      )}
    </TableCard.Root>
  );
}

function Conteudo({ p, base }: { p: PainelTurma; base: string }) {
  const ajuda = p.alunos.filter((a) => a.situacao === 'precisa_ajuda');
  const apoioPrazo = !p.atribuicao ? 'nenhum desafio atribuído' : (textoPrazo(p.atribuicao.prazo) ?? `prazo em ${dataHora(p.atribuicao.prazo)}`);

  return (
    <>
      <Card className="grid divide-y divide-border-secondary md:grid-cols-3 md:divide-x md:divide-y-0">
        <Numero rotulo="Entregas finalizadas" valor={`${p.finalizadas} de ${p.total}`} apoio={apoioPrazo} />
        <Numero rotulo="Progresso médio" valor={pct(p.progressoMedio)} apoio="das etapas do desafio" />
        <Numero rotulo="Precisam de ajuda" valor={String(p.precisamAjuda)} apoio={p.precisamAjuda === 0 ? 'ninguém travado agora' : 'veja quem são logo abaixo'} />
      </Card>

      <Dimensoes p={p} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <PrecisamAjuda alunos={ajuda} base={base} />
        <OndeErra erros={p.erros} />
      </div>

      <TabelaAlunos alunos={p.alunos} base={base} />
    </>
  );
}

function CarregandoPainel() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Carregando o painel…</span>
      <Card className="grid gap-6 p-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => <div key={i} className="flex flex-col gap-3"><Esqueleto className="h-4 w-1/2" /><Esqueleto className="h-10 w-2/3" /><Esqueleto className="h-3 w-3/4" /></div>)}
      </Card>
      <CarregandoBloco linhas={2} />
      <CarregandoBloco linhas={5} />
    </div>
  );
}

export default function Painel({ somenteLeitura = false }: { somenteLeitura?: boolean }) {
  const { usuario } = useSessao();
  const professor = useTurmaEscolhida(!somenteLeitura);
  const turmaId = somenteLeitura ? (usuario?.turmaId ?? null) : professor.turmaId;
  const painel = useCarga(turmaId ? () => api.turmas.painel(turmaId) : null, [turmaId]);
  const p = painel.dados;

  const titulo = p?.turma.nome ?? (somenteLeitura ? usuario?.turmaNome : professor.turma?.nome) ?? 'Painel da turma';
  const descricao = p
    ? p.atribuicao
      ? `Desafio: ${p.atribuicao.desafioTitulo}. Prazo em ${dataHora(p.atribuicao.prazo)}.`
      : 'Esta turma ainda não tem desafio atribuído.'
    : 'Acompanhe quem avançou, quem travou e onde a turma mais erra.';

  const eyebrow = (
    <span className="inline-flex flex-wrap items-center gap-2">
      Painel da turma
      {somenteLeitura && <BadgeWithIcon type="pill-color" color="blue" size="sm" iconLeading={Eye}>Somente leitura</BadgeWithIcon>}
    </span>
  );

  const acoes = !somenteLeitura && (
    <>
      {p && p.alunos.length > 0 && <Button color="secondary" size="lg" iconLeading={Download01} onPress={() => exportarCsv(p)}>Exportar CSV</Button>}
      <Button href={`#/professor/atribuir${turmaId ? `?turma=${encodeURIComponent(turmaId)}` : ''}`} size="lg" iconLeading={Send01}>Atribuir desafio</Button>
    </>
  );

  return (
    <div className="flex flex-col gap-8">
      <PageHeader eyebrow={eyebrow} title={titulo} description={descricao} actions={acoes || undefined} />

      {somenteLeitura && (
        <p className="flex items-start gap-3 rounded-2xl bg-utility-blue-50 p-4 text-md text-utility-blue-700 ring-1 ring-utility-blue-200">
          <InfoCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          Você vê o painel como monitor. Dá para acompanhar a turma, mas não atribuir desafios, exportar ou mudar limites.
        </p>
      )}

      {!somenteLeitura && (
        <>
          {professor.turmas.carregando && <CarregandoBloco linhas={1} texto="Carregando turmas…" />}
          {professor.turmas.erro && <ErroBloco mensagem={professor.turmas.erro} onTentar={professor.turmas.recarregar} />}
          {professor.turmas.dados && professor.turmas.dados.length === 0 && (
            <Vazio titulo="Você ainda não tem turmas" texto="Crie uma turma para ver o painel." acao={<Button href="#/professor/turmas" color="secondary" size="md">Ir para turmas</Button>} />
          )}
          {professor.turmas.dados && professor.turmas.dados.length > 1 && (
            <SeletorTurma turmas={professor.turmas.dados} turmaId={turmaId} onEscolher={professor.escolher} />
          )}
        </>
      )}

      {somenteLeitura && !usuario?.turmaId && (
        <Vazio titulo="Você ainda não está em uma turma" texto="Peça ao professor para incluir você como monitor de uma turma." />
      )}

      {painel.carregando && <CarregandoPainel />}
      {painel.erro && <ErroBloco mensagem={painel.erro} onTentar={painel.recarregar} titulo="Não foi possível carregar o painel" />}
      {p && <Conteudo p={p} base={somenteLeitura ? '/monitor' : '/professor'} />}
    </div>
  );
}
