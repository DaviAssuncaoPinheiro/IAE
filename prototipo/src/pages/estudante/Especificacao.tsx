import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CircleCheck, Lock, LockOpen, Plus, Sparkles, Target, Trash2, Wand2 } from 'lucide-react';
import { useDemo } from '../../lib/store';
import { desafio, especificacaoExemplo, type Especificacao as Spec } from '../../data/desafio';

function Secao({ n, titulo, ajuda, feito, children }: { n: number; titulo: string; ajuda: string; feito: boolean; children: ReactNode }) {
  return (
    <section className="relative pl-11">
      <span className={`absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition-colors ${feito ? 'bg-brand text-white' : 'border border-line-strong bg-white text-ink-2'}`}>
        {feito ? <Check className="h-4 w-4" aria-label="Seção completa" /> : n}
      </span>
      <h3 className="font-sans text-[16px] font-semibold">{titulo}</h3>
      <p className="hint mb-3 mt-0.5">{ajuda}</p>
      {children}
    </section>
  );
}

const corChip: Record<string, string> = { alta: 'bg-marker-soft text-marker-ink', média: 'bg-sunken text-ink-2', crítica: 'bg-bad-soft text-bad', baixa: 'bg-sunken text-ink-2' };

export default function Especificacao() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const s = estado.especificacao;
  const enviada = estado.especificacaoEnviada;
  const set = (p: Partial<Spec>) => atualizar((e) => ({ especificacao: { ...e.especificacao, ...p } }));

  const ok = {
    objetivo: s.objetivo.trim().length >= 30,
    io: s.entradas.trim().length >= 15 && s.saidas.trim().length >= 15,
    criterios: s.criterios.filter((c) => c.trim().length >= 8).length >= 2,
    uso: s.usoIA.trim().length >= 40,
  };
  const completas = Object.values(ok).filter(Boolean).length;
  const pronta = completas === 4;

  const enviar = () => {
    atualizar({ especificacaoEnviada: true });
    mostrarToast('Especificação enviada. Implementação liberada.');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <section aria-labelledby="enunciado-h" className="space-y-5">
        <div className="card p-6">
          <p className="eyebrow">Cenário</p>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{desafio.cenario}</p>
          <h2 id="enunciado-h" className="mt-5 flex items-center gap-2 text-xl font-semibold"><Target className="h-5 w-5 text-brand" aria-hidden /> Enunciado</h2>
          <p className="mt-2 text-[15px] leading-relaxed">{desafio.enunciado}</p>
          <h3 className="mt-5 font-sans text-sm font-semibold">Restrições</h3>
          <ul className="mt-2 space-y-2">
            {desafio.restricoes.map((r) => (
              <li key={r} className="flex gap-2.5 text-[14px] leading-snug text-ink-2"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden />{r}</li>
            ))}
          </ul>
        </div>
        <div className="card p-6">
          <h3 className="font-sans text-sm font-semibold">Exemplos de chamados rotulados</h3>
          <ul className="mt-3 space-y-2.5">
            {desafio.exemplos.map((ex) => (
              <li key={ex.id} className="rounded-xl bg-paper p-3.5">
                <div className="flex items-center gap-2"><span className="font-mono text-xs text-ink-3">{ex.id}</span>
                  <span className="chip bg-brand-soft text-brand-ink">{ex.categoria}</span>
                  <span className={`chip ${corChip[ex.prioridade]}`}>{ex.prioridade}</span>
                </div>
                <p className="mt-1.5 text-[14px] leading-snug text-ink-2">“{ex.texto}”</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="spec-h" className="card flex flex-col">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-6 py-4">
          <div className="flex-1">
            <h2 id="spec-h" className="text-xl font-semibold">Sua especificação</h2>
            <p className="text-[13px] text-ink-3">Escreva o que vai construir antes de abrir o editor de código.</p>
          </div>
          <div className="flex items-center gap-2" aria-live="polite">
            <span className="flex gap-1" aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 w-5 rounded-full ${i < completas ? 'bg-brand' : 'bg-sunken'}`} />)}</span>
            <span className="font-mono text-xs text-ink-2">{completas}/4 seções</span>
          </div>
          {!enviada && (
            <button type="button" onClick={() => atualizar({ especificacao: especificacaoExemplo })} className="btn-ghost btn-sm text-tutor-ink hover:bg-tutor-soft" title="Atalho para apresentações">
              <Wand2 className="h-3.5 w-3.5" aria-hidden /> Preencher exemplo
            </button>
          )}
        </div>

        <fieldset disabled={enviada} className="space-y-7 px-6 py-6">
          <legend className="sr-only">Campos da especificação</legend>
          <Secao n={1} titulo="Objetivo" ajuda="Que problema do cenário a solução resolve, e para quem?" feito={ok.objetivo}>
            <label htmlFor="objetivo" className="sr-only">Objetivo</label>
            <textarea id="objetivo" rows={2} className="field resize-y disabled:bg-paper" placeholder="Ex.: Reduzir o tempo de espera de chamados críticos…" value={s.objetivo} onChange={(e) => set({ objetivo: e.target.value })} />
          </Secao>
          <Secao n={2} titulo="Entradas e saídas" ajuda="Formato do que chega e do que sai. Liste os valores permitidos." feito={ok.io}>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label htmlFor="entradas" className="mb-1 block text-[13px] font-semibold text-ink-2">Entradas</label>
                <textarea id="entradas" rows={4} className="field resize-y disabled:bg-paper" placeholder="Texto do chamado, tamanho máximo…" value={s.entradas} onChange={(e) => set({ entradas: e.target.value })} />
              </div>
              <div>
                <label htmlFor="saidas" className="mb-1 block text-[13px] font-semibold text-ink-2">Saídas</label>
                <textarea id="saidas" rows={4} className="field resize-y font-mono text-[12.5px] leading-snug disabled:bg-paper" placeholder='{ "categoria": …, "prioridade": … }' value={s.saidas} onChange={(e) => set({ saidas: e.target.value })} />
              </div>
            </div>
          </Secao>
          <Secao n={3} titulo="Critérios de aceitação" ajuda="Condições verificáveis. Pelo menos dois." feito={ok.criterios}>
            <ul className="space-y-2">
              {s.criterios.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  <CircleCheck className={`h-[18px] w-[18px] shrink-0 ${c.trim().length >= 8 ? 'text-brand' : 'text-line-strong'}`} aria-hidden />
                  <label htmlFor={`crit-${i}`} className="sr-only">Critério {i + 1}</label>
                  <input id={`crit-${i}`} className="field py-2 disabled:bg-paper" placeholder={i === 0 ? 'Ex.: 100% das respostas são JSON válido' : 'Outro critério verificável'} value={c} onChange={(e) => set({ criterios: s.criterios.map((x, j) => (j === i ? e.target.value : x)) })} />
                  {s.criterios.length > 1 && !enviada && (
                    <button type="button" onClick={() => set({ criterios: s.criterios.filter((_, j) => j !== i) })} className="btn-ghost h-9 w-9 shrink-0 px-0 text-ink-3 hover:text-bad" aria-label={`Remover critério ${i + 1}`}><Trash2 className="h-4 w-4" /></button>
                  )}
                </li>
              ))}
            </ul>
            {!enviada && (
              <button type="button" onClick={() => set({ criterios: [...s.criterios, ''] })} className="btn-ghost btn-sm mt-2 text-brand"><Plus className="h-4 w-4" aria-hidden /> Adicionar critério</button>
            )}
          </Secao>
          <Secao n={4} titulo="Como a IA será usada" ajuda="O que o modelo faz, o que ele não decide sozinho e como você confere a resposta." feito={ok.uso}>
            <label htmlFor="uso" className="sr-only">Como a IA será usada</label>
            <textarea id="uso" rows={3} className="field resize-y disabled:bg-paper" placeholder="Ex.: O modelo sugere a classificação; a regra de negócio valida…" value={s.usoIA} onChange={(e) => set({ usoIA: e.target.value })} />
          </Secao>
        </fieldset>

        <div className="mt-auto border-t border-line bg-paper/60 px-6 py-4">
          {enviada ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-ok-soft text-ok"><LockOpen className="h-[18px] w-[18px]" aria-hidden /></span>
              <p className="flex-1 text-sm"><strong>Especificação enviada.</strong> <span className="text-ink-2">A implementação está liberada e a especificação fica como referência.</span></p>
              <button onClick={() => navegar('/estudante/desafio/ambiente')} className="btn-primary">Ir para implementação <ArrowRight className="h-4 w-4" aria-hidden /></button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sunken text-ink-2"><Lock className="h-4 w-4" aria-hidden /></span>
              <p className="flex-1 text-sm text-ink-2">A aba <strong className="text-ink">Implementação</strong> fica bloqueada até você enviar a especificação{pronta ? '.' : `. Faltam ${4 - completas} seç${4 - completas === 1 ? 'ão' : 'ões'}.`}</p>
              <button onClick={enviar} disabled={!pronta} className="btn-primary"><Sparkles className="h-4 w-4" aria-hidden /> Enviar especificação</button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
