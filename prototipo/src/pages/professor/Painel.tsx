import { useMemo, useState } from 'react';
import { Download01, Eye, MessageChatCircle, SearchLg, Send01 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Avatar } from '@/components/base/avatar/avatar';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { ProgressBar, ProgressBarBase } from '@/components/base/progress-indicators/progress-indicators';
import { Tabs } from '@/components/application/tabs/tabs';
import { Table, TableCard } from '@/components/application/table/table';
import { Card, PageHeader } from '@/components/app/ui';
import { CenaVazia } from '@/components/app/illustrations';
import { useDemo, pct } from '@/lib/store';
import { alunosAtencao, alunosPainel, conceitosErro, resumoTurma, type StatusAluno } from '@/data/turmas';

const statusInfo: Record<StatusAluno, { rotulo: string; cor: 'success' | 'brand' | 'warning' | 'gray' }> = {
  concluido: { rotulo: 'Concluído', cor: 'success' },
  andamento: { rotulo: 'Em andamento', cor: 'brand' },
  atrasado: { rotulo: 'Sem atividade', cor: 'warning' },
  'nao-iniciado': { rotulo: 'Não iniciado', cor: 'gray' },
};
const filtros = [
  { id: 'todos', label: 'Todos' },
  { id: 'andamento', label: 'Em andamento' },
  { id: 'concluido', label: 'Concluído' },
  { id: 'atrasado', label: 'Sem atividade' },
  { id: 'nao-iniciado', label: 'Não iniciado' },
];
const iniciais = (n: string) => n.split(' ').map((p) => p[0]).slice(0, 2).join('');

function Numero({ rotulo, valor, apoio }: { rotulo: string; valor: string; apoio: string }) {
  return (
    <div className="flex flex-col gap-1 p-6">
      <p className="text-sm font-medium text-tertiary">{rotulo}</p>
      <p className="font-display text-display-md font-bold text-primary">{valor}</p>
      <p className="text-sm text-tertiary">{apoio}</p>
    </div>
  );
}

export default function Painel({ somenteLeitura = false }: { somenteLeitura?: boolean }) {
  const { estado, mostrarToast } = useDemo();
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<StatusAluno | 'todos'>('todos');
  const turma = estado.turmas[0];

  const alunos = useMemo(() => {
    const q = busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return alunosPainel.filter((a) => (filtro === 'todos' || a.status === filtro) && a.nome.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q));
  }, [busca, filtro]);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow={<span className="inline-flex items-center gap-2">Painel da turma {somenteLeitura && <BadgeWithIcon type="pill-color" color="blue" size="sm" iconLeading={Eye}>Somente leitura · monitoria</BadgeWithIcon>}</span>}
        title={turma.nome}
        description="Desafio em andamento: triagem de chamados. A entrega é em 31/10."
        actions={!somenteLeitura && (
          <>
            <Button color="secondary" size="lg" iconLeading={Download01} onPress={() => mostrarToast('Relatório da turma exportado (CSV simulado)')}>Exportar</Button>
            <Button href="#/professor/atribuir" size="lg" iconLeading={Send01}>Atribuir desafio</Button>
          </>
        )}
      />

      <Card className="grid divide-y divide-border-secondary md:grid-cols-3 md:divide-x md:divide-y-0">
        <Numero rotulo="Entregas finalizadas" valor={`${resumoTurma.entregues} de ${resumoTurma.totalEstudantes}`} apoio="faltam 9 dias para o prazo" />
        <Numero rotulo="Progresso médio" valor={pct(turma.progressoMedio)} apoio="8 pontos a mais que na semana passada" />
        <Numero rotulo="Precisam de ajuda" valor={String(alunosAtencao.length)} apoio="veja quem são logo abaixo" />
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card as="section" aria-labelledby="ajuda-h">
          <div className="px-6 pt-6">
            <h2 id="ajuda-h" className="text-lg font-bold text-primary">Quem precisa de ajuda</h2>
            <p className="mt-0.5 text-sm text-tertiary">Uma mensagem curta costuma bastar para destravar.</p>
          </div>
          <ul className="mt-4 divide-y divide-border-secondary">
            {alunosAtencao.map((a) => (
              <li key={a.nome} className="flex items-center gap-4 px-6 py-4">
                <Avatar size="md" initials={iniciais(a.nome)} />
                <div className="min-w-0 flex-1">
                  <p className="text-md font-semibold text-primary">{a.nome}</p>
                  <p className="text-sm text-tertiary">{a.motivo}</p>
                </div>
                {!somenteLeitura && <Button color="secondary" size="sm" iconLeading={MessageChatCircle} onPress={() => mostrarToast(`Mensagem enviada para ${a.nome.split(' ')[0]}`)} aria-label={`Enviar mensagem para ${a.nome}`}>Mensagem</Button>}
              </li>
            ))}
          </ul>
        </Card>

        <Card as="section" aria-labelledby="erros-h" className="p-6">
          <h2 id="erros-h" className="text-lg font-bold text-primary">Onde a turma mais erra</h2>
          <p className="mt-0.5 text-sm text-tertiary">Parte dos estudantes que errou cada conceito.</p>
          <ul className="mt-5 flex flex-col gap-4">
            {conceitosErro.map((c) => (
              <li key={c.conceito}>
                <p className="mb-1.5 text-md text-secondary">{c.conceito}</p>
                <ProgressBar value={Math.round(c.taxa * 100)} labelPosition="right" />
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl bg-brand-primary p-4 text-md text-brand-secondary">Sugestão: retome “Validar antes de confiar” (Trilha 2, módulo 4) na próxima aula.</p>
        </Card>
      </div>

      <TableCard.Root className="rounded-[20px] ring-secondary">
        <div className="flex flex-col gap-4 border-b border-secondary px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-bold text-primary">Todos os estudantes</h2>
            <p className="text-sm text-tertiary">Mostrando {alunos.length} de {resumoTurma.totalEstudantes}</p>
          </div>
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <Tabs selectedKey={filtro} onSelectionChange={(k) => setFiltro(k as StatusAluno | 'todos')}>
              <Tabs.List type="button-minimal" size="sm" items={filtros} aria-label="Filtrar por situação">
                {(f) => <Tabs.Item id={f.id} label={f.label} />}
              </Tabs.List>
            </Tabs>
            <Input id="busca" aria-label="Buscar estudante" placeholder="Buscar estudante" icon={SearchLg} size="sm" value={busca} onChange={setBusca} className="md:w-56" />
          </div>
        </div>
        {alunos.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <CenaVazia className="w-40" />
            <p className="mt-3 text-md font-semibold text-primary">Nenhum estudante encontrado</p>
            <p className="mt-1 text-sm text-tertiary">Tente outro nome ou outra situação.</p>
            <Button color="link-color" size="md" className="mt-3" onPress={() => { setBusca(''); setFiltro('todos'); }}>Limpar filtros</Button>
          </div>
        ) : (
          <Table aria-label="Progresso por estudante">
            <Table.Header>
              <Table.Head id="nome" label="Estudante" isRowHeader className="w-full" />
              <Table.Head id="etapa" label="Etapa" />
              <Table.Head id="progresso" label="Progresso" className="min-w-44" />
              <Table.Head id="situacao" label="Situação" />
              <Table.Head id="atividade" label="Última atividade" />
            </Table.Header>
            <Table.Body items={alunos}>
              {(a) => (
                <Table.Row id={a.id}>
                  <Table.Cell>
                    <div className="flex items-center gap-3">
                      <Avatar size="sm" initials={iniciais(a.nome)} />
                      <span className="whitespace-nowrap text-sm font-semibold text-primary">{a.nome}</span>
                    </div>
                  </Table.Cell>
                  <Table.Cell className="whitespace-nowrap">{a.etapa === 'Implementação' ? 'Código' : a.etapa === 'Especificação' ? 'Plano' : a.etapa}</Table.Cell>
                  <Table.Cell><div className="flex items-center gap-3"><ProgressBarBase value={a.progresso * 100} /><span className="w-9 text-sm text-tertiary tabular-nums">{pct(a.progresso)}</span></div></Table.Cell>
                  <Table.Cell><Badge type="pill-color" color={statusInfo[a.status].cor} size="sm">{statusInfo[a.status].rotulo}</Badge></Table.Cell>
                  <Table.Cell className="whitespace-nowrap">{a.ultimaAtividade}</Table.Cell>
                </Table.Row>
              )}
            </Table.Body>
          </Table>
        )}
      </TableCard.Root>
    </div>
  );
}
