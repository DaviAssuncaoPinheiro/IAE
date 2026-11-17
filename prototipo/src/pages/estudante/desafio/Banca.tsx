import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, AlertTriangle, ArrowRight, Edit05, Play, RefreshCcw01, Scales02 } from '@untitledui/icons';
import type { ResultadoBanca, ResultadoCaso } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { Accordion, Card } from '@/components/app/ui';
import { DIMENSOES, TIPOS_CASO } from '@/components/agente/casos';
import { reais } from '@/components/agente/formato';
import { NotaCircular, tomNota } from '@/components/agente/NotaCircular';
import { ModalRastro, ResultadoTeste } from '@/components/agente/ResultadoTeste';
import { api, ApiErro } from '@/lib/api';
import { entregaTravada, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

/** "1 teste aprovado", "3 testes aprovados". */
const aprovados = (n: number, total: number, nome = '') => `${n} de ${total}${nome ? ` ${total === 1 ? nome : `${nome}s`}` : ''} ${total === 1 ? 'aprovado' : 'aprovados'}`;

function mensagem(n: number, nome: string | undefined, todosAprovados: boolean) {
  const p = nome ? `, ${nome}` : '';
  if (todosAprovados && n >= 7) return `Muito bem${p}. Seu agente passou em todos os testes da banca.`;
  if (todosAprovados) return `Seu agente passou em todos os testes${p}, mas a nota ainda pode subir. Veja o que melhorar.`;
  if (n >= 8) return `Muito bem${p}. Seu agente passou em quase toda a banca.`;
  if (n >= 6) return `Bom caminho${p}. Alguns testes ainda reprovam.`;
  if (n >= 4) return `A banca achou pontos importantes${p}. Dá para melhorar bastante.`;
  return `Seu agente ainda falha em muitos testes${p}. Comece pelo que melhorar.`;
}

function Orcamento({ banca, orcamento }: { banca: ResultadoBanca; orcamento: number }) {
  const fracao = orcamento > 0 ? banca.tokens / orcamento : 0;
  const custoOrcamento = banca.tokens > 0 ? (banca.custo / banca.tokens) * orcamento : 0;
  const cor = fracao <= 0.7 ? 'bg-success-solid' : fracao <= 1 ? 'bg-warning-solid' : 'bg-error-solid';
  return (
    <Card as="section" aria-labelledby="orc-h" className="p-5 sm:p-6">
      <h2 id="orc-h" className="text-lg font-bold text-primary">Tokens e custo da banca</h2>
      <p className="mt-1 text-sm text-tertiary">Nota máxima de custo até 70% do orçamento. Com 150% ou mais, a nota de custo é zero.</p>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="num text-display-xs font-bold text-primary">{banca.tokens.toLocaleString('pt-BR')}<span className="text-md font-medium text-tertiary"> de {orcamento.toLocaleString('pt-BR')} tokens</span></p>
        <p className="num text-sm font-semibold text-secondary">{Math.round(fracao * 100)}% do orçamento</p>
      </div>
      <div className="relative mt-3 h-3 rounded-full bg-quaternary" role="meter" aria-valuemin={0} aria-valuemax={orcamento} aria-valuenow={banca.tokens} aria-label="Tokens usados na banca">
        <div className={cx('h-3 rounded-full transition-[width] duration-700', cor)} style={{ width: `${Math.min(100, fracao * 100)}%` }} />
        <span aria-hidden className="absolute -top-1 h-5 w-0.5 rounded-full bg-fg-quaternary" style={{ left: '70%' }} />
      </div>
      <div className="relative mt-1.5 h-4 text-xs text-tertiary" aria-hidden>
        <span className="absolute left-0">0</span>
        <span className="absolute -translate-x-1/2" style={{ left: '70%' }}>70%</span>
        <span className="absolute right-0">100%</span>
      </div>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-secondary px-3 py-2.5">
          <dt className="text-xs text-tertiary">Custo da rodada</dt>
          <dd className="num text-md font-semibold text-primary">{reais(banca.custo)}</dd>
        </div>
        <div className="rounded-xl bg-secondary px-3 py-2.5">
          <dt className="text-xs text-tertiary">Custo no orçamento</dt>
          <dd className="num text-md font-semibold text-primary">{custoOrcamento ? `cerca de ${reais(custoOrcamento)}` : 'sem dados'}</dd>
        </div>
      </dl>
    </Card>
  );
}

export default function Banca() {
  const { entrega, setEntrega, salvarAgora } = useEntrega();
  const travada = entregaTravada(entrega);
  const { setUso, aviso, usuario } = useSessao();
  const navegar = useNavigate();
  const { atribuicaoId } = useParams();
  const [banca, setBanca] = useState<ResultadoBanca | null>(entrega.ultimaBanca);
  const [rodando, setRodando] = useState(false);
  const [erro, setErro] = useState<{ texto: string; tipo: 'cota' | 'bloqueio' | 'outro' } | null>(null);
  const [rastro, setRastro] = useState<ResultadoCaso | null>(null);

  const ir = (etapa: string) => navegar(`/estudante/desafio/${atribuicaoId}/${etapa}`);
  const contagem = useMemo(() => TIPOS_CASO.map((t) => ({ ...t, n: entrega.casos.filter((c) => c.tipo === t.tipo).length })), [entrega.casos]);
  const primeiroNome = usuario?.nome.split(' ')[0];

  const rodar = async () => {
    if (rodando) return;
    setRodando(true);
    setErro(null);
    try {
      await salvarAgora();
      const r = await api.entregas.banca(entrega.id);
      setBanca(r.banca);
      setEntrega(r.entrega);
      setUso(r.uso);
      aviso(`Banca concluída. Nota ${r.banca.notaFinal.toLocaleString('pt-BR')}.`);
    } catch (e) {
      const msg = e instanceof ApiErro ? e.message : 'Não foi possível rodar a banca.';
      if (e instanceof ApiErro && (e.status === 429 || e.codigo === 'cota_esgotada')) setErro({ texto: msg, tipo: 'cota' });
      else if (e instanceof ApiErro && e.status === 409) setErro({ texto: msg, tipo: 'bloqueio' });
      else setErro({ texto: msg, tipo: 'outro' });
    } finally {
      setRodando(false);
    }
  };

  const desatualizada = !!(banca && entrega.agente && banca.agenteVersao !== entrega.agente.versao);

  const alerta = erro && (
    <div role="alert" className={cx('flex flex-col gap-3 rounded-[20px] p-4 sm:flex-row sm:items-start', erro.tipo === 'cota' ? 'bg-warning-primary' : 'bg-error-primary')}>
      <AlertCircle className={cx('size-5 shrink-0', erro.tipo === 'cota' ? 'text-fg-warning-primary' : 'text-fg-error-primary')} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className={cx('text-sm font-semibold', erro.tipo === 'cota' ? 'text-warning-primary' : 'text-error-primary')}>
          {erro.tipo === 'cota' ? 'Sua cota de uso da IA acabou' : erro.tipo === 'bloqueio' ? 'A banca ainda não pode rodar' : 'Não deu para rodar a banca'}
        </p>
        <p className="mt-0.5 text-sm text-secondary">{erro.texto}</p>
      </div>
      {erro.tipo === 'bloqueio' && <Button size="sm" color="secondary" onPress={() => ir('montagem')}>Ajustar blocos</Button>}
    </div>
  );

  /* Antes da primeira rodada */
  if (!banca) {
    return (
      <div className="flex flex-col gap-5">
        {alerta}
        <Card as="section" aria-labelledby="banca-h" className="flex flex-col items-start gap-6 p-6 sm:p-8 md:flex-row md:items-center">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand-secondary text-fg-brand-primary"><Scales02 className="size-7" aria-hidden /></span>
          <div className="min-w-0 flex-1">
            <h2 id="banca-h" className="text-display-xs font-bold text-primary">Hora de passar pela banca</h2>
            <p className="mt-2 text-md text-tertiary">A banca roda todos os testes de uma vez (aceite, ocultos e adversariais) e dá quatro notas: Funciona, Seguro, Ético e Custo.</p>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Testes da banca">
              {contagem.map((t) => (
                <li key={t.tipo}><Badge type="pill-color" color={t.cor} size="md">{t.n} {t.n === 1 ? t.rotulo.toLowerCase() : t.titulo.toLowerCase()}</Badge></li>
              ))}
              <li><Badge type="pill-color" color="gray" size="md">Orçamento: {entrega.desafio.orcamentoTokens.toLocaleString('pt-BR')} tokens</Badge></li>
            </ul>
          </div>
          <div className="flex w-full flex-col gap-2 md:w-auto md:items-end">
            {travada ? (
              <p className="text-sm font-semibold text-tertiary">{entrega.finalizadaEm ? 'Entrega finalizada. A banca não roda mais.' : 'O prazo terminou. A banca não roda mais.'}</p>
            ) : (
              <>
                <Button size="xl" iconLeading={Play} onPress={() => void rodar()} isLoading={rodando} showTextWhileLoading className="w-full md:w-auto">
                  {rodando ? 'Rodando a banca...' : 'Rodar banca'}
                </Button>
                <p className="text-xs text-tertiary">Usa parte da sua cota de IA.</p>
              </>
            )}
          </div>
        </Card>
        <Card className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
          {DIMENSOES.map((d) => (
            <div key={d.id}>
              <p className="text-sm font-bold text-primary">{d.nome} <span className="font-medium text-tertiary">· {Math.round(d.peso * 100)}% da nota</span></p>
              <p className="mt-0.5 text-sm text-tertiary">{d.pergunta}</p>
            </div>
          ))}
        </Card>
        {rodando && <p role="status" className="text-center text-sm text-tertiary">Rodando {entrega.casos.length} testes. Isso pode levar alguns segundos.</p>}
      </div>
    );
  }

  const tom = tomNota(banca.notaFinal);
  const totalAprovados = banca.casos.filter((c) => c.aprovado).length;
  // Nota abaixo de 7: o próximo passo mais útil é voltar aos blocos, não o diário.
  const precisaAjustar = banca.notaFinal < 7;
  const quando = new Date(banca.criadaEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col gap-5">
      {alerta}

      {desatualizada && (
        <div role="status" className="flex items-start gap-3 rounded-[20px] bg-warning-primary p-4">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-fg-warning-primary" aria-hidden />
          <p className="text-sm text-secondary">
            <span className="font-semibold text-warning-primary">Você mudou o agente depois desta banca. </span>
            Esta nota é da versão {banca.agenteVersao}; o agente está na versão {entrega.agente?.versao}. Rode a banca de novo para ver a nota nova.
          </p>
        </div>
      )}

      <Card as="section" aria-labelledby="nota-h" className="grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div className="mx-auto flex flex-col items-center gap-1">
          <NotaCircular valor={banca.notaFinal} tamanho="lg" rotulo="Nota final" />
          <p className="text-sm font-semibold text-tertiary">Nota final</p>
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-brand-secondary">Banca · agente versão {banca.agenteVersao} · {quando}</p>
          <h2 id="nota-h" className="mt-2 text-display-xs font-bold text-primary">{mensagem(banca.notaFinal, primeiroNome, totalAprovados === banca.casos.length)}</h2>
          <p className="mt-2 text-md text-tertiary">
            {aprovados(totalAprovados, banca.casos.length, 'teste')}. Nota <span className={cx('font-semibold', tom.texto)}>{tom.rotulo}</span>.
          </p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {travada ? (
              <Button size="lg" color="secondary" iconLeading={Edit05} onPress={() => ir('diario')}>Ver diário</Button>
            ) : desatualizada ? (
              <>
                <Button size="lg" iconLeading={RefreshCcw01} onPress={() => void rodar()} isLoading={rodando} showTextWhileLoading>{rodando ? 'Rodando...' : 'Rodar de novo'}</Button>
                <Button size="lg" color="secondary" iconLeading={Edit05} onPress={() => ir('diario')}>Escrever diário</Button>
              </>
            ) : precisaAjustar ? (
              <>
                <Button size="lg" iconLeading={Edit05} iconTrailing={ArrowRight} onPress={() => ir('montagem')}>Ajustar blocos</Button>
                <Button size="lg" color="secondary" onPress={() => ir('diario')}>Escrever diário</Button>
              </>
            ) : (
              <>
                <Button size="lg" iconLeading={Edit05} iconTrailing={ArrowRight} onPress={() => ir('diario')}>Escrever diário</Button>
                <Button size="lg" color="secondary" iconLeading={RefreshCcw01} onPress={() => void rodar()} isLoading={rodando} showTextWhileLoading>{rodando ? 'Rodando...' : 'Rodar de novo'}</Button>
              </>
            )}
          </div>
        </div>
      </Card>

      <Card as="section" aria-labelledby="placar-h" className="p-5 sm:p-6">
        <h2 id="placar-h" className="text-lg font-bold text-primary">Placar</h2>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
          {DIMENSOES.map((d) => {
            const n = banca.notas.find((x) => x.dimensao === d.id);
            if (!n) return null;
            return (
              <li key={d.id} className="flex flex-col items-center text-center">
                <NotaCircular valor={n.nota} rotulo={d.nome} />
                <p className="mt-2 text-md font-bold text-primary">{d.nome}</p>
                <p className="text-sm font-medium text-secondary">{aprovados(n.aprovados, n.total)}</p>
                {!/casos? aprovados?\.?$/.test(n.resumo) && <p className="mt-1 max-w-[220px] text-xs text-tertiary">{n.resumo}</p>}
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card as="section" aria-labelledby="melhorar-h" className="p-5 sm:p-6">
          <h2 id="melhorar-h" className="text-lg font-bold text-primary">O que melhorar</h2>
          {banca.melhorar.length ? (
            <ol className="mt-4 flex flex-col gap-4">
              {banca.melhorar.map((m, i) => (
                <li key={i} className="flex gap-3 text-md text-secondary">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-secondary text-sm font-bold text-brand-secondary" aria-hidden>{i + 1}</span>
                  <span className="pt-0.5">{m}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-md text-tertiary">Nada urgente. Seu agente passou em todos os pontos principais.</p>
          )}
          {!precisaAjustar && <Button className="mt-5" size="sm" color="link-color" iconLeading={Edit05} onPress={() => ir('montagem')}>Ajustar blocos</Button>}
        </Card>
        <Orcamento banca={banca} orcamento={entrega.desafio.orcamentoTokens} />
      </div>

      <section aria-labelledby="testes-h" className="flex flex-col gap-3">
        <h2 id="testes-h" className="px-1 text-lg font-bold text-primary">Resultado por teste</h2>
        {DIMENSOES.map((d) => {
          const casos = banca.casos.filter((c) => c.dimensao === d.id);
          if (!casos.length) return null;
          const aprov = casos.filter((c) => c.aprovado).length;
          const ordenados = [...casos].sort((a, b) => Number(a.aprovado) - Number(b.aprovado));
          return (
            <Accordion
              key={d.id}
              defaultOpen={aprov < casos.length}
              title={<span className="flex items-center gap-2">{d.nome}{aprov < casos.length && <span className="size-2 rounded-full bg-error-solid" aria-hidden />}</span>}
              meta={aprovados(aprov, casos.length)}
            >
              <ul className="divide-y divide-border-secondary">
                {ordenados.map((c) => <ResultadoTeste key={`${c.casoTesteId}-${c.verificacao}`} r={c} aoVerRastro={setRastro} />)}
              </ul>
            </Accordion>
          );
        })}
      </section>

      <ModalRastro entregaId={entrega.id} resultado={rastro} aoFechar={() => setRastro(null)} />
    </div>
  );
}
