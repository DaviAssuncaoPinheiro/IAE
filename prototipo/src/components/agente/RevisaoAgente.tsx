import { AlertCircle, AlertTriangle, CheckCircle, ChevronRight } from '@untitledui/icons';
import type { IdBloco, ValidacaoAgente } from '@shared/contrato';
import { cx } from '@/utils/cx';
import { META } from './blocos';

/** "Revisão do agente": problemas da validação, erros primeiro. Clicar leva ao bloco. */
export function RevisaoAgente({ validacao, carregando, aoEscolher, className }: { validacao: ValidacaoAgente | null; carregando: boolean; aoEscolher: (t: IdBloco) => void; className?: string }) {
  const problemas = [...(validacao?.problemas ?? [])].sort((a, b) => (a.gravidade === b.gravidade ? 0 : a.gravidade === 'erro' ? -1 : 1));
  const erros = problemas.filter((p) => p.gravidade === 'erro').length;
  const avisos = problemas.length - erros;
  const resumo = !validacao
    ? carregando ? 'Conferindo o agente...' : 'Ainda não conferido.'
    : erros
      ? `${erros} ${erros === 1 ? 'erro impede' : 'erros impedem'} de rodar${avisos ? ` · ${avisos} ${avisos === 1 ? 'aviso' : 'avisos'}` : ''}`
      : avisos
        ? `Pode rodar · ${avisos} ${avisos === 1 ? 'aviso' : 'avisos'} para olhar`
        : 'Tudo certo para rodar';

  return (
    <section aria-labelledby="revisao-h" className={cx('rounded-[20px] bg-primary p-5 shadow-xs ring-1 ring-secondary', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="revisao-h" className="text-md font-bold text-primary">Revisão do agente</h2>
        <p className={cx('text-sm font-medium', erros ? 'text-error-primary' : avisos ? 'text-warning-primary' : 'text-tertiary')} aria-live="polite">{resumo}</p>
      </div>
      {validacao && problemas.length === 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-success-primary px-3 py-2.5 text-sm font-medium text-success-primary">
          <CheckCircle className="size-4 shrink-0" aria-hidden /> Nenhum problema encontrado. Rode o agente para ver como ele se sai.
        </p>
      )}
      {problemas.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {problemas.map((p, i) => {
            const erro = p.gravidade === 'erro';
            const Icone = erro ? AlertCircle : AlertTriangle;
            const conteudo = (
              <>
                <Icone className={cx('mt-0.5 size-4 shrink-0', erro ? 'text-fg-error-primary' : 'text-fg-warning-primary')} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{erro ? 'Erro' : 'Aviso'}{p.blocoTipo ? ` no bloco ${META[p.blocoTipo].nome}` : ''}: </span>
                  {p.blocoTipo && <span aria-hidden className="mr-1.5 font-semibold text-primary">{META[p.blocoTipo].nome}</span>}
                  <span className="text-secondary">{p.texto}</span>
                </span>
              </>
            );
            const base = cx('flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm', erro ? 'bg-error-primary' : 'bg-warning-primary');
            return (
              <li key={i}>
                {p.blocoTipo ? (
                  <button type="button" onClick={() => aoEscolher(p.blocoTipo!)} className={cx(base, 'cursor-pointer outline-focus-ring transition hover:brightness-[0.98] focus-visible:outline-2')}>
                    {conteudo}
                    <ChevronRight className="mt-0.5 size-4 shrink-0 text-fg-quaternary" aria-hidden />
                  </button>
                ) : (
                  <div className={base}>{conteudo}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
