import { Navigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle, Edit05, XCircle } from '@untitledui/icons';
import { Button } from '@/components/base/buttons/button';
import { Badge } from '@/components/base/badges/badges';
import { ProgressBarCircle } from '@/components/base/progress-indicators/progress-circles';
import { Accordion, Card } from '@/components/app/ui';
import { useDemo } from '@/lib/store';
import { dicas, fmtConf, type Criterio, type Destino } from '@/lib/avaliacao';
import { usuarios } from '@/data/usuarios';
import { cx } from '@/utils/cx';

const TESTES = ['formato', 'contrato', 'acerto', 'eficiencia', 'consistencia'];
const USO = ['privacidade', 'duvida'];

function Lista({ itens }: { itens: Criterio[] }) {
  return (
    <ul className="divide-y divide-border-secondary">
      {itens.map((it) => (
        <li key={it.id} className="flex gap-3 py-3.5">
          {it.ok ? <CheckCircle className="mt-0.5 size-5 shrink-0 text-fg-success-primary" aria-hidden /> : <XCircle className="mt-0.5 size-5 shrink-0 text-fg-error-primary" aria-hidden />}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <p className="text-md font-semibold text-primary">{it.titulo}</p>
              <Badge type="pill-color" color={it.ok ? 'success' : 'error'} size="sm">{it.ok ? 'Atendido' : 'Ainda não'}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-tertiary">{it.detalhe}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

const destino: Record<Destino, { t: string; cor: 'success' | 'blue' | 'error' | 'warning' }> = {
  automatico: { t: 'Automático', cor: 'success' },
  revisao: { t: 'Revisão humana', cor: 'blue' },
  quebrou: { t: 'Quebrou o sistema', cor: 'error' },
  invalido: { t: 'Valor inválido', cor: 'warning' },
};

export default function Resultado() {
  const { estado } = useDemo();
  const ent = estado.entrega;
  if (!ent) return <Navigate to="/estudante/desafio/ambiente" replace />;
  const nome = usuarios.estudante.primeiroNome;
  const ok = ent.criterios.filter((k) => k.ok);
  const falhas = ent.criterios.filter((k) => !k.ok);
  const testes = ent.criterios.filter((k) => TESTES.includes(k.id));
  const uso = ent.criterios.filter((k) => USO.includes(k.id));
  const titulo = ent.nota === 10 ? `Excelente, ${nome}. Seu assistente passou em todos os critérios.` : ent.nota >= 7 ? `Bom trabalho, ${nome}. Falta pouco.` : `Bom começo, ${nome}. Dá para melhorar bastante.`;
  const resumo =
    ent.nota === 10
      ? `Passou nos ${ent.criterios.length} critérios: formato, valores, privacidade e revisão humana estão resolvidos. Agora registre no diário o que você decidiu e por quê.`
      : `Passou em ${ok.length} de ${ent.criterios.length} critérios. O ponto principal agora: ${falhas[0].titulo.toLowerCase()}.`;
  const melhorar = falhas.length
    ? falhas.slice(0, 3).map((f) => dicas[f.id].pista)
    : ['Teste com chamados novos, que o assistente nunca viu, antes de usar de verdade.', 'Combine com a equipe quem cuida da fila de revisão humana.', 'Acompanhe os erros da primeira semana e ajuste o prompt.'];

  return (
    <div className="flex flex-col gap-6">
      <Card as="section" aria-labelledby="nota-h" className="grid gap-8 p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
        <div className="mx-auto">
          <ProgressBarCircle value={ent.nota} max={10} size="xs" label="Nota" valueFormatter={(v) => v.toLocaleString('pt-BR')} />
        </div>
        <div>
          <p className="text-sm font-semibold text-brand-secondary">Correção automática · {ent.modo === 'real' ? 'testado com IA de verdade' : 'testado no simulador'}</p>
          <h2 id="nota-h" className="mt-2 text-display-xs font-bold text-primary">{titulo}</h2>
          <p className="mt-3 text-md text-tertiary">{resumo}</p>
        </div>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card as="section" aria-labelledby="melhorar-h" className="p-6">
          <h2 id="melhorar-h" className="text-lg font-bold text-primary">{falhas.length ? 'O que melhorar agora' : 'Antes de usar de verdade'}</h2>
          <ol className="mt-4 flex flex-col gap-4">
            {melhorar.map((p, i) => (
              <li key={p} className="flex gap-3 text-md text-secondary">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-secondary text-sm font-bold text-brand-secondary">{i + 1}</span>
                <span className="pt-0.5">{p}</span>
              </li>
            ))}
          </ol>
        </Card>

        <div className="flex flex-col gap-3">
          <Accordion title="Critérios técnicos" meta={`${testes.filter((k) => k.ok).length} de ${testes.length} passaram`}>
            <Lista itens={testes} />
          </Accordion>
          <Accordion title="Uso responsável da IA" meta={`${uso.filter((k) => k.ok).length} de ${uso.length} atendidos`}>
            <Lista itens={uso} />
          </Accordion>
          <Accordion title="Chamado por chamado" meta="8 chamados">
            <ul className="divide-y divide-border-secondary">
              {ent.casos.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-primary">{r.id}</span>
                    <Badge type="pill-color" size="sm" color={r.correto === false ? 'error' : destino[r.destino].cor}>{r.correto === false ? 'Classificou errado' : destino[r.destino].t}</Badge>
                    {r.vazouDado && <Badge type="pill-color" size="sm" color="error">Dado pessoal enviado</Badge>}
                    {r.confianca !== undefined && <span className="ml-auto text-xs text-tertiary">confiança {fmtConf(r.confianca)}</span>}
                  </div>
                  <p className="mt-1 text-sm text-tertiary">{r.motivo}</p>
                </li>
              ))}
            </ul>
          </Accordion>
        </div>
      </div>

      <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
        {estado.entregaFinalizada ? (
          <p className="flex flex-1 items-center gap-2 text-md font-semibold text-success-primary"><CheckCircle className="size-5" aria-hidden /> Entrega finalizada. A professora já recebeu seu diário.</p>
        ) : (
          <>
            <div className="flex-1">
              <p className="text-md font-bold text-primary">Último passo: o diário</p>
              <p className="text-md text-tertiary">Conte o que fez com cada sugestão da IA para finalizar a entrega.</p>
            </div>
            <div className={cx('flex flex-wrap gap-3')}>
              {ent.nota < 10 && <Button href="#/estudante/desafio/ambiente" color="secondary" size="lg" iconLeading={ArrowLeft}>Melhorar e reenviar</Button>}
              <Button href="#/estudante/desafio/diario" size="lg" iconLeading={Edit05} iconTrailing={ArrowRight}>Escrever diário</Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
