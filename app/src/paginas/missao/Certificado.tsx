import { Navigate, useNavigate } from 'react-router-dom';
import { Award, Printer, RotateCcw, Home } from 'lucide-react';
import { aulas } from '@/conteudo/aulas';
import { blocos } from '@/lib/montagem';
import { melhorNota, useEstado } from '@/lib/estado';
import { Botao, Logo } from '@/componentes/ui';
import EtapasMissao from '@/componentes/EtapasMissao';
import { configInicial } from '@/lib/montagem';

export default function Certificado() {
  const { estado, atualizarMissao } = useEstado();
  const navegar = useNavigate();
  const m = estado.missao;
  if (!estado.nome) return <Navigate to="/" replace />;
  if (!m.concluida) return <Navigate to="/missao/diario" replace />;

  const nota = melhorNota(m);
  const aulasFeitas = aulas.filter((a) => estado.aulas[a.id]?.concluida).length;
  const bloco = blocos.find((b) => b.chave === m.diario.bloco)?.titulo;
  const data = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const selo = nota === 10 ? 'Ouro' : nota >= 7 ? 'Prata' : 'Bronze';

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <EtapasMissao atual={4} />
      <div className="relative">
        <div className="nao-imprimir absolute -right-3 -top-3 h-full w-full rounded-3xl border-2 border-tinta bg-amarelo" />
        <article className="relative rounded-3xl border-2 border-tinta bg-cartao p-8 sm:p-12">
          <div className="flex items-center justify-between">
            <Logo />
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-tinta bg-amarelo px-3 py-1 text-sm font-bold">
              <Award className="size-4" aria-hidden /> Selo {selo}
            </span>
          </div>
          <p className="mt-10 text-sm font-bold uppercase tracking-widest text-tinta-3">Certificado de conclusão</p>
          <h1 className="mt-2 font-display text-5xl font-extrabold tracking-tight">{estado.nome}</h1>
          <p className="mt-4 max-w-xl text-lg text-tinta-2">
            concluiu a trilha <strong className="text-tinta">Use IA com senso crítico</strong> e montou, testou e documentou um assistente de triagem com IA.
          </p>
          <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
            {[
              ['Nota da missão', nota.toLocaleString('pt-BR')],
              ['Testes feitos', String(m.tentativas.length)],
              ['Aulas', `${aulasFeitas}/4`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border-2 border-tinta p-4">
                <dt className="text-xs font-semibold text-tinta-2">{k}</dt>
                <dd className="font-display text-3xl font-extrabold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 space-y-3 text-[15px]">
            <p className="text-xs font-bold uppercase tracking-wider text-tinta-3">Do diário de decisões</p>
            {bloco && (
              <p>
                <strong>Bloco que mais mudou o resultado:</strong> {bloco}. “{m.diario.blocoPorque.trim()}”
              </p>
            )}
            <p>
              <strong>Onde não confiaria na IA sozinha:</strong> “{m.diario.limite.trim()}”
            </p>
          </div>
          <p className="mt-10 border-t-2 border-dashed border-linha pt-4 text-xs text-tinta-3">{data} · AgentLab · Informática Aplicada à Educação</p>
        </article>
      </div>
      <div className="nao-imprimir flex flex-wrap gap-3">
        <Botao onClick={() => window.print()}>
          <Printer className="size-4" aria-hidden /> Imprimir ou salvar PDF
        </Botao>
        <Botao
          variante="secundario"
          onClick={() => {
            atualizarMissao({ config: configInicial, ultima: null, tentativas: [], dicas: {}, concluida: false, diario: { bloco: '', blocoPorque: '', dica: { porque: '' }, limite: '' } });
            navegar('/missao/laboratorio');
          }}
        >
          <RotateCcw className="size-4" aria-hidden /> Refazer a missão
        </Botao>
        <Botao variante="fantasma" onClick={() => navegar('/')}>
          <Home className="size-4" aria-hidden /> Início
        </Botao>
      </div>
    </div>
  );
}
