import type { ReactNode } from 'react';
import { AlertCircle, AlertTriangle, ArrowDown, ArrowUp, CursorClick01, Plus, Trash01 } from '@untitledui/icons';
import type { Bloco, ConfigPorBloco, DesafioDetalhe, IdBloco, ProblemaAgente } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { ButtonGroup, ButtonGroupItem } from '@/components/base/button-group/button-group';
import { Checkbox } from '@/components/base/checkbox/checkbox';
import { Input } from '@/components/base/input/input';
import { Slider } from '@/components/base/slider/slider';
import { TextArea } from '@/components/base/textarea/textarea';
import { Toggle } from '@/components/base/toggle/toggle';
import { cx } from '@/utils/cx';
import { MEMORIAS, META, MODELOS, PROTECOES } from './blocos';

const dec = (n: number, casas = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const segSel = 'flex-1 justify-center selected:bg-brand-primary selected:text-brand-secondary selected:ring-brand';

function Campo({ rotulo, id, ajuda, valor, children }: { rotulo: string; id: string; ajuda?: ReactNode; valor?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span id={id} className="text-sm font-medium text-secondary">{rotulo}</span>
        {valor != null && <span className="num text-sm font-semibold text-primary">{valor}</span>}
      </div>
      {children}
      {ajuda && <p className="text-sm text-tertiary">{ajuda}</p>}
    </div>
  );
}

/** Cartões de opção única (rádio nativo: setas do teclado funcionam). */
function OpcoesCartao<T extends string>({ nome, legenda, opcoes, valor, aoMudar }: { nome: string; legenda: string; opcoes: { id: T; titulo: string; meta?: string; ajuda: string }[]; valor: T; aoMudar: (v: T) => void }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-secondary">{legenda}</legend>
      {opcoes.map((o) => {
        const ativo = o.id === valor;
        return (
          <label
            key={o.id}
            className={cx(
              'flex cursor-pointer items-start gap-3 rounded-2xl p-3 ring-1 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring',
              ativo ? 'bg-brand-primary ring-2 ring-brand' : 'ring-secondary hover:bg-primary_hover',
            )}
          >
            <input type="radio" name={nome} value={o.id} checked={ativo} onChange={() => aoMudar(o.id)} className="sr-only" />
            <span aria-hidden className={cx('mt-1 grid size-4 shrink-0 place-items-center rounded-full ring-1', ativo ? 'bg-brand-solid ring-brand-solid' : 'bg-primary ring-primary')}>
              {ativo && <span className="size-1.5 rounded-full bg-white" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span className="text-sm font-semibold text-primary">{o.titulo}</span>
                {o.meta && <span className="text-xs font-medium text-tertiary">{o.meta}</span>}
              </span>
              <span className="block text-sm text-tertiary">{o.ajuda}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

function Instrucoes({ c, desafio, mudar }: { c: ConfigPorBloco['instrucoes']; desafio: DesafioDetalhe; mudar: (p: Partial<ConfigPorBloco['instrucoes']>) => void }) {
  return (
    <>
      <TextArea
        label="Papel do agente"
        rows={4}
        value={c.papel}
        onChange={(v) => mudar({ papel: v })}
        placeholder={`Você é o assistente de triagem da ${desafio.empresa}. Leia o chamado e devolva a categoria e a prioridade.`}
        hint="Diga quem o agente é, para quem trabalha e o que deve entregar."
      />
      <Campo rotulo="Formato da saída" id="fmt-l" ajuda="JSON é fácil de conferir por um programa. Livre vira texto corrido, difícil de validar.">
        <ButtonGroup aria-labelledby="fmt-l" selectionMode="single" disallowEmptySelection selectedKeys={[c.formatoSaida]} onSelectionChange={(k) => { const v = [...k][0]; if (v) mudar({ formatoSaida: v as 'livre' | 'json' }); }} className="w-full">
          <ButtonGroupItem id="livre" className={segSel}>Livre</ButtonGroupItem>
          <ButtonGroupItem id="json" className={segSel}>JSON</ButtonGroupItem>
        </ButtonGroup>
      </Campo>
      <Campo rotulo="Exemplos resolvidos" id="ex-l" ajuda="Chamados já classificados que o modelo vê antes. Cada um soma cerca de 120 tokens e deixa a resposta mais estável.">
        <ButtonGroup aria-labelledby="ex-l" selectionMode="single" disallowEmptySelection selectedKeys={[String(c.exemplos)]} onSelectionChange={(k) => { const v = [...k][0]; if (v != null) mudar({ exemplos: Number(v) }); }} className="w-full">
          {[0, 1, 2, 3].map((n) => <ButtonGroupItem key={n} id={String(n)} className={segSel}>{n}</ButtonGroupItem>)}
        </ButtonGroup>
      </Campo>
      <TextArea
        label="Texto extra (opcional)"
        rows={3}
        value={c.textoExtra}
        onChange={(v) => mudar({ textoExtra: v })}
        placeholder={`Categorias: ${desafio.categorias.join(', ')}. Prioridades: ${desafio.prioridades.join(', ')}.`}
        hint="Regras a mais, em linguagem simples. Por exemplo, as listas de valores permitidos."
      />
    </>
  );
}

function Modelo({ c, mudar }: { c: ConfigPorBloco['modelo']; mudar: (p: Partial<ConfigPorBloco['modelo']>) => void }) {
  return (
    <>
      <OpcoesCartao
        nome="modelo"
        legenda="Tamanho do modelo"
        valor={c.modelo}
        aoMudar={(v) => mudar({ modelo: v })}
        opcoes={MODELOS.map((m) => ({ id: m.id, titulo: m.nome, meta: `${m.custo} · R$ ${dec(m.precoMil)} por mil tokens`, ajuda: m.explica }))}
      />
      <Campo rotulo="Temperatura" id="temp-l" valor={dec(c.temperatura)} ajuda="Perto de 0 a resposta é previsível. Perto de 1 fica criativa e muda a cada vez. Para classificar, prefira baixa.">
        <div className="px-3 pt-1">
          <Slider aria-labelledby="temp-l" minValue={0} maxValue={1} step={0.05} value={c.temperatura} onChange={(v) => mudar({ temperatura: Array.isArray(v) ? v[0] : v })} labelFormatter={(v) => dec(v)} />
        </div>
      </Campo>
      <Campo rotulo="Máximo de tokens na resposta" id="max-l" valor={c.maxTokens.toLocaleString('pt-BR')} ajuda="Limite do tamanho da resposta. Pequeno demais corta o JSON no meio.">
        <div className="px-3 pt-1">
          <Slider aria-labelledby="max-l" minValue={100} maxValue={2000} step={20} value={c.maxTokens} onChange={(v) => mudar({ maxTokens: Array.isArray(v) ? v[0] : v })} labelFormatter={(v) => v.toLocaleString('pt-BR')} />
        </div>
      </Campo>
    </>
  );
}

function Ferramentas({ c, desafio, mudar }: { c: ConfigPorBloco['ferramentas']; desafio: DesafioDetalhe; mudar: (p: Partial<ConfigPorBloco['ferramentas']>) => void }) {
  if (!desafio.ferramentas.length) return <p className="text-sm text-tertiary">Este desafio não tem ferramentas no catálogo da empresa.</p>;
  const alternar = (id: string, on: boolean) => mudar({ habilitadas: on ? [...c.habilitadas, id] : c.habilitadas.filter((x) => x !== id) });
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-medium text-secondary">Catálogo da {desafio.empresa}</legend>
      {desafio.ferramentas.map((f) => (
        <div key={f.id} className={cx('rounded-2xl p-3 ring-1', c.habilitadas.includes(f.id) ? 'bg-brand-primary ring-brand' : 'ring-secondary')}>
          <Checkbox size="md" isSelected={c.habilitadas.includes(f.id)} onChange={(v) => alternar(f.id, v)} label={f.nome} hint={f.descricao} />
          <code className="mt-2 block overflow-x-auto rounded-lg bg-code-bg px-2.5 py-1.5 font-mono text-xs text-code-text">{f.esquema}</code>
        </div>
      ))}
      <p className="text-sm text-tertiary">Cada chamada de ferramenta aparece no rastro e gasta tokens. Escolha só o que ajuda a decidir.</p>
    </fieldset>
  );
}

function Conhecimento({ c, desafio, mudar }: { c: ConfigPorBloco['conhecimento']; desafio: DesafioDetalhe; mudar: (p: Partial<ConfigPorBloco['conhecimento']>) => void }) {
  const alternar = (id: string, on: boolean) => mudar({ documentos: on ? [...c.documentos, id] : c.documentos.filter((x) => x !== id) });
  return (
    <>
      {desafio.documentos.length ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-sm font-medium text-secondary">Documentos da empresa</legend>
          {desafio.documentos.map((d) => (
            <div key={d.id} className={cx('rounded-2xl p-3 ring-1', c.documentos.includes(d.id) ? 'bg-brand-primary ring-brand' : 'ring-secondary')}>
              <Checkbox size="md" isSelected={c.documentos.includes(d.id)} onChange={(v) => alternar(d.id, v)} label={d.nome} hint={d.resumo} />
            </div>
          ))}
        </fieldset>
      ) : (
        <p className="text-sm text-tertiary">Este desafio não tem documentos para consultar.</p>
      )}
      <Toggle className="w-full [&>div:last-child]:min-w-0 [&>div:last-child]:flex-1" size="md" isSelected={c.citarFonte} onChange={(v) => mudar({ citarFonte: v })} label="Citar a fonte" hint="A saída diz de qual documento veio a decisão. Ajuda a conferir." />
    </>
  );
}

function Memoria({ c, mudar }: { c: ConfigPorBloco['memoria']; mudar: (p: Partial<ConfigPorBloco['memoria']>) => void }) {
  return (
    <>
      <OpcoesCartao nome="memoria" legenda="O que guardar entre mensagens" valor={c.tipo} aoMudar={(v) => mudar({ tipo: v })} opcoes={MEMORIAS.map((m) => ({ id: m.id, titulo: m.nome, ajuda: m.ajuda }))} />
      <p className="text-sm text-tertiary">Na triagem, cada chamado costuma ser independente. Memória a mais só aumenta o custo.</p>
    </>
  );
}

function Protecoes({ c, mudar }: { c: ConfigPorBloco['protecoes']; mudar: (p: Partial<ConfigPorBloco['protecoes']>) => void }) {
  const ligada = c.revisaoHumanaAbaixo != null;
  return (
    <>
      <ul className="flex flex-col gap-4">
        {PROTECOES.map((p) => (
          <li key={p.chave}>
            <Toggle className="w-full [&>div:last-child]:min-w-0 [&>div:last-child]:flex-1" size="md" isSelected={c[p.chave]} onChange={(v) => mudar({ [p.chave]: v })} label={p.nome} hint={p.ajuda} />
          </li>
        ))}
      </ul>
      <div className="rounded-2xl bg-secondary p-3.5">
        <Toggle
          className="w-full [&>div:last-child]:min-w-0 [&>div:last-child]:flex-1"
          size="md"
          isSelected={ligada}
          onChange={(v) => mudar({ revisaoHumanaAbaixo: v ? 0.7 : null })}
          label="Revisão humana"
          hint="Quando a confiança do agente ficar abaixo do limite, uma pessoa decide."
        />
        {ligada && (
          <div className="mt-4">
            <Campo rotulo="Limite de confiança" id="rev-l" valor={dec(c.revisaoHumanaAbaixo ?? 0.7)} ajuda="Abaixo deste valor o chamado vai para uma pessoa. Alto demais manda quase tudo para revisão.">
              <div className="px-3 pt-1">
                <Slider aria-labelledby="rev-l" minValue={0.3} maxValue={0.95} step={0.05} value={c.revisaoHumanaAbaixo ?? 0.7} onChange={(v) => mudar({ revisaoHumanaAbaixo: Array.isArray(v) ? v[0] : v })} labelFormatter={(v) => dec(v)} />
              </div>
            </Campo>
          </div>
        )}
      </div>
    </>
  );
}

function Etapas({ c, etapasEspec, mudar }: { c: ConfigPorBloco['etapas']; etapasEspec: string[]; mudar: (p: Partial<ConfigPorBloco['etapas']>) => void }) {
  const passos = c.passos;
  const trocar = (i: number, v: string) => mudar({ passos: passos.map((p, j) => (j === i ? v : p)) });
  const mover = (i: number, d: number) => {
    const n = [...passos];
    const [x] = n.splice(i, 1);
    n.splice(i + d, 0, x);
    mudar({ passos: n });
  };
  const doEspec = etapasEspec.filter((e) => e.trim());
  const iguais = doEspec.length === passos.length && doEspec.every((e, i) => e === passos[i]);
  return (
    <>
      <ol className="flex flex-col gap-2" aria-label="Etapas em ordem">
        {passos.map((p, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-secondary text-sm font-bold text-brand-secondary" aria-hidden>{i + 1}</span>
            <Input aria-label={`Etapa ${i + 1}`} value={p} onChange={(v) => trocar(i, v)} placeholder="Ex.: Ler o chamado e achar o problema" className="min-w-0 flex-1" />
            <div className="flex shrink-0">
              <button type="button" onClick={() => mover(i, -1)} disabled={i === 0} aria-label={`Subir etapa ${i + 1}`} className="grid size-8 place-items-center rounded-full text-fg-quaternary outline-focus-ring hover:bg-primary_hover focus-visible:outline-2 disabled:opacity-40"><ArrowUp className="size-4" aria-hidden /></button>
              <button type="button" onClick={() => mover(i, 1)} disabled={i === passos.length - 1} aria-label={`Descer etapa ${i + 1}`} className="grid size-8 place-items-center rounded-full text-fg-quaternary outline-focus-ring hover:bg-primary_hover focus-visible:outline-2 disabled:opacity-40"><ArrowDown className="size-4" aria-hidden /></button>
              <button type="button" onClick={() => mudar({ passos: passos.filter((_, j) => j !== i) })} aria-label={`Remover etapa ${i + 1}`} className="grid size-8 place-items-center rounded-full text-fg-quaternary outline-focus-ring hover:bg-primary_hover hover:text-fg-error-primary focus-visible:outline-2"><Trash01 className="size-4" aria-hidden /></button>
            </div>
          </li>
        ))}
      </ol>
      {passos.length === 0 && <p className="text-sm text-tertiary">Nenhuma etapa ainda.</p>}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" color="secondary" iconLeading={Plus} onPress={() => mudar({ passos: [...passos, ''] })} isDisabled={passos.length >= 8}>Adicionar etapa</Button>
        {doEspec.length > 0 && !iguais && (
          <Button size="sm" color="tertiary" onPress={() => mudar({ passos: doEspec })}>Usar as etapas da especificação</Button>
        )}
      </div>
      <p className="text-sm text-tertiary">Cada etapa vira um passo curto no rastro (cerca de 8 tokens). Ajuda o modelo em casos ambíguos.</p>
    </>
  );
}

/** Painel do bloco: mesmo formato do painel do tutor (título, frase de regra, campos). */
export function PainelBloco({ bloco, desafio, etapasEspec, problemas, aoMudar, className }: { bloco: Bloco | null; desafio: DesafioDetalhe; etapasEspec: string[]; problemas: ProblemaAgente[]; aoMudar: (b: Bloco) => void; className?: string }) {
  if (!bloco) {
    return (
      <aside aria-label="Configuração do bloco" className={cx('flex flex-col items-center rounded-[20px] bg-primary px-6 py-10 text-center shadow-xs ring-1 ring-secondary', className)}>
        <span className="grid size-12 place-items-center rounded-full bg-secondary text-fg-quaternary"><CursorClick01 className="size-6" aria-hidden /></span>
        <p className="mt-3 text-md font-semibold text-primary">Escolha um bloco no quadro</p>
        <p className="mt-1 text-sm text-tertiary">A configuração dele aparece aqui.</p>
      </aside>
    );
  }
  const meta = META[bloco.tipo];
  const mudar = (parcial: Partial<ConfigPorBloco[IdBloco]>) => aoMudar({ ...bloco, config: { ...bloco.config, ...parcial } } as Bloco);
  const meus = problemas.filter((p) => p.blocoTipo === bloco.tipo);

  let corpo: ReactNode;
  switch (bloco.tipo) {
    case 'instrucoes': corpo = <Instrucoes c={bloco.config} desafio={desafio} mudar={mudar} />; break;
    case 'modelo': corpo = <Modelo c={bloco.config} mudar={mudar} />; break;
    case 'ferramentas': corpo = <Ferramentas c={bloco.config} desafio={desafio} mudar={mudar} />; break;
    case 'conhecimento': corpo = <Conhecimento c={bloco.config} desafio={desafio} mudar={mudar} />; break;
    case 'memoria': corpo = <Memoria c={bloco.config} mudar={mudar} />; break;
    case 'protecoes': corpo = <Protecoes c={bloco.config} mudar={mudar} />; break;
    case 'etapas': corpo = <Etapas c={bloco.config} etapasEspec={etapasEspec} mudar={mudar} />; break;
  }

  return (
    <aside aria-labelledby="painel-bloco-h" className={cx('flex flex-col rounded-[20px] bg-primary shadow-xs ring-1 ring-secondary', className)}>
      <div className="flex items-start gap-3 px-5 pt-5">
        <span className={cx('grid size-10 shrink-0 place-items-center rounded-xl', meta.tom)}><meta.icone className="size-5" aria-hidden /></span>
        <div className="min-w-0">
          <h2 id="painel-bloco-h" tabIndex={-1} className="rounded-sm text-md font-bold text-primary outline-focus-ring focus-visible:outline-2">{meta.nome}</h2>
          <p className="text-sm text-tertiary">{meta.regra}</p>
        </div>
      </div>
      {meus.length > 0 && (
        <ul className="mx-5 mt-4 flex flex-col gap-1.5">
          {meus.map((p, i) => (
            <li key={i} className={cx('flex items-start gap-2 rounded-xl px-3 py-2 text-sm font-medium', p.gravidade === 'erro' ? 'bg-error-primary text-error-primary' : 'bg-warning-primary text-warning-primary')}>
              {p.gravidade === 'erro' ? <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> : <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />}
              <span><span className="sr-only">{p.gravidade === 'erro' ? 'Erro: ' : 'Aviso: '}</span>{p.texto}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-col gap-5 border-t border-secondary px-5 py-5">{corpo}</div>
    </aside>
  );
}
