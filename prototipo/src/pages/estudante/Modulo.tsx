import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle, HeartHand, XCircle } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import { Button } from '@/components/base/buttons/button';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Card, PageHeader, Termo } from '@/components/app/ui';
import { CenaSucesso } from '@/components/app/illustrations';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { glossario, moduloAtual } from '@/data/trilhas';

const T = ({ k, children }: { k: keyof typeof glossario | string; children: ReactNode }) => (
  <Termo termo={k} definicao={glossario[k]}>{children}</Termo>
);

const alternativas = [
  { id: 'a', texto: 'Aumentar a temperatura para o modelo “pensar” melhor.', certa: false, explica: 'Temperatura alta deixa a saída mais variada, o oposto do que um contrato precisa.' },
  { id: 'b', texto: 'Conferir os campos contra o schema e tratar o que não bater.', certa: true, explica: 'Isso. O prompt pede, mas é o seu código que garante o contrato.' },
  { id: 'c', texto: 'Pedir no prompt, em letras maiúsculas, para nunca errar.', certa: false, explica: 'Reforçar a instrução ajuda pouco: o modelo continua podendo errar.' },
];

const schema = [
  ['{', ''],
  ['  "type"', ': "object",'],
  ['  "required"', ': ["categoria", "prioridade"],'],
  ['  "properties"', ': {'],
  ['    "categoria"', ': {'],
  ['      "enum"', ': ["acesso", "financeiro", "técnico", "comercial", "outros"]'],
  ['    }', ','],
  ['    "prioridade"', ': { "enum": ["baixa", "média", "alta", "crítica"] },'],
  ['    "confianca"', ': { "type": "number", "minimum": 0, "maximum": 1 }'],
  ['  }', ''],
  ['}', ''],
];

export default function Modulo() {
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const [resposta, setResposta] = useState<string | null>(null);
  const lidas = new Set(estado.secoesLidas);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => {
        if (en.isIntersecting) {
          const id = en.target.id;
          atualizar((e) => (e.secoesLidas.includes(id) ? {} : { secoesLidas: [...e.secoesLidas, id] }));
        }
      }),
      { rootMargin: '0px 0px -55% 0px' },
    );
    moduloAtual.secoes.forEach((s) => { const el = document.getElementById(s.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [atualizar]);

  const progresso = estado.moduloConcluido ? 1 : lidas.size / moduloAtual.secoes.length;
  const concluir = () => {
    atualizar({ moduloConcluido: true, secoesLidas: moduloAtual.secoes.map((s) => s.id) });
    mostrarToast('Módulo concluído. Progresso salvo.');
  };
  const alt = alternativas.find((a) => a.id === resposta);

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={`Trilha 2 · Módulo ${moduloAtual.ordem} de ${moduloAtual.totalTrilha}`}
        title={moduloAtual.titulo}
        description={`Leitura de ${moduloAtual.duracaoMin} minutos. Passe o mouse nas palavras sublinhadas para ver o que significam.`}
      />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,680px)_220px] lg:justify-between">
        <article className="min-w-0 text-lg leading-[1.75] text-secondary [&_h2]:mb-3 [&_h2]:scroll-mt-8 [&_h2]:text-display-xs [&_h2]:font-bold [&_h2]:text-primary">
          <div className="flex flex-col gap-12">
            <section id="por-que" className="scroll-mt-8">
              <h2>Por que texto livre não basta</h2>
              <p>Quando outro sistema vai consumir a resposta de um modelo, “quase certo” é o mesmo que errado. Um campo com nome diferente, um valor que ninguém previu ou um parágrafo de cortesia antes do JSON quebram a integração em produção.</p>
              <p className="mt-4">O modelo processa e devolve <T k="Token">tokens</T>, não objetos. Ele não sabe que existe um banco de dados esperando a resposta. Quem sabe é você, e por isso o formato precisa ser combinado e conferido.</p>
            </section>

            <section id="contrato" className="scroll-mt-8">
              <h2>O contrato: JSON Schema</h2>
              <p>Antes de escrever o prompt, defina o contrato da saída com um <T k="JSON Schema">JSON Schema</T>. Ele diz quais campos existem, de que tipo são e quais valores são aceitos.</p>
              <pre className="scroll-code mt-6 overflow-x-auto rounded-2xl bg-code-bg p-5 font-mono text-[13px] leading-6 text-code-text"><code>
                {schema.map(([k, v], i) => <span key={i} className="block"><span className={k.includes('"') ? 'text-code-const' : ''}>{k}</span><span className="text-code-string">{v}</span></span>)}
              </code></pre>
            </section>

            <section id="prompt" className="scroll-mt-8">
              <h2>Prompt de sistema e exemplos</h2>
              <p>O <T k="Prompt de sistema">prompt de sistema</T> descreve o papel do modelo e repete o formato esperado. Dois ou três exemplos de entrada e saída, a técnica <T k="Few-shot">few-shot</T>, costumam reduzir bastante os desvios.</p>
              <p className="mt-4">Para classificação, use <T k="Temperatura">temperatura</T> 0: você quer a mesma resposta para o mesmo chamado, não criatividade.</p>
            </section>

            <section id="validar" className="scroll-mt-8">
              <h2>Validar antes de confiar</h2>
              <p>Mesmo com tudo isso, o modelo pode inventar um valor plausível e fora do combinado. É uma forma de <T k="Alucinação">alucinação</T>. O prompt pede; <strong className="font-semibold text-primary">quem garante o contrato é o seu código</strong>.</p>
              <div className="mt-6 flex gap-4 rounded-2xl bg-brand-primary p-5">
                <FeaturedIcon icon={HeartHand} color="brand" theme="light" size="md" className="bg-primary" />
                <div className="text-md">
                  <p className="font-semibold text-brand-primary">Uso responsável da IA</p>
                  <p className="mt-1 text-brand-secondary">Decida antes de programar o que acontece quando a validação falha: tentar de novo, usar um valor padrão seguro ou pedir a uma pessoa para revisar. Essa decisão vai para o seu diário.</p>
                </div>
              </div>
            </section>

            <section id="checagem" className="scroll-mt-8">
              <h2>Checagem rápida</h2>
              <Card className="p-6">
                <p className="text-md font-semibold text-primary">O modelo devolveu <code className="rounded-md bg-secondary px-1.5 py-0.5 font-mono text-sm">"prioridade": "urgentíssima"</code>. Qual é a melhor reação do seu sistema?</p>
                <AriaRadioGroup aria-label="Pergunta de checagem" value={resposta ?? ''} onChange={setResposta} className="mt-5 flex flex-col gap-3">
                  {alternativas.map((a) => (
                    <AriaRadio key={a.id} value={a.id} className={({ isSelected, isFocusVisible }) => cx(
                      'flex cursor-pointer items-start gap-3 rounded-2xl p-4 text-md ring-1 transition outline-focus-ring',
                      isSelected ? (a.certa ? 'bg-success-primary ring-2 ring-fg-success-secondary' : 'bg-error-primary ring-2 ring-error_subtle') : 'ring-secondary hover:bg-primary_hover',
                      isFocusVisible && 'outline-2 outline-offset-2',
                    )}>
                      {({ isSelected }) => (<><RadioButtonBase isSelected={isSelected} className="mt-1" /><span className="text-primary">{a.texto}</span></>)}
                    </AriaRadio>
                  ))}
                </AriaRadioGroup>
                {alt && (
                  <p role="status" className={cx('mt-4 flex items-center gap-2 text-md font-medium', alt.certa ? 'text-success-primary' : 'text-error-primary')}>
                    {alt.certa ? <CheckCircle className="size-5" aria-hidden /> : <XCircle className="size-5" aria-hidden />} {alt.explica}
                  </p>
                )}
              </Card>
            </section>

            <Card className={cx('flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center', estado.moduloConcluido && 'bg-success-primary ring-0')}>
              {estado.moduloConcluido ? (
                <>
                  <CenaSucesso className="w-28 shrink-0" />
                  <div className="flex-1">
                    <p className="text-lg font-bold text-primary">Módulo concluído. Muito bem!</p>
                    <p className="text-md text-tertiary">Agora aplique o que aprendeu no desafio de triagem.</p>
                  </div>
                  <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar('/estudante/desafio/especificacao')}>Ir para o desafio</Button>
                </>
              ) : (
                <>
                  <p className="flex-1 text-md text-tertiary">Terminou a leitura e a checagem? Marque como concluído para liberar o próximo módulo.</p>
                  <Button size="lg" iconLeading={Check} onPress={concluir}>Marcar como concluído</Button>
                </>
              )}
            </Card>
          </div>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-10">
            <p className="text-sm font-semibold text-primary">Neste módulo</p>
            <div className="mt-3"><ProgressBar value={Math.round(progresso * 100)} labelPosition="right" /></div>
            <ol className="mt-5 flex flex-col gap-1 border-l-2 border-secondary">
              {moduloAtual.secoes.map((s) => {
                const ok = lidas.has(s.id) || estado.moduloConcluido;
                return (
                  <li key={s.id}>
                    <a href={`#${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                      className={cx('-ml-0.5 flex items-center gap-2 border-l-2 py-1.5 pl-3.5 text-sm transition', ok ? 'border-brand text-primary' : 'border-transparent text-tertiary hover:text-secondary')}>
                      <span className="flex-1">{s.titulo}</span>
                      {ok && <Check className="size-4 text-fg-brand-primary" aria-label="lida" />}
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
