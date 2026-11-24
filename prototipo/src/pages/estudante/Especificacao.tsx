import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Lock01, Plus, Send01, Stars02, Trash01 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { ButtonUtility } from '@/components/base/buttons/button-utility';
import { Input } from '@/components/base/input/input';
import { TextArea } from '@/components/base/textarea/textarea';
import { Badge } from '@/components/base/badges/badges';
import { Accordion, Card } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { desafio, especificacaoExemplo, type Especificacao as Spec } from '@/data/desafio';

function Pergunta({ n, titulo, feito, children }: { n: number; titulo: string; feito: boolean; children: React.ReactNode }) {
  return (
    <section className="flex gap-4">
      <span className={cx('mt-0.5 grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold transition', feito ? 'bg-brand-solid text-white' : 'bg-secondary text-tertiary')}>
        {feito ? <Check className="size-4" aria-label="Respondida" /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="mb-3 text-md font-bold text-primary">{titulo}</h3>
        {children}
      </div>
    </section>
  );
}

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
    mostrarToast('Plano enviado. A montagem está liberada.');
  };

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col gap-3 xl:sticky xl:top-8">
        <Card as="section" aria-labelledby="desafio-h" className="p-6">
          <h2 id="desafio-h" className="text-lg font-bold text-primary">O desafio</h2>
          <p className="mt-3 text-md text-tertiary">{desafio.cenario}</p>
          <div className="mt-5 rounded-2xl bg-brand-primary p-5">
            <p className="text-sm font-semibold text-brand-secondary">O que você vai construir</p>
            <p className="mt-1.5 text-md text-primary">{desafio.enunciado}</p>
          </div>
        </Card>
        <Accordion defaultOpen title="Regras do desafio" meta={`${desafio.restricoes.length} regras`}>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-md text-secondary marker:text-fg-brand-secondary">
            {desafio.restricoes.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </Accordion>
        <Accordion defaultOpen title="Exemplos de chamados" meta={`${desafio.exemplos.length} exemplos`}>
          <ul className="flex flex-col gap-3">
            {desafio.exemplos.map((ex) => (
              <li key={ex.id} className="rounded-2xl bg-secondary p-4">
                <p className="text-md text-primary">“{ex.texto}”</p>
                <div className="mt-2 flex gap-2">
                  <Badge type="pill-color" color="blue" size="sm">{ex.categoria}</Badge>
                  <Badge type="pill-color" color={ex.prioridade === 'crítica' ? 'error' : ex.prioridade === 'alta' ? 'warning' : 'gray'} size="sm">prioridade {ex.prioridade}</Badge>
                </div>
              </li>
            ))}
          </ul>
        </Accordion>
      </div>

      <Card as="section" aria-labelledby="plano-h" className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-secondary px-6 py-5">
          <div>
            <h2 id="plano-h" className="text-lg font-bold text-primary">Seu plano</h2>
            <p className="text-sm text-tertiary" aria-live="polite">{completas} de 4 perguntas respondidas</p>
          </div>
          {!enviada && <Button color="link-gray" size="sm" iconLeading={Stars02} onPress={() => atualizar({ especificacao: especificacaoExemplo })}>Preencher exemplo</Button>}
        </div>

        <fieldset disabled={enviada} className="flex flex-col gap-8 px-6 py-7">
          <legend className="sr-only">Perguntas do plano</legend>
          <Pergunta n={1} titulo="Que problema você vai resolver, e para quem?" feito={ok.objetivo}>
            <TextArea id="objetivo" aria-label="Objetivo" rows={3} placeholder="Ex.: Reduzir a espera dos chamados críticos…" value={s.objetivo} onChange={(v) => set({ objetivo: v })} isDisabled={enviada} />
          </Pergunta>
          <Pergunta n={2} titulo="O que entra e o que sai?" feito={ok.io}>
            <div className="grid gap-4 md:grid-cols-2">
              <TextArea id="entradas" label="Entrada" rows={5} placeholder="Texto do chamado, tamanho máximo…" value={s.entradas} onChange={(v) => set({ entradas: v })} isDisabled={enviada} />
              <TextArea id="saidas" label="Saída" rows={5} placeholder='{ "categoria": …, "prioridade": … }' value={s.saidas} onChange={(v) => set({ saidas: v })} isDisabled={enviada} hint="Liste os valores permitidos." />
            </div>
          </Pergunta>
          <Pergunta n={3} titulo="Como você vai saber que funcionou?" feito={ok.criterios}>
            <ul className="flex flex-col gap-2.5">
              {s.criterios.map((c, i) => (
                <li key={i} className="flex items-center gap-2">
                  <Input id={`crit-${i}`} aria-label={`Critério ${i + 1}`} className="flex-1" placeholder={i === 0 ? 'Ex.: 100% das respostas são JSON válido' : 'Outro critério que dá para conferir'} value={c} onChange={(v) => set({ criterios: s.criterios.map((x, j) => (j === i ? v : x)) })} isDisabled={enviada} />
                  {s.criterios.length > 1 && !enviada && <ButtonUtility color="tertiary" size="sm" icon={Trash01} tooltip="Remover" aria-label={`Remover critério ${i + 1}`} onPress={() => set({ criterios: s.criterios.filter((_, j) => j !== i) })} />}
                </li>
              ))}
            </ul>
            {!enviada && <Button color="link-color" size="sm" iconLeading={Plus} className="mt-3" onPress={() => set({ criterios: [...s.criterios, ''] })}>Adicionar critério</Button>}
          </Pergunta>
          <Pergunta n={4} titulo="Como a IA entra na solução?" feito={ok.uso}>
            <TextArea id="uso" aria-label="Como a IA será usada" rows={4} placeholder="Ex.: O modelo sugere a classificação; o sistema confere os valores…" value={s.usoIA} onChange={(v) => set({ usoIA: v })} isDisabled={enviada} hint="O que o modelo faz, o que ele não decide sozinho e como você confere a resposta." />
          </Pergunta>
        </fieldset>

        <div className="flex flex-col gap-4 rounded-b-[20px] border-t border-secondary bg-secondary px-6 py-5 sm:flex-row sm:items-center">
          {enviada ? (
            <>
              <p className="flex-1 text-md text-secondary"><strong className="font-semibold text-primary">Plano enviado.</strong> A montagem está liberada e o plano fica aqui para consulta.</p>
              <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar('/estudante/desafio/ambiente')}>Ir para a montagem</Button>
            </>
          ) : (
            <>
              <p className="flex flex-1 items-center gap-2 text-md text-tertiary"><Lock01 className="size-4 shrink-0" aria-hidden /> {pronta ? 'Tudo pronto. A montagem abre depois do envio.' : `A montagem abre depois do envio. Faltam ${4 - completas} pergunta${4 - completas === 1 ? '' : 's'}.`}</p>
              <Button size="lg" iconLeading={Send01} isDisabled={!pronta} onPress={enviar}>Enviar plano</Button>
            </>
          )}
        </div>
      </Card>
    </div>
  );
}
