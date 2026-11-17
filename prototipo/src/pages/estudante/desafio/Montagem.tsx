import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Lock01, Play } from '@untitledui/icons';
import type { Bloco, IdBloco, ValidacaoAgente } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { Input } from '@/components/base/input/input';
import { Toggle } from '@/components/base/toggle/toggle';
import { Card } from '@/components/app/ui';
import { META, novoBloco } from '@/components/agente/blocos';
import { gerarPython } from '@/components/agente/codigo';
import { CodigoPython } from '@/components/agente/CodigoPython';
import { PaletaBlocos } from '@/components/agente/PaletaBlocos';
import { PainelBloco } from '@/components/agente/PainelBloco';
import { QuadroBlocos } from '@/components/agente/QuadroBlocos';
import { RevisaoAgente } from '@/components/agente/RevisaoAgente';
import { api } from '@/lib/api';
import { entregaTravada, useEntrega } from '@/lib/entrega';
import { useSessao } from '@/lib/sessao';

const reduzido = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const estreito = () => window.matchMedia?.('(max-width: 1023px)').matches;

export default function Montagem() {
  const { entrega, salvarDepois, salvarAgora } = useEntrega();
  const { aviso } = useSessao();
  const navegar = useNavigate();
  const { atribuicaoId } = useParams();
  const agente = entrega.agente;

  const [nome, setNome] = useState(agente?.nome ?? 'Meu agente');
  const [blocos, setBlocos] = useState<Bloco[]>(agente?.blocos ?? []);
  const [selecionado, setSelecionado] = useState<string | null>(agente?.blocos[0]?.id ?? null);
  const [validacao, setValidacao] = useState<ValidacaoAgente | null>(null);
  const [validando, setValidando] = useState(false);
  const [verCodigo, setVerCodigo] = useState(false);
  const [destaque, setDestaque] = useState<IdBloco | null>(null);
  const painel = useRef<HTMLDivElement>(null);

  const revalidar = useCallback(async () => {
    setValidando(true);
    try {
      setValidacao(await api.entregas.validarAgente(entrega.id));
    } catch {
      /* mantém a última revisão */
    } finally {
      setValidando(false);
    }
  }, [entrega.id]);

  const temAgente = !!agente;
  useEffect(() => { if (temAgente) void revalidar(); }, [temAgente, revalidar]);

  useEffect(() => {
    if (!destaque) return;
    const t = window.setTimeout(() => setDestaque(null), 2200);
    return () => window.clearTimeout(t);
  }, [destaque]);

  const salvar = (n: string, bs: Bloco[], atraso?: number) => {
    salvarDepois('agente', async () => {
      const e = await api.entregas.salvarAgente(entrega.id, { nome: n.trim() || 'Meu agente', blocos: bs });
      void revalidar();
      return e;
    }, atraso);
  };

  const travada = entregaTravada(entrega);
  const trocarBlocos = (bs: Bloco[]) => { if (travada) return; setBlocos(bs); salvar(nome, bs); };
  const presentes = useMemo(() => new Set(blocos.map((b) => b.tipo)), [blocos]);
  const blocoAtivo = blocos.find((b) => b.id === selecionado) ?? null;
  const codigo = useMemo(() => (verCodigo ? gerarPython(nome, agente?.versao ?? null, blocos, entrega.desafio) : ''), [verCodigo, nome, agente?.versao, blocos, entrega.desafio]);

  const mostrarPainel = () => {
    if (!estreito()) return;
    window.requestAnimationFrame(() => painel.current?.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'start' }));
  };
  const selecionar = (id: string) => { setSelecionado(id); mostrarPainel(); };

  const adicionar = (tipo: IdBloco, posicao = blocos.length) => {
    if (travada) return;
    const existente = blocos.find((b) => b.tipo === tipo);
    if (existente) return selecionar(existente.id);
    const b = novoBloco(tipo, entrega);
    const bs = [...blocos];
    bs.splice(Math.min(posicao, bs.length), 0, b);
    trocarBlocos(bs);
    selecionar(b.id);
  };

  const remover = (id: string) => {
    const i = blocos.findIndex((b) => b.id === id);
    if (i < 0) return;
    const bs = blocos.filter((b) => b.id !== id);
    trocarBlocos(bs);
    if (selecionado === id) setSelecionado(bs[Math.min(i, bs.length - 1)]?.id ?? null);
    aviso(`Bloco ${META[blocos[i].tipo].nome} removido. Dá para adicionar de novo pela lista.`);
  };

  const mover = (de: number, para: number) => {
    if (para < 0 || para >= blocos.length || de === para) return;
    const bs = [...blocos];
    const [b] = bs.splice(de, 1);
    bs.splice(para, 0, b);
    trocarBlocos(bs);
  };

  const escolherProblema = (tipo: IdBloco) => {
    const b = blocos.find((x) => x.tipo === tipo);
    if (b) {
      setVerCodigo(false);
      selecionar(b.id);
      window.requestAnimationFrame(() => document.getElementById('painel-bloco-h')?.focus());
      return;
    }
    setDestaque(tipo);
    const botao = document.getElementById(`paleta-add-${tipo}`);
    botao?.scrollIntoView({ behavior: reduzido() ? 'auto' : 'smooth', block: 'center' });
    botao?.focus({ preventScroll: true });
  };

  const temErro = validacao ? !validacao.podeRodar : false;
  const rodar = async () => {
    await salvarAgora();
    navegar(`/estudante/desafio/${atribuicaoId}/execucao`);
  };

  if (!agente) {
    return (
      <Card className="flex flex-col items-center px-6 py-12 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-secondary text-fg-quaternary"><Lock01 className="size-6" aria-hidden /></span>
        <h2 className="mt-4 text-lg font-bold text-primary">A montagem abre depois da especificação</h2>
        <p className="mt-1 max-w-md text-md text-tertiary">Quando você envia a especificação, o AgentLab cria um agente inicial para você montar aqui.</p>
        <Button className="mt-6" size="lg" onPress={() => navegar(`/estudante/desafio/${atribuicaoId}/especificacao`)}>Ir para a especificação</Button>
      </Card>
    );
  }

  const salvoHora = new Date(agente.salvoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-end sm:gap-4">
          <Input
            label="Nome do agente"
            value={nome}
            onChange={(v) => { setNome(v); salvar(v, blocos); }}
            placeholder="Ex.: Triador da HelpDesk"
            className="w-full sm:max-w-xs"
            maxLength={60}
          />
          <p className="text-sm text-tertiary sm:pb-2.5">
            <span className="font-semibold text-secondary">Versão {agente.versao}</span>
            <span aria-hidden> · </span>
            <span>salva às {salvoHora}</span>
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:justify-end lg:gap-5">
          <Toggle size="sm" isSelected={verCodigo} onChange={setVerCodigo} label="Ver como código" />
          <div className="flex flex-col gap-1 sm:items-end">
            <Button size="lg" iconLeading={Play} onPress={rodar} isDisabled={temErro || blocos.length === 0} aria-describedby={temErro ? 'rodar-motivo' : undefined}>
              Rodar o agente
            </Button>
            {temErro && <p id="rodar-motivo" className="text-xs text-error-primary">Resolva os erros da revisão para rodar.</p>}
          </div>
        </div>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px] min-[1400px]:grid-cols-[230px_minmax(0,1fr)_340px]">
        <PaletaBlocos
          presentes={presentes}
          aoAdicionar={(t) => adicionar(t)}
          destaque={destaque}
          className="order-1 lg:order-none lg:col-span-2 min-[1400px]:sticky min-[1400px]:top-6 min-[1400px]:col-span-1"
        />

        <div className="contents lg:flex lg:min-w-0 lg:flex-col lg:gap-5">
          <div className="order-2 min-w-0 lg:order-none">
            {verCodigo ? (
              <CodigoPython codigo={codigo} className="max-h-[720px]" />
            ) : (
              <QuadroBlocos
                blocos={blocos}
                desafio={entrega.desafio}
                selecionado={selecionado}
                problemas={validacao?.problemas}
                aoSelecionar={selecionar}
                aoMover={mover}
                aoRemover={remover}
                aoSoltarTipo={(t, pos) => adicionar(t, pos)}
              />
            )}
          </div>
          <RevisaoAgente validacao={validacao} carregando={validando} aoEscolher={escolherProblema} className="order-4 lg:order-none" />
        </div>

        <div ref={painel} className="order-3 scroll-mt-4 lg:sticky lg:top-6 lg:order-none lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:rounded-[20px] scroll-thin">
          <PainelBloco
            bloco={blocoAtivo}
            desafio={entrega.desafio}
            etapasEspec={entrega.especificacao.etapas}
            problemas={validacao?.problemas ?? []}
            aoMudar={(b) => trocarBlocos(blocos.map((x) => (x.id === b.id ? b : x)))}
          />
        </div>
      </div>
    </div>
  );
}
