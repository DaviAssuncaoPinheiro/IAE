import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Check } from '@untitledui/icons';
import type { ModuloDetalhe } from '@shared/contrato';
import { Button } from '@/components/base/buttons/button';
import { ProgressBar } from '@/components/base/progress-indicators/progress-indicators';
import { Card, PageHeader, Termo } from '@/components/app/ui';
import { CenaSucesso, CenaVazia } from '@/components/app/illustrations';
import { api, ApiErro } from '@/lib/api';
import { useSessao } from '@/lib/sessao';
import { cx } from '@/utils/cx';

/** Troca as marcações [[termo]] (ou [[termo|texto]]) por termos do glossário com tooltip. */
function comGlossario(texto: string, glossario: Record<string, string>, chave: string): ReactNode[] {
  const partes: ReactNode[] = [];
  const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  let ultimo = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  const achar = (t: string) => {
    if (glossario[t]) return [t, glossario[t]] as const;
    const k = Object.keys(glossario).find((g) => g.toLowerCase() === t.toLowerCase());
    return k ? ([k, glossario[k]] as const) : null;
  };
  while ((m = re.exec(texto))) {
    if (m.index > ultimo) partes.push(texto.slice(ultimo, m.index));
    const termo = m[1].trim();
    const exibido = (m[2] ?? m[1]).trim();
    const def = achar(termo);
    partes.push(def ? <Termo key={`${chave}-${i++}`} termo={def[0]} definicao={def[1]}>{exibido}</Termo> : exibido);
    ultimo = m.index + m[0].length;
  }
  if (ultimo < texto.length) partes.push(texto.slice(ultimo));
  return partes;
}

/** Texto simples: parágrafos separados por linha em branco, listas com "- " e blocos de código com ```. */
function TextoSecao({ texto, glossario, id }: { texto: string; glossario: Record<string, string>; id: string }) {
  const blocos = texto.split(/```/);
  return (
    <>
      {blocos.map((b, bi) => {
        if (bi % 2 === 1) {
          const codigo = b.replace(/^[a-z]*\n/, '').replace(/\n$/, '');
          return (
            <pre key={bi} className="scroll-code mt-5 overflow-x-auto rounded-2xl bg-code-bg p-5 font-mono text-[13px] leading-6 text-code-text"><code>{codigo}</code></pre>
          );
        }
        return b.split(/\n\s*\n/).filter((p) => p.trim()).map((p, pi) => {
          const linhas = p.trim().split('\n');
          const chave = `${id}-${bi}-${pi}`;
          if (linhas.every((l) => /^\s*[-*] /.test(l))) {
            return (
              <ul key={chave} className="mt-4 flex list-disc flex-col gap-1.5 pl-6 marker:text-fg-brand-secondary first:mt-0">
                {linhas.map((l, li) => <li key={li}>{comGlossario(l.replace(/^\s*[-*] /, ''), glossario, `${chave}-${li}`)}</li>)}
              </ul>
            );
          }
          return <p key={chave} className="mt-4 first:mt-0">{comGlossario(p.trim(), glossario, chave)}</p>;
        });
      })}
    </>
  );
}

export default function Modulo() {
  const { moduloId = '' } = useParams();
  const navegar = useNavigate();
  const { aviso } = useSessao();
  const [modulo, setModulo] = useState<ModuloDetalhe | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [lidas, setLidas] = useState<Set<string>>(new Set());
  const [concluindo, setConcluindo] = useState(false);

  useEffect(() => {
    let vivo = true;
    setModulo(null);
    setErro(null);
    setLidas(new Set());
    api.modulos.obter(moduloId)
      .then((m) => { if (vivo) setModulo(m); })
      .catch((e) => { if (vivo) setErro(e instanceof ApiErro ? e.message : 'Não foi possível abrir o módulo.'); });
    return () => { vivo = false; };
  }, [moduloId]);

  useEffect(() => {
    if (!modulo) return;
    const obs = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => {
        if (en.isIntersecting) {
          const id = en.target.id.replace(/^secao-/, '');
          setLidas((s) => (s.has(id) ? s : new Set(s).add(id)));
        }
      }),
      { rootMargin: '0px 0px -55% 0px' },
    );
    modulo.secoes.forEach((s) => { const el = document.getElementById(`secao-${s.id}`); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [modulo]);

  const progresso = useMemo(() => {
    if (!modulo) return 0;
    if (modulo.concluido || modulo.secoes.length === 0) return 1;
    return lidas.size / modulo.secoes.length;
  }, [modulo, lidas]);

  if (erro) {
    return (
      <Card className="flex flex-col items-center p-10 text-center">
        <CenaVazia className="w-40" />
        <p className="mt-4 text-lg font-bold text-primary">Não deu para abrir o módulo</p>
        <p className="mt-1 text-md text-tertiary">{erro}</p>
        <Button className="mt-5" color="secondary" size="lg" href="#/estudante">Voltar ao início</Button>
      </Card>
    );
  }
  if (!modulo) {
    return (
      <div className="flex flex-col gap-6" role="status" aria-label="Carregando módulo">
        <div className="h-24 w-2/3 animate-pulse rounded-2xl bg-primary" />
        <div className="h-96 max-w-[680px] animate-pulse rounded-[20px] bg-primary" />
      </div>
    );
  }

  const concluir = async () => {
    setConcluindo(true);
    try {
      setModulo(await api.modulos.concluir(modulo.id));
      aviso('Módulo concluído. Progresso salvo.');
    } catch (e) {
      aviso(e instanceof ApiErro ? e.message : 'Não foi possível salvar. Tente de novo.');
    } finally {
      setConcluindo(false);
    }
  };

  const ir = (id: string) => document.getElementById(`secao-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        eyebrow={modulo.trilha}
        title={modulo.titulo}
        description={`Leitura de ${modulo.duracaoMin} minutos. Passe o mouse ou o foco nas palavras sublinhadas para ver o que significam.`}
      />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,680px)_220px] lg:justify-between">
        <article className="min-w-0 text-lg leading-[1.75] text-secondary">
          <div className="flex flex-col gap-12">
            {modulo.secoes.map((s) => (
              <section key={s.id} id={`secao-${s.id}`} aria-labelledby={`titulo-${s.id}`} className="scroll-mt-8">
                <h2 id={`titulo-${s.id}`} className="mb-3 text-display-xs font-bold text-primary">{s.titulo}</h2>
                <TextoSecao texto={s.texto} glossario={modulo.glossario} id={s.id} />
              </section>
            ))}

            <Card className={cx('flex flex-col items-start gap-5 p-6 sm:flex-row sm:items-center', modulo.concluido && 'bg-success-primary ring-0')}>
              {modulo.concluido ? (
                <>
                  <CenaSucesso className="w-28 shrink-0" />
                  <div className="flex-1">
                    <p className="text-lg font-bold text-primary">Módulo concluído. Muito bem!</p>
                    <p className="text-md text-tertiary">Agora aplique o que aprendeu no desafio.</p>
                  </div>
                  <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar('/estudante/desafio/atual')}>Ir para o desafio</Button>
                </>
              ) : (
                <>
                  <p className="flex-1 text-md text-tertiary">Terminou a leitura? Marque como concluído para salvar seu progresso.</p>
                  <Button size="lg" iconLeading={Check} onPress={concluir} isLoading={concluindo} showTextWhileLoading>Marcar como concluído</Button>
                </>
              )}
            </Card>
          </div>
        </article>

        <aside className="order-first lg:order-none" aria-label="Índice do módulo">
          <div className="lg:sticky lg:top-10">
            <p className="text-sm font-semibold text-primary">Neste módulo</p>
            <div className="mt-3"><ProgressBar value={Math.round(progresso * 100)} labelPosition="right" valueFormatter={(v) => `${v}%`} /></div>
            <ol className="mt-5 hidden flex-col gap-1 border-l-2 border-secondary lg:flex">
              {modulo.secoes.map((s) => {
                const ok = lidas.has(s.id) || modulo.concluido;
                return (
                  <li key={s.id}>
                    <a href={`#secao-${s.id}`} onClick={(e) => { e.preventDefault(); ir(s.id); }}
                      className={cx('-ml-0.5 flex items-center gap-2 rounded-r-md border-l-2 py-1.5 pl-3.5 text-sm outline-focus-ring transition focus-visible:outline-2', ok ? 'border-brand text-primary' : 'border-transparent text-tertiary hover:text-secondary')}>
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
