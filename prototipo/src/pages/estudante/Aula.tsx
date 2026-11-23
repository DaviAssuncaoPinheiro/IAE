import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle, HeartHand, Stars02, XCircle } from '@untitledui/icons';
import { Radio as AriaRadio, RadioGroup as AriaRadioGroup } from 'react-aria-components';
import { Button } from '@/components/base/buttons/button';
import { RadioButtonBase } from '@/components/base/radio-buttons/radio-buttons';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { FeaturedIcon } from '@/components/foundations/featured-icon/featured-icon';
import { Card, PageHeader, Termo } from '@/components/app/ui';
import { CenaSucesso } from '@/components/app/illustrations';
import { Atividade } from '@/components/app/atividades';
import { useDemo } from '@/lib/store';
import { cx } from '@/utils/cx';
import { aulas, glossario, trilha, type BlocoAula } from '@/data/aulas';

/** Converte **negrito** e [[Termo|texto]] (glossário em tooltip). */
function Texto({ texto }: { texto: string }) {
  const partes = texto.split(/(\*\*[^*]+\*\*|\[\[[^\]]+\]\])/g);
  return (
    <>
      {partes.map((p, i) => {
        if (p.startsWith('**')) return <strong key={i} className="font-semibold text-primary">{p.slice(2, -2)}</strong>;
        if (p.startsWith('[[')) {
          const [termo, exibido] = p.slice(2, -2).split('|');
          return <Termo key={i} termo={termo} definicao={glossario[termo] ?? ''}>{exibido ?? termo}</Termo>;
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

function Bloco({ b }: { b: BlocoAula }): ReactNode {
  if (b.tipo === 'p') return <p><Texto texto={b.texto} /></p>;
  if (b.tipo === 'codigo')
    return (
      <pre className="scroll-code overflow-x-auto rounded-2xl bg-code-bg p-5 font-mono text-[13px] leading-6 text-code-text"><code>
        {b.linhas.map(([k, v], i) => <span key={i} className="block"><span className={k.includes('"') ? 'text-code-const' : ''}>{k}</span><span className="text-code-string">{v}</span></span>)}
      </code></pre>
    );
  if (b.tipo === 'cuidado')
    return (
      <div className="flex gap-4 rounded-2xl bg-brand-primary p-5">
        <FeaturedIcon icon={HeartHand} color="brand" theme="light" size="md" className="bg-primary" />
        <div className="text-md">
          <p className="font-semibold text-brand-primary">{b.titulo}</p>
          <p className="mt-1 text-brand-secondary">{b.texto}</p>
        </div>
      </div>
    );
  return (
    <Card className="p-6">
      <div className="mb-5 flex items-start gap-3">
        <FeaturedIcon icon={Stars02} color="brand" theme="light" size="md" />
        <div>
          <p className="text-md font-semibold text-primary">{b.titulo}</p>
          <p className="text-md text-tertiary">{b.instrucao}</p>
        </div>
      </div>
      <div className="text-md leading-normal">
        <Atividade tipo={b.atividade} />
      </div>
    </Card>
  );
}

export default function AulaRota() {
  const { id } = useParams();
  const aula = aulas.find((a) => String(a.id) === id);
  if (!aula) return <Navigate to="/estudante/aulas" replace />;
  return <Aula key={aula.id} aulaId={aula.id} />;
}

function Aula({ aulaId }: { aulaId: number }) {
  const aula = aulas.find((a) => a.id === aulaId)!;
  const { estado, atualizar, mostrarToast } = useDemo();
  const navegar = useNavigate();
  const chave = `aula-${aula.id}`;
  const [resposta, setResposta] = useState<string | null>(estado.respostasChecagem[chave] ?? null);
  const concluida = estado.aulasConcluidas.includes(aula.id);
  const lidas = new Set(estado.secoesLidas.filter((s) => s.startsWith(`${aula.id}:`)).map((s) => s.split(':')[1]));
  const secoes = [...aula.secoes.map((s) => ({ id: s.id, titulo: s.titulo })), { id: 'checagem', titulo: 'Checagem rápida' }];
  const proxima = aulas.find((a) => a.id === aula.id + 1);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((en) => {
          if (!en.isIntersecting) return;
          const k = `${aula.id}:${en.target.id}`;
          atualizar((e) => (e.secoesLidas.includes(k) ? {} : { secoesLidas: [...e.secoesLidas, k] }));
        }),
      { rootMargin: '0px 0px -55% 0px' },
    );
    secoes.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aula.id, atualizar]);

  const progresso = concluida ? 1 : lidas.size / secoes.length;
  const alt = aula.checagem.alternativas.find((a) => a.id === resposta);
  const responder = (v: string) => {
    setResposta(v);
    atualizar((e) => ({ respostasChecagem: { ...e.respostasChecagem, [chave]: v } }));
  };
  const concluir = () => {
    atualizar((e) => ({
      aulasConcluidas: e.aulasConcluidas.includes(aula.id) ? e.aulasConcluidas : [...e.aulasConcluidas, aula.id],
      secoesLidas: [...new Set([...e.secoesLidas, ...secoes.map((s) => `${aula.id}:${s.id}`)])],
    }));
    mostrarToast('Aula concluída. Progresso salvo.');
  };

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={`Aula ${aula.id} de ${aulas.length} · ${trilha.titulo}`}
        title={aula.titulo}
        description={`Leitura de ${aula.duracaoMin} minutos, com atividades. Passe o mouse nas palavras sublinhadas para ver o que significam.`}
      />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,680px)_240px] lg:justify-between">
        <article className="min-w-0 text-lg leading-[1.75] text-secondary [&_h2]:mb-3 [&_h2]:scroll-mt-8 [&_h2]:text-display-xs [&_h2]:font-bold [&_h2]:text-primary">
          <div className="flex flex-col gap-12">
            {aula.secoes.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-8">
                <h2>{s.titulo}</h2>
                <div className="flex flex-col gap-5">
                  {s.blocos.map((b, i) => <Bloco key={i} b={b} />)}
                </div>
              </section>
            ))}

            <section id="checagem" className="scroll-mt-8">
              <h2>Checagem rápida</h2>
              <Card className="p-6">
                <p className="text-md font-semibold text-primary">{aula.checagem.pergunta}</p>
                <AriaRadioGroup aria-label="Pergunta de checagem" value={resposta ?? ''} onChange={responder} className="mt-5 flex flex-col gap-3">
                  {aula.checagem.alternativas.map((a) => (
                    <AriaRadio
                      key={a.id}
                      value={a.id}
                      className={({ isSelected, isFocusVisible }) =>
                        cx(
                          'flex cursor-pointer items-start gap-3 rounded-2xl p-4 text-md ring-1 transition outline-focus-ring',
                          isSelected ? (a.certa ? 'bg-success-primary ring-2 ring-fg-success-secondary' : 'bg-error-primary ring-2 ring-error_subtle') : 'ring-secondary hover:bg-primary_hover',
                          isFocusVisible && 'outline-2 outline-offset-2',
                        )
                      }
                    >
                      {({ isSelected }) => (<><RadioButtonBase isSelected={isSelected} className="mt-1" /><span className="text-primary">{a.texto}</span></>)}
                    </AriaRadio>
                  ))}
                </AriaRadioGroup>
                {alt && (
                  <p role="status" className={cx('mt-4 flex items-center gap-2 text-md font-medium', alt.certa ? 'text-success-primary' : 'text-error-primary')}>
                    {alt.certa ? <CheckCircle className="size-5 shrink-0" aria-hidden /> : <XCircle className="size-5 shrink-0" aria-hidden />} {alt.explica}
                  </p>
                )}
              </Card>
            </section>

            <Card className={cx('flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center', concluida && 'bg-success-primary ring-0')}>
              {concluida ? (
                <>
                  <CenaSucesso className="w-28 shrink-0" />
                  <div className="flex-1">
                    <p className="text-lg font-bold text-primary">Aula concluída. Muito bem!</p>
                    <p className="text-md text-tertiary">{proxima ? `Próxima: ${proxima.titulo}.` : 'Agora aplique tudo no desafio de triagem.'}</p>
                  </div>
                  {proxima ? (
                    <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar(`/estudante/aula/${proxima.id}`)}>Próxima aula</Button>
                  ) : (
                    <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar('/estudante/desafio/especificacao')}>Ir para o desafio</Button>
                  )}
                </>
              ) : (
                <>
                  <p className="flex-1 text-md text-tertiary">Terminou a leitura e a checagem? Marque como concluída para seguir.</p>
                  <Button size="lg" iconLeading={Check} onPress={concluir} isDisabled={!alt}>Marcar como concluída</Button>
                </>
              )}
            </Card>
          </div>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-10 flex flex-col gap-8">
            <div>
              <p className="text-sm font-semibold text-primary">Nesta aula</p>
              <div className="mt-3"><ProgressBar value={Math.round(progresso * 100)} labelPosition="right" /></div>
              <ol className="mt-5 flex flex-col gap-1 border-l-2 border-secondary">
                {secoes.map((s) => {
                  const ok = lidas.has(s.id) || concluida;
                  return (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                        className={cx('-ml-0.5 flex items-center gap-2 border-l-2 py-1.5 pl-3.5 text-sm transition', ok ? 'border-brand text-primary' : 'border-transparent text-tertiary hover:text-secondary')}
                      >
                        <span className="flex-1">{s.titulo}</span>
                        {ok && <Check className="size-4 text-fg-brand-primary" aria-label="lida" />}
                      </a>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div>
              <p className="text-sm font-semibold text-primary">Todas as aulas</p>
              <ol className="mt-3 flex flex-col gap-1">
                {aulas.map((a) => {
                  const feita = estado.aulasConcluidas.includes(a.id);
                  const atual = a.id === aula.id;
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => navegar(`/estudante/aula/${a.id}`)}
                        className={cx('flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition outline-focus-ring focus-visible:outline-2', atual ? 'bg-secondary font-semibold text-primary' : 'text-tertiary hover:bg-primary_hover hover:text-secondary')}
                      >
                        <span className={cx('grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold', feita ? 'bg-brand-solid text-white' : 'bg-secondary text-tertiary')}>
                          {feita ? <Check className="size-3.5" aria-label="concluída" /> : a.id}
                        </span>
                        <span className="flex-1">{a.titulo}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
