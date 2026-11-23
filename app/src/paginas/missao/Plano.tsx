import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Check, ClipboardList, Lock } from 'lucide-react';
import { cenario, chamados, CATEGORIAS, PRIORIDADES } from '@/conteudo/missao';
import { titulosCriterios } from '@/lib/avaliacao';
import { useEstado } from '@/lib/estado';
import { Botao, Cartao, Etiqueta, cx } from '@/componentes/ui';
import EtapasMissao from '@/componentes/EtapasMissao';

type Chave = 'risco' | 'sucesso' | 'humano';

const perguntas: { k: Chave; p: string; opcoes: { t: string; bom: boolean; fb: string }[] }[] = [
  {
    k: 'risco',
    p: 'Qual seria o pior erro desse assistente?',
    opcoes: [
      { t: 'Um chamado crítico entrar com prioridade errada e ficar parado na fila.', bom: true, fb: 'Isso. É o erro que mais custa para o cliente e para a empresa. Vale priorizar os testes nele.' },
      { t: 'Classificar um pedido de preço como "outros".', bom: false, fb: 'É um erro, mas de baixo impacto. Pense no que acontece com um sistema fora do ar esperando 4 horas.' },
      { t: 'Demorar 2 segundos para responder.', bom: false, fb: 'Velocidade importa menos que acerto aqui. Um erro rápido continua sendo um erro.' },
    ],
  },
  {
    k: 'sucesso',
    p: 'Como você vai saber que o assistente funciona?',
    opcoes: [
      { t: 'Vou ler algumas respostas e ver se parecem boas.', bom: false, fb: 'Respostas da IA sempre "parecem" boas. Sem critérios, você não percebe os erros sutis.' },
      { t: 'Vou testar com chamados difíceis e critérios definidos antes.', bom: true, fb: 'Isso. É exatamente o que o laboratório faz: 8 chamados e 7 critérios objetivos.' },
      { t: 'Vou perguntar para a própria IA se ela acertou.', bom: false, fb: 'O modelo tende a confirmar o que escreveu. Quem avalia precisa ser independente.' },
    ],
  },
  {
    k: 'humano',
    p: 'Quando uma pessoa deve decidir no lugar da IA?',
    opcoes: [
      { t: 'Nunca. A ideia é automatizar tudo.', bom: false, fb: 'Automatizar tudo inclui automatizar os erros. Casos duvidosos precisam de alguém.' },
      { t: 'Quando a IA estiver com pouca confiança ou o chamado for ilegível.', bom: true, fb: 'Isso. A pessoa cuida das exceções e a IA cuida do volume.' },
      { t: 'Sempre. A IA só sugere e alguém confere cada chamado.', bom: false, fb: 'Seguro, mas a equipe continuaria lendo 1.200 chamados por dia. A IA não ajudaria.' },
    ],
  },
];

export default function Plano() {
  const { estado, atualizarMissao } = useEstado();
  const navegar = useNavigate();
  const m = estado.missao;
  if (!estado.nome) return <Navigate to="/" replace />;
  const completo = perguntas.every((q) => m.plano[q.k]);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-4">
        <EtapasMissao atual={1} />
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-coral">Missão final</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Triagem de chamados com IA</h1>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col gap-5">
          <Cartao className="p-6">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Building2 className="size-5 text-verde" aria-hidden /> O cliente: {cenario.empresa}
            </div>
            <p className="mt-3 text-tinta-2">{cenario.resumo}</p>
            <p className="mt-3 rounded-xl bg-amarelo-claro p-3 font-semibold">{cenario.pedido}</p>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div className="rounded-xl bg-papel p-3">
                <span className="text-xs font-bold uppercase tracking-wider text-tinta-3">Categorias aceitas</span>
                <p className="mt-1 font-mono text-[13px]">{CATEGORIAS.join(', ')}</p>
              </div>
              <div className="rounded-xl bg-papel p-3">
                <span className="text-xs font-bold uppercase tracking-wider text-tinta-3">Prioridades aceitas</span>
                <p className="mt-1 font-mono text-[13px]">{PRIORIDADES.join(', ')}</p>
              </div>
            </div>
          </Cartao>
          <Cartao className="p-6">
            <h2 className="font-display text-lg font-bold">Alguns dos 8 chamados de teste</h2>
            <ul className="mt-3 space-y-2">
              {chamados.slice(0, 3).map((c) => (
                <li key={c.id} className="rounded-xl bg-papel p-3 text-sm">
                  <span className="font-mono font-bold">{c.id}</span> {c.texto}
                </li>
              ))}
            </ul>
          </Cartao>
          <Cartao className="p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold">
              <ClipboardList className="size-5" aria-hidden /> Os 7 critérios da nota
            </h2>
            <ol className="mt-3 space-y-1.5 text-sm text-tinta-2">
              {Object.values(titulosCriterios).map((t, i) => (
                <li key={t} className="flex gap-2">
                  <span className="font-mono font-bold text-tinta">{i + 1}.</span> {t}
                </li>
              ))}
            </ol>
          </Cartao>
        </div>

        <Cartao className="p-6 sm:p-8">
          <Etiqueta cor="azul">Passo 1 de 4</Etiqueta>
          <h2 className="mt-2 font-display text-2xl font-extrabold">Antes de montar, planeje</h2>
          <p className="mt-1 text-tinta-2">Profissional que usa IA bem pensa nos riscos antes de pedir qualquer coisa. Três perguntas rápidas.</p>
          <div className="mt-6 flex flex-col gap-6">
            {perguntas.map((q, qi) => {
              const escolhida = q.opcoes.find((o) => o.t === m.plano[q.k]);
              return (
                <fieldset key={q.k}>
                  <legend className="font-display text-lg font-bold">
                    {qi + 1}. {q.p}
                  </legend>
                  <div className="mt-2 flex flex-col gap-2">
                    {q.opcoes.map((o) => {
                      const sel = m.plano[q.k] === o.t;
                      return (
                        <button
                          key={o.t}
                          disabled={m.planoEnviado}
                          onClick={() => atualizarMissao((mm) => ({ plano: { ...mm.plano, [q.k]: o.t } }))}
                          aria-pressed={sel}
                          className={cx(
                            'flex items-start gap-3 rounded-xl border-2 border-tinta p-3 text-left text-[15px] transition-all',
                            sel ? (o.bom ? 'bg-verde-claro' : 'bg-amarelo-claro') : 'bg-cartao hover:bg-papel-2',
                            m.planoEnviado && !sel && 'opacity-50',
                          )}
                        >
                          <span className={cx('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 border-tinta', sel && 'bg-tinta text-papel')}>
                            {sel && <Check className="size-3" />}
                          </span>
                          {o.t}
                        </button>
                      );
                    })}
                  </div>
                  {escolhida && <p className={cx('mt-2 text-sm', escolhida.bom ? 'text-verde' : 'text-[#8a6100]')}>{escolhida.fb}</p>}
                </fieldset>
              );
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            {m.planoEnviado ? (
              <Botao onClick={() => navegar('/missao/laboratorio')}>
                Ir para o laboratório <ArrowRight className="size-4" aria-hidden />
              </Botao>
            ) : (
              <>
                <Botao
                  disabled={!completo}
                  onClick={() => {
                    atualizarMissao({ planoEnviado: true });
                    navegar('/missao/laboratorio');
                  }}
                >
                  Enviar plano e abrir o laboratório <ArrowRight className="size-4" aria-hidden />
                </Botao>
                {!completo && (
                  <span className="inline-flex items-center gap-1.5 text-sm text-tinta-3">
                    <Lock className="size-4" aria-hidden /> O laboratório abre depois do plano
                  </span>
                )}
              </>
            )}
          </div>
        </Cartao>
      </div>
    </div>
  );
}
