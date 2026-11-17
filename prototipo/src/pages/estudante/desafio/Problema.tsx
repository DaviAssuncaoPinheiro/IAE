import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen01, Building07, CheckCircle, Tool02 } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { Card, SectionTitle } from '@/components/app/ui';
import { useEntrega } from '@/lib/entrega';
import { fmt } from '@/lib/sessao';

const corPrioridade = (p: string) => {
  const t = p.toLowerCase();
  if (t.startsWith('crít') || t.startsWith('crit')) return 'error' as const;
  if (t === 'alta') return 'warning' as const;
  if (t.startsWith('méd') || t.startsWith('med')) return 'blue' as const;
  return 'gray' as const;
};

export default function Problema() {
  const { entrega } = useEntrega();
  const navegar = useNavigate();
  const d = entrega.desafio;
  const proximo = entrega.especificacaoEnviadaEm ? 'Ver especificação' : 'Escrever especificação';

  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <Card as="section" aria-labelledby="cenario-h" className="p-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-tertiary">
            <Building07 className="size-4 text-fg-quaternary" aria-hidden /> {d.empresa}
          </div>
          <h2 id="cenario-h" className="mt-2 text-lg font-bold text-primary">O cenário</h2>
          <p className="mt-3 whitespace-pre-line text-md leading-relaxed text-secondary">{d.cenario}</p>
          <div className="mt-5 rounded-2xl bg-brand-primary p-5">
            <p className="text-sm font-semibold text-brand-secondary">O que o seu agente precisa fazer</p>
            <p className="mt-1.5 text-md text-primary">{d.enunciado}</p>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card as="section" aria-labelledby="regras-h" className="p-6">
            <h2 id="regras-h" className="text-lg font-bold text-primary">Regras</h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              {d.regras.map((r) => (
                <li key={r} className="flex gap-2.5 text-md text-secondary">
                  <CheckCircle className="mt-1 size-4 shrink-0 text-fg-brand-secondary" aria-hidden /> <span>{r}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card as="section" aria-labelledby="valores-h" className="p-6">
            <h2 id="valores-h" className="text-lg font-bold text-primary">Valores permitidos</h2>
            <p className="mt-1 text-sm text-tertiary">A saída do agente só pode usar estes valores.</p>
            <h3 className="mt-4 text-sm font-semibold text-secondary">Categorias</h3>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Categorias">
              {d.categorias.map((c) => <li key={c}><Badge type="pill-color" color="blue" size="md">{c}</Badge></li>)}
            </ul>
            <h3 className="mt-4 text-sm font-semibold text-secondary">Prioridades</h3>
            <ul className="mt-2 flex flex-wrap gap-2" aria-label="Prioridades">
              {d.prioridades.map((p) => <li key={p}><Badge type="pill-color" color={corPrioridade(p)} size="md">{p}</Badge></li>)}
            </ul>
            <p className="mt-4 text-sm text-tertiary">Limite de uso da IA em cada rodada da banca: {fmt(d.orcamentoTokens)} tokens.</p>
          </Card>
        </div>
      </div>

      <Card as="section" aria-labelledby="exemplos-h" className="p-6">
        <SectionTitle id="exemplos-h" description="Chamados reais da empresa, já classificados por uma pessoa da equipe.">Chamados de exemplo</SectionTitle>
        {/* Tabela no computador, cartões no celular. */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-md">
            <thead>
              <tr className="border-b border-secondary text-sm text-tertiary">
                <th scope="col" className="py-2 pr-4 font-semibold">Chamado</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Texto</th>
                <th scope="col" className="py-2 pr-4 font-semibold">Categoria</th>
                <th scope="col" className="py-2 font-semibold">Prioridade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-secondary">
              {d.exemplos.map((ex) => (
                <tr key={ex.id}>
                  <td className="py-3 pr-4 align-top font-mono text-sm text-tertiary">{ex.id}</td>
                  <td className="py-3 pr-4 align-top text-primary">{ex.texto}</td>
                  <td className="py-3 pr-4 align-top"><Badge type="pill-color" color="blue" size="sm">{ex.categoria}</Badge></td>
                  <td className="py-3 align-top"><Badge type="pill-color" color={corPrioridade(ex.prioridade)} size="sm">{ex.prioridade}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ul className="flex flex-col gap-3 md:hidden">
          {d.exemplos.map((ex) => (
            <li key={ex.id} className="rounded-2xl bg-secondary p-4">
              <p className="font-mono text-xs text-tertiary">{ex.id}</p>
              <p className="mt-1 text-md text-primary">{ex.texto}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge type="pill-color" color="blue" size="sm">{ex.categoria}</Badge>
                <Badge type="pill-color" color={corPrioridade(ex.prioridade)} size="sm">prioridade {ex.prioridade}</Badge>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card as="section" aria-labelledby="ferramentas-h" className="p-6">
          <SectionTitle id="ferramentas-h" description="Funções da empresa que o seu agente vai poder chamar na montagem.">Ferramentas disponíveis</SectionTitle>
          <ul className="flex flex-col gap-3">
            {d.ferramentas.map((f) => (
              <li key={f.id} className="rounded-2xl bg-secondary p-4">
                <p className="flex items-center gap-2 text-md font-semibold text-primary"><Tool02 className="size-4 text-fg-quaternary" aria-hidden /> {f.nome}</p>
                <p className="mt-1 text-sm text-tertiary">{f.descricao}</p>
                <code className="mt-3 block whitespace-pre-wrap break-words rounded-xl bg-code-bg px-3 py-2 font-mono text-[12.5px] text-code-text [overflow-wrap:anywhere]">{f.esquema}</code>
              </li>
            ))}
          </ul>
        </Card>
        <Card as="section" aria-labelledby="documentos-h" className="p-6">
          <SectionTitle id="documentos-h" description="Documentos que o agente vai poder consultar no bloco Conhecimento.">Documentos da empresa</SectionTitle>
          <ul className="flex flex-col gap-3">
            {d.documentos.map((doc) => (
              <li key={doc.id} className="rounded-2xl bg-secondary p-4">
                <p className="flex items-center gap-2 text-md font-semibold text-primary"><BookOpen01 className="size-4 text-fg-quaternary" aria-hidden /> {doc.nome}</p>
                <p className="mt-1 text-sm text-tertiary">{doc.resumo}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="flex flex-col gap-5 p-6 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <h2 className="text-md font-bold text-primary">O que você vai praticar</h2>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="Competências">
            {d.competencias.map((c) => <li key={c}><Badge type="pill-color" color="success" size="md">{c}</Badge></li>)}
          </ul>
        </div>
        <Button size="lg" iconTrailing={ArrowRight} onPress={() => navegar('../especificacao')} className="shrink-0">{proximo}</Button>
      </Card>
    </div>
  );
}
