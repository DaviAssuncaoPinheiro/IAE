import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, XCircle } from '@untitledui/icons';
import type { AlunoPainel, Decisao, Entrega, Especificacao, TutorEstado } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Avatar } from '@/components/base/avatar/avatar';
import { Badge, BadgeWithIcon } from '@/components/base/badges/badges';
import { Card, PageHeader } from '@/components/app/ui';
import { NotaCircular } from '@/components/agente/NotaCircular';
import { META, resumoBloco } from '@/components/agente/blocos';
import { ROTULO_STATUS, rotuloVerificacao } from '@/components/desafio/textos';
import { CarregandoBloco, ErroBloco, dataHora, nota, ordemDimensoes, rotuloDimensao, rotuloSituacao, useCarga } from '@/components/professor/comum';
import { api } from '@/lib/api';
import { fmt, useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

interface Dados {
  entrega: Entrega;
  aluno: AlunoPainel | null;
  tutor: TutorEstado | null;
}

/** Busca a entrega e, em paralelo, o painel da atribuição (para o nome do estudante) e o tutor (para as dicas). */
async function carregar(id: string): Promise<Dados> {
  const entrega = await api.entregas.obter(id);
  const [painel, tutor] = await Promise.all([
    api.turmas.painelDaAtribuicao(entrega.atribuicao.turmaId, entrega.atribuicao.id).catch(() => null),
    api.entregas.tutor(id).catch(() => null),
  ]);
  return { entrega, aluno: painel?.alunos.find((a) => a.entregaId === id) ?? null, tutor };
}

const rotuloDecisao: Record<Decisao, { rotulo: string; cor: 'success' | 'brand' | 'gray' }> = {
  aceitou: { rotulo: 'Aceitou', cor: 'success' },
  adaptou: { rotulo: 'Adaptou', cor: 'brand' },
  descartou: { rotulo: 'Descartou', cor: 'gray' },
};

function Secao({ id, titulo, apoio, children, className }: { id: string; titulo: string; apoio?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Card as="section" aria-labelledby={id} className={cx('p-5 sm:p-6', className)}>
      <h2 id={id} className="text-lg font-bold text-primary">{titulo}</h2>
      {apoio && <p className="mt-0.5 text-sm text-tertiary">{apoio}</p>}
      <div className="mt-5">{children}</div>
    </Card>
  );
}

const SemTexto = () => <span className="text-quaternary">Não preenchido</span>;

function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-sm font-semibold text-secondary">{rotulo}</dt>
      <dd className="text-md whitespace-pre-line text-primary">{children}</dd>
    </div>
  );
}

function Lista({ itens }: { itens: string[] }) {
  const cheios = itens.filter((i) => i.trim());
  if (!cheios.length) return <SemTexto />;
  return (
    <ol className="flex list-decimal flex-col gap-1 pl-5">
      {cheios.map((t, i) => <li key={i}>{t}</li>)}
    </ol>
  );
}

function SecaoEspecificacao({ e, enviadaEm }: { e: Especificacao; enviadaEm: string | null }) {
  return (
    <Secao id="espec-h" titulo="Especificação" apoio={enviadaEm ? `Enviada em ${dataHora(enviadaEm)}.` : 'Ainda não foi enviada. Este é o rascunho salvo.'}>
      <dl className="flex flex-col gap-5">
        <Campo rotulo="Objetivo">{e.objetivo.trim() || <SemTexto />}</Campo>
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Entradas">{e.entradas.trim() || <SemTexto />}</Campo>
          <Campo rotulo="Saídas">{e.saidas.trim() || <SemTexto />}</Campo>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <Campo rotulo="Regras"><Lista itens={e.regras} /></Campo>
          <Campo rotulo="Etapas"><Lista itens={e.etapas} /></Campo>
        </div>
        <Campo rotulo="Critérios de aceite">
          {e.criterios.length === 0 ? <SemTexto /> : (
            <ul className="mt-1 flex flex-col gap-2">
              {e.criterios.map((c) => (
                <li key={c.id} className="rounded-xl bg-secondary p-3">
                  <p className="text-md text-primary">{c.texto.trim() || 'Sem texto'}</p>
                  <p className="mt-0.5 text-sm text-tertiary">Verificação: {rotuloVerificacao(c.verificacao)}</p>
                </li>
              ))}
            </ul>
          )}
        </Campo>
        <Campo rotulo="Riscos previstos">{e.riscos.trim() || <SemTexto />}</Campo>
      </dl>
    </Secao>
  );
}

function SecaoAgente({ entrega }: { entrega: Entrega }) {
  const a = entrega.agente;
  return (
    <Secao id="agente-h" titulo="Agente" apoio={a ? `${a.nome} · versão ${a.versao} · salvo em ${dataHora(a.salvoEm)}` : undefined}>
      {!a ? (
        <p className="text-md text-tertiary">O agente é criado quando o estudante envia a especificação.</p>
      ) : a.blocos.length === 0 ? (
        <p className="text-md text-tertiary">Nenhum bloco no quadro.</p>
      ) : (
        <ol className="flex flex-col gap-2" aria-label="Blocos na ordem do fluxo">
          {a.blocos.map((b, i) => {
            const m = META[b.tipo];
            const Icone = m.icone;
            return (
              <li key={b.id} className="flex items-center gap-3 rounded-xl p-3 ring-1 ring-secondary">
                <span className="w-5 text-right text-sm text-quaternary tabular-nums" aria-hidden>{i + 1}</span>
                <span className={cx('grid size-9 shrink-0 place-items-center rounded-lg', m.tom)} aria-hidden><Icone className="size-5" /></span>
                <span className="min-w-0">
                  <span className="block text-md font-semibold text-primary">{m.nome}</span>
                  <span className="block text-sm text-tertiary">{resumoBloco(b, entrega.desafio)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </Secao>
  );
}

function SecaoBanca({ entrega }: { entrega: Entrega }) {
  const b = entrega.ultimaBanca;
  if (!b) {
    return (
      <Secao id="banca-h" titulo="Última banca">
        <p className="text-md text-tertiary">O estudante ainda não rodou a banca.</p>
      </Secao>
    );
  }
  const falhas = b.casos.filter((c) => !c.aprovado);
  return (
    <Secao id="banca-h" titulo="Última banca" apoio={`Agente versão ${b.agenteVersao} · ${dataHora(b.criadaEm)} · ${b.casos.length - falhas.length} de ${b.casos.length} testes aprovados · ${fmt(b.tokens)} tokens`}>
      <div className="grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
        <div className="mx-auto flex flex-col items-center gap-1">
          <NotaCircular valor={b.notaFinal} tamanho="lg" rotulo="Nota final" />
          <p className="text-sm font-semibold text-tertiary">Nota final</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-4">
          {ordemDimensoes.map((d) => {
            const n = b.notas.find((x) => x.dimensao === d);
            if (!n) return null;
            return (
              <li key={d} className="flex flex-col items-center text-center">
                <NotaCircular valor={n.nota} rotulo={rotuloDimensao[d]} />
                <p className="mt-2 text-md font-bold text-primary">{rotuloDimensao[d]}</p>
                <p className="text-sm text-secondary">{n.aprovados} de {n.total} {n.total === 1 ? 'aprovado' : 'aprovados'}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <h3 className="mt-8 text-md font-semibold text-primary">Testes que falharam ({falhas.length})</h3>
      {falhas.length === 0 ? (
        <p className="mt-2 text-md text-tertiary">Todos os testes passaram.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-2">
          {falhas.map((c) => (
            <li key={c.casoTesteId} className="flex gap-3 rounded-xl bg-secondary p-3">
              <XCircle className="mt-0.5 size-5 shrink-0 text-fg-error-secondary" aria-hidden />
              <div className="min-w-0">
                <p className="text-md font-semibold text-primary">{c.titulo}</p>
                <p className="text-sm text-secondary">{c.motivo}</p>
                <p className="mt-0.5 text-xs text-tertiary">{rotuloDimensao[c.dimensao]} · {rotuloVerificacao(c.verificacao)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function SecaoDiario({ entrega }: { entrega: Entrega }) {
  const d = entrega.diario;
  return (
    <Secao id="diario-h" titulo="Diário de decisões" apoio="O que o estudante fez com cada sugestão da IA, e por quê.">
      {d.length === 0 ? (
        <p className="text-md text-tertiary">Ainda não há registros no diário.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {d.map((r) => (
            <li key={r.id} className="rounded-xl p-4 ring-1 ring-secondary">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-tertiary">{r.origem}</span>
                {r.decisao ? (
                  <Badge type="pill-color" color={rotuloDecisao[r.decisao].cor} size="sm">{rotuloDecisao[r.decisao].rotulo}</Badge>
                ) : (
                  <Badge type="pill-color" color="warning" size="sm">Sem decisão</Badge>
                )}
              </div>
              <p className="mt-2 text-md text-secondary">{r.sugestaoIa}</p>
              <p className="mt-2 text-md text-primary">
                <span className="font-semibold">Justificativa: </span>
                {r.justificativa.trim() || <SemTexto />}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Secao>
  );
}

function SecaoTutor({ tutor }: { tutor: TutorEstado | null }) {
  if (!tutor) {
    return <Secao id="tutor-h" titulo="Uso do tutor"><p className="text-md text-tertiary">Não foi possível carregar o uso do tutor.</p></Secao>;
  }
  const dicas = tutor.mensagens.filter((m) => m.autor === 'tutor' && m.nivel !== null);
  const porNivel = ([1, 2, 3] as const).map((n) => ({ n, total: dicas.filter((m) => m.nivel === n).length }));
  // Pedidos de dica também ficam como mensagem do estudante; aqui contam só as perguntas escritas.
  const perguntas = tutor.mensagens.filter((m, i) => m.autor === 'estudante' && m.texto !== 'Pode me dar uma dica?' && tutor.mensagens[i + 1]?.nivel == null).length;
  const recusas = tutor.mensagens.filter((m) => m.recusa).length;
  return (
    <Secao id="tutor-h" titulo="Uso do tutor" apoio={`Dicas permitidas até o nível ${tutor.nivelMaximo}.`}>
      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-secondary p-3">
          <dt className="text-sm text-tertiary">Dicas usadas</dt>
          <dd className="text-display-xs font-bold text-primary">{tutor.dicasUsadas}</dd>
        </div>
        <div className="rounded-xl bg-secondary p-3">
          <dt className="text-sm text-tertiary">Perguntas feitas</dt>
          <dd className="text-display-xs font-bold text-primary">{perguntas}</dd>
        </div>
      </dl>
      <ul className="mt-4 flex flex-col gap-1 text-md text-secondary">
        {porNivel.map(({ n, total }) => <li key={n}>Nível {n}: {total} {total === 1 ? 'dica' : 'dicas'}</li>)}
        {recusas > 0 && <li>O tutor recusou {recusas} {recusas === 1 ? 'pedido' : 'pedidos'} de resposta pronta.</li>}
      </ul>
    </Secao>
  );
}

export default function EntregaAluno() {
  const { entregaId = '' } = useParams();
  const { usuario } = useSessao();
  const monitor = usuario?.perfil === 'monitor';
  const carga = useCarga(entregaId ? () => carregar(entregaId) : null, [entregaId]);
  const d = carga.dados;

  const voltar = monitor
    ? '#/monitor/painel'
    : `#/professor/painel${d ? `?turma=${encodeURIComponent(d.entrega.atribuicao.turmaId)}` : ''}`;
  const botaoVoltar = <Button href={voltar} color="secondary" size="lg" iconLeading={ArrowLeft}>Voltar ao painel</Button>;

  const eyebrow = (
    <span className="inline-flex flex-wrap items-center gap-2">
      Entrega do estudante
      <BadgeWithIcon type="pill-color" color="blue" size="sm" iconLeading={Eye}>Somente leitura</BadgeWithIcon>
    </span>
  );

  if (carga.carregando) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader eyebrow={eyebrow} title="Carregando a entrega" actions={botaoVoltar} />
        <CarregandoBloco linhas={4} />
        <CarregandoBloco linhas={4} />
      </div>
    );
  }
  if (carga.erro || !d) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader eyebrow={eyebrow} title="Entrega do estudante" actions={botaoVoltar} />
        <ErroBloco mensagem={carga.erro ?? 'Entrega não encontrada.'} onTentar={/acesso|não encontrad/i.test(carga.erro ?? 'não encontrada') ? undefined : carga.recarregar} titulo="Não foi possível abrir a entrega" />
      </div>
    );
  }

  const { entrega, aluno } = d;
  const situacao = aluno ? rotuloSituacao[aluno.situacao] : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow={eyebrow}
        title={aluno?.nome ?? 'Estudante'}
        description={`${entrega.desafio.titulo} · ${entrega.atribuicao.turmaNome} · prazo em ${dataHora(entrega.atribuicao.prazo)}`}
        actions={botaoVoltar}
      />

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
        {aluno && <Avatar size="lg" initials={aluno.iniciais} />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge type="pill-color" color={entrega.status === 'finalizada' ? 'success' : 'brand'} size="md">{ROTULO_STATUS[entrega.status]}</Badge>
            {situacao && aluno?.situacao === 'precisa_ajuda' && <Badge type="pill-color" color={situacao.cor} size="md">{situacao.rotulo}</Badge>}
          </div>
          <p className="mt-2 text-sm text-tertiary">
            {entrega.finalizadaEm ? `Finalizada em ${dataHora(entrega.finalizadaEm)}.` : `Última alteração em ${dataHora(entrega.salvoEm)}.`}
            {aluno ? ` ${fmt(aluno.tokens)} tokens usados no mês.` : ''}
          </p>
          {aluno?.motivo && (
            <p className="mt-2 flex items-start gap-2 text-md text-warning-primary">
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden /> {aluno.motivo}
            </p>
          )}
        </div>
        {entrega.ultimaBanca && (
          <div className="text-left sm:text-right">
            <p className="text-sm text-tertiary">Nota final</p>
            <p className="text-display-xs font-bold text-primary">{nota(entrega.ultimaBanca.notaFinal)}</p>
          </div>
        )}
      </Card>

      <SecaoEspecificacao e={entrega.especificacao} enviadaEm={entrega.especificacaoEnviadaEm} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <SecaoAgente entrega={entrega} />
        <SecaoTutor tutor={d.tutor} />
      </div>

      <SecaoBanca entrega={entrega} />
      <SecaoDiario entrega={entrega} />
    </div>
  );
}
