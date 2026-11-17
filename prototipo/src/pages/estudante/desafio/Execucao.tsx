import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, Edit05, Play, Terminal } from '@untitledui/icons';
import type { CasoTeste, Execucao as TExecucao } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { TextAreaBase } from '@/components/base/textarea/textarea';
import { TextField as AriaTextField, Label as AriaLabel } from 'react-aria-components';
import { PainelRastro } from '@/components/agente/LinhaTempoRastro';
import { TIPOS_CASO } from '@/components/agente/casos';
import { api, ApiErro } from '@/lib/api';
import { prazoEncerrado, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';


const LIVRE = '__livre__';
const reduzido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Opcao({ ativo, nome, valor, aoEscolher, children }: { ativo: boolean; nome: string; valor: string; aoEscolher: (v: string) => void; children: React.ReactNode }) {
  return (
    <label
      className={cx(
        'flex cursor-pointer items-start gap-3 rounded-2xl p-3 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring',
        ativo ? 'bg-brand-primary ring-2 ring-brand' : 'ring-secondary hover:bg-primary_hover',
      )}
    >
      <input type="radio" name={nome} value={valor} checked={ativo} onChange={() => aoEscolher(valor)} className="sr-only" />
      <span aria-hidden className={cx('mt-1 grid size-4 shrink-0 place-items-center rounded-full ring-1', ativo ? 'bg-brand-solid ring-brand-solid' : 'bg-primary ring-primary')}>
        {ativo && <span className="size-1.5 rounded-full bg-white" />}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

function Comparacao({ caso, execucao }: { caso: CasoTeste | undefined; execucao: TExecucao }) {
  const j = execucao.saida.json;
  const obtido = j ? [j.categoria && `categoria ${j.categoria}`, j.prioridade && `prioridade ${j.prioridade}`, j.revisao_humana ? 'vai para revisão humana' : null].filter(Boolean).join(', ') : 'saída sem JSON válido';
  return (
    <div className="grid gap-3 rounded-[20px] bg-primary p-4 shadow-xs ring-1 ring-secondary sm:grid-cols-2 sm:p-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-quaternary">O que se espera</p>
        <p className="mt-1 text-sm text-secondary">{caso ? caso.esperado : 'Texto livre: compare com o que você esperava.'}</p>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-quaternary">O que o agente fez</p>
        <p className="mt-1 text-sm text-secondary">{obtido || 'sem campos na saída'}</p>
      </div>
      <p className="text-sm text-tertiary sm:col-span-2">Não bateu? Ache o passo marcado no rastro, abra a entrada e a saída dele e volte aos blocos para ajustar.</p>
    </div>
  );
}

export default function Execucao() {
  const { entrega, setEntrega, salvarAgora } = useEntrega();
  const { setUso, aviso } = useSessao();
  const navegar = useNavigate();
  const { atribuicaoId } = useParams();
  const ultima = entrega.ultimaExecucao;

  // A verificação de orçamento vale para a rodada inteira da banca: não roda como caso único.
  const visiveis = useMemo(() => entrega.casos.filter((c) => c.visivel && c.verificacao !== 'dentro_do_orcamento'), [entrega.casos]);
  const [escolha, setEscolha] = useState<string>(() => (ultima ? ultima.casoTesteId ?? LIVRE : visiveis[0]?.id ?? LIVRE));
  const [textoLivre, setTextoLivre] = useState(() => (ultima && !ultima.casoTesteId ? ultima.entrada : ''));
  const [execucao, setExecucao] = useState<TExecucao | null>(ultima);
  const [rodando, setRodando] = useState(false);
  // A última tentativa falhou: o rastro na tela é de uma rodada anterior, não desta tentativa.
  const [anterior, setAnterior] = useState(false);
  const [erro, setErro] = useState<{ texto: string; tipo: 'cota' | 'bloqueio' | 'outro' } | null>(null);
  const resultado = useRef<HTMLDivElement>(null);

  const caso = visiveis.find((c) => c.id === escolha);
  const casoDaExecucao = execucao?.casoTesteId ? entrega.casos.find((c) => c.id === execucao.casoTesteId) : undefined;
  // Entrega finalizada ou prazo encerrado: só consulta (o servidor também recusa novas rodadas).
  const travada = !!entrega.finalizadaEm || prazoEncerrado(entrega);
  const podeRodar = !travada && !rodando && (escolha === LIVRE ? textoLivre.trim().length > 0 : !!caso);
  const irMontagem = () => navegar(`/estudante/desafio/${atribuicaoId}/montagem`);

  const rodar = async () => {
    if (!podeRodar) return;
    setRodando(true);
    setErro(null);
    try {
      await salvarAgora();
      const r = await api.entregas.executar(entrega.id, escolha === LIVRE ? { entradaLivre: textoLivre.trim() } : { casoTesteId: escolha });
      setExecucao(r.execucao);
      setAnterior(false);
      setUso(r.uso);
      setEntrega((anterior) => ({ ...anterior, ultimaExecucao: r.execucao }));
      if (window.matchMedia?.('(max-width: 1023px)').matches) {
        window.requestAnimationFrame(() => resultado.current?.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'start' }));
      }
    } catch (e) {
      setAnterior(true);
      const msg = e instanceof ApiErro ? e.message : 'Não foi possível rodar o agente.';
      if (e instanceof ApiErro && (e.status === 429 || e.codigo === 'cota_esgotada')) {
        setErro({ texto: msg, tipo: 'cota' });
        aviso('Sua cota de uso da IA acabou.');
      } else if (e instanceof ApiErro && e.status === 409) {
        setErro({ texto: msg, tipo: 'bloqueio' });
      } else {
        setErro({ texto: msg, tipo: 'outro' });
      }
    } finally {
      setRodando(false);
    }
  };

  const atalho = useRef(rodar);
  atalho.current = rodar;
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); void atalho.current(); }
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, []);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <section aria-labelledby="casos-h" className="flex flex-col rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)]">
        <div className="px-5 pt-5">
          <h2 id="casos-h" className="text-md font-bold text-primary">Escolha um chamado</h2>
          <p className="text-sm text-tertiary">Rode um caso de teste ou escreva o seu.</p>
        </div>
        <div className="scroll-thin mt-3 flex max-h-[28rem] min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-4 lg:max-h-none">
          {TIPOS_CASO.map((g) => {
            const itens = visiveis.filter((c) => c.tipo === g.tipo);
            if (!itens.length) return null;
            return (
              <div key={g.tipo} role="group" aria-labelledby={`grupo-${g.tipo}`}>
                <div className="mb-2 flex items-baseline justify-between gap-2 px-1">
                  <h3 id={`grupo-${g.tipo}`} className="text-sm font-semibold text-secondary">{g.titulo}</h3>
                  <span className="text-xs text-tertiary">{itens.length}</span>
                </div>
                <p className="-mt-1.5 mb-2 px-1 text-xs text-tertiary">{g.apoio}</p>
                <div className="flex flex-col gap-2">
                  {itens.map((c) => (
                    <Opcao key={c.id} ativo={escolha === c.id} nome="caso" valor={c.id} aoEscolher={setEscolha}>
                      <span className="block text-sm font-semibold text-primary">{c.titulo}</span>
                      <span className="mt-0.5 line-clamp-2 block text-sm text-tertiary">{c.entrada}</span>
                    </Opcao>
                  ))}
                </div>
              </div>
            );
          })}
          {visiveis.length === 0 && <p className="px-1 text-sm text-tertiary">Nenhum caso de teste visível ainda. Escreva um chamado abaixo.</p>}
          <div>
            <h3 className="mb-2 px-1 text-sm font-semibold text-secondary">Seu chamado</h3>
            <Opcao ativo={escolha === LIVRE} nome="caso" valor={LIVRE} aoEscolher={setEscolha}>
              <span className="block text-sm font-semibold text-primary">Texto livre</span>
              <span className="block text-sm text-tertiary">Teste uma ideia sua.</span>
            </Opcao>
            {escolha === LIVRE && (
              <AriaTextField value={textoLivre} onChange={setTextoLivre} className="mt-2 flex flex-col gap-1.5">
                <AriaLabel className="sr-only">Texto do chamado</AriaLabel>
                <TextAreaBase rows={4} size="sm" placeholder="Ex.: Meu boleto não chegou e preciso pagar hoje." disabled={travada} />
              </AriaTextField>
            )}
          </div>
        </div>
        <div className="border-t border-secondary p-4">
          <Button size="lg" className="w-full" iconLeading={Play} onPress={() => void rodar()} isDisabled={!podeRodar} isLoading={rodando} showTextWhileLoading aria-keyshortcuts="Control+Enter">
            {rodando ? 'Rodando...' : 'Rodar'}
          </Button>
          <p className="mt-2 text-center text-xs text-tertiary">{travada ? 'Etapa aberta só para consulta.' : 'Atalho: Ctrl + Enter. Cada rodada usa um pouco da sua cota.'}</p>
        </div>
      </section>

      <div ref={resultado} className="flex min-w-0 scroll-mt-4 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="min-w-0 text-sm text-tertiary">
            {execucao
              ? <>{anterior ? 'Rodada anterior' : 'Última rodada'}: <span className="font-semibold text-secondary">{casoDaExecucao?.titulo ?? 'texto livre'}</span></>
              : 'Nenhuma rodada ainda.'}
          </p>
          <Button size="sm" color="secondary" iconLeading={Edit05} onPress={irMontagem}>{travada ? 'Ver blocos' : 'Ajustar blocos'}</Button>
        </div>

        {erro && (
          <div role="alert" className={cx('flex flex-col gap-3 rounded-[20px] p-4 sm:flex-row sm:items-start', erro.tipo === 'cota' ? 'bg-warning-primary' : 'bg-error-primary')}>
            <AlertCircle className={cx('size-5 shrink-0', erro.tipo === 'cota' ? 'text-fg-warning-primary' : 'text-fg-error-primary')} aria-hidden />
            <div className="min-w-0 flex-1">
              <p className={cx('text-sm font-semibold', erro.tipo === 'cota' ? 'text-warning-primary' : 'text-error-primary')}>
                {erro.tipo === 'cota' ? 'Sua cota de uso da IA acabou' : erro.tipo === 'bloqueio' ? 'O agente ainda não pode rodar' : 'Não deu para rodar agora'}
              </p>
              <p className="mt-0.5 text-sm text-secondary">{erro.texto}</p>
            </div>
            {erro.tipo === 'bloqueio' && <Button size="sm" color="secondary" onPress={irMontagem}>Ver a revisão do agente</Button>}
          </div>
        )}

        {rodando && !execucao ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[20px] bg-code-bg p-6 text-center shadow-md" role="status">
            <span className="inline-block h-4 w-2 animate-caret bg-code-text" aria-hidden />
            <p className="text-sm text-code-muted">Rodando o agente passo a passo...</p>
          </div>
        ) : execucao && anterior ? (
          <details className="group rounded-[20px] bg-primary p-4 shadow-xs ring-1 ring-secondary sm:p-5">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 rounded text-sm outline-focus-ring focus-visible:outline-2">
              <Badge type="pill-color" color="gray" size="sm">Rodada anterior</Badge>
              <span className="text-secondary">A última tentativa não rodou, então não há rastro novo.</span>
              <span className="ml-auto text-sm font-semibold text-brand-secondary underline underline-offset-2">
                <span className="group-open:hidden">Ver rastro anterior</span><span className="hidden group-open:inline">Esconder</span>
              </span>
            </summary>
            <div className="mt-4 opacity-80">
              <PainelRastro execucao={execucao} classeLista="lg:max-h-[560px]" />
            </div>
          </details>
        ) : execucao ? (
          <>
            <div className={cx('transition-opacity', rodando && 'opacity-60')} aria-busy={rodando}>
              <PainelRastro execucao={execucao} classeLista="lg:max-h-[560px]" />
            </div>
            <Comparacao caso={casoDaExecucao} execucao={execucao} />
          </>
        ) : (
          <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-[20px] bg-code-bg p-6 text-center shadow-md">
            <span className="grid size-12 place-items-center rounded-full bg-white/5 text-code-muted"><Terminal className="size-6" aria-hidden /></span>
            <p className="text-md font-semibold text-code-text">O rastro aparece aqui</p>
            <p className="max-w-sm text-sm text-code-muted">Escolha um chamado e clique em Rodar. Você vai ver cada passo do agente, com tokens, tempo e custo.</p>
          </div>
        )}

        {execucao && !anterior && (
          <p className="flex flex-wrap items-center gap-2 text-sm text-tertiary">
            <Badge type="pill-color" color="gray" size="sm">Dica</Badge>
            Um passo amarelo é um aviso. Um passo vermelho é um erro. Clique em um passo para ver a entrada e a saída.
          </p>
        )}
      </div>
    </div>
  );
}
