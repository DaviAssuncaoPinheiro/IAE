import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { blocos } from '@/lib/montagem';
import { dicas, titulosCriterios } from '@/lib/avaliacao';
import { melhorNota, useEstado, type Decisao } from '@/lib/estado';
import { Botao, Cartao, Etiqueta, cx } from '@/componentes/ui';
import EtapasMissao from '@/componentes/EtapasMissao';

const MIN = 20;

function Campo({ id, rotulo, valor, aoMudar, placeholder }: { id: string; rotulo: string; valor: string; aoMudar: (v: string) => void; placeholder: string }) {
  const falta = Math.max(0, MIN - valor.trim().length);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {rotulo}
      </label>
      <textarea
        id={id}
        value={valor}
        onChange={(e) => aoMudar(e.target.value.slice(0, 600))}
        rows={3}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border-2 border-tinta bg-cartao p-3 outline-none focus:shadow-carimbo-sm"
      />
      <p className={cx('text-xs', falta ? 'text-tinta-3' : 'text-verde')}>{falta ? `Faltam ${falta} caracteres` : 'Ok'}</p>
    </div>
  );
}

export default function Diario() {
  const { estado, atualizarMissao } = useEstado();
  const navegar = useNavigate();
  const m = estado.missao;
  if (!estado.nome) return <Navigate to="/" replace />;
  if (!m.tentativas.length) return <Navigate to="/missao/laboratorio" replace />;

  const d = m.diario;
  const usadas = Object.entries(m.dicas).filter(([, n]) => n > 0);
  const [critDica, nivelDica] = usadas[0] ?? [];
  const textoDica = critDica ? [dicas[critDica].pergunta, dicas[critDica].pista, dicas[critDica].concreta][(nivelDica ?? 1) - 1] : null;
  const set = (p: Partial<typeof d>) => atualizarMissao((mm) => ({ diario: { ...mm.diario, ...p } }));
  const ok = (s: string) => s.trim().length >= MIN;
  const completo = d.bloco && ok(d.blocoPorque) && (!textoDica || (d.dica.decisao && ok(d.dica.porque))) && ok(d.limite);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <EtapasMissao atual={3} />
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-coral">Missão final · Diário de decisões</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">O que você decidiu, e por quê.</h1>
        <p className="mt-1 text-tinta-2">
          Melhor nota: <strong>{melhorNota(m).toLocaleString('pt-BR')}</strong> em {m.tentativas.length} teste(s). Quem usa IA com responsabilidade sabe explicar as próprias
          escolhas. Três respostas curtas.
        </p>
      </div>

      <Cartao className="flex flex-col gap-4 p-6">
        <h2 className="font-display text-xl font-bold">1. Qual bloco mais mudou o resultado?</h2>
        <div className="flex flex-wrap gap-2">
          {blocos.map((b) => (
            <button
              key={b.chave}
              onClick={() => set({ bloco: b.chave })}
              aria-pressed={d.bloco === b.chave}
              className={cx('rounded-full border-2 border-tinta px-3 py-1.5 text-sm font-semibold', d.bloco === b.chave ? 'bg-tinta text-papel' : 'bg-cartao hover:bg-papel-2')}
            >
              {b.titulo}
            </button>
          ))}
        </div>
        <Campo id="porque-bloco" rotulo="Por quê? O que você viu mudar nos chamados?" valor={d.blocoPorque} aoMudar={(v) => set({ blocoPorque: v })} placeholder="Ex.: sem a lista de valores, o modelo inventou 'urgentíssima' e…" />
      </Cartao>

      {textoDica && (
        <Cartao className="flex flex-col gap-4 p-6">
          <h2 className="font-display text-xl font-bold">2. Uma sugestão do tutor</h2>
          <div className="rounded-xl bg-amarelo-claro p-4 text-[15px]">
            <Etiqueta cor="amarelo" className="mb-1 border border-tinta">
              {titulosCriterios[critDica!]}
            </Etiqueta>
            <p>{textoDica}</p>
          </div>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Sua decisão sobre a sugestão">
            {(['aceitei', 'adaptei', 'descartei'] as Decisao[]).map((v) => (
              <button
                key={v}
                role="radio"
                aria-checked={d.dica.decisao === v}
                onClick={() => set({ dica: { ...d.dica, decisao: v } })}
                className={cx('rounded-xl border-2 border-tinta px-4 py-2 font-semibold capitalize', d.dica.decisao === v ? 'bg-tinta text-papel' : 'bg-cartao hover:bg-papel-2')}
              >
                {v}
              </button>
            ))}
          </div>
          <Campo id="porque-dica" rotulo="Por quê?" valor={d.dica.porque} aoMudar={(v) => set({ dica: { ...d.dica, porque: v } })} placeholder="Ex.: aceitei, mas ajustei o limite porque…" />
        </Cartao>
      )}

      <Cartao className="flex flex-col gap-4 p-6">
        <h2 className="font-display text-xl font-bold">{textoDica ? '3' : '2'}. Onde você não confiaria nesse assistente sozinho?</h2>
        <Campo id="limite" rotulo="Descreva uma situação real em que uma pessoa precisa decidir." valor={d.limite} aoMudar={(v) => set({ limite: v })} placeholder="Ex.: quando o cliente ameaça processo, porque…" />
      </Cartao>

      <div className="flex flex-wrap items-center gap-3">
        <Botao
          disabled={!completo}
          onClick={() => {
            atualizarMissao({ concluida: true });
            navegar('/missao/certificado');
          }}
        >
          <Check className="size-4" aria-hidden /> Finalizar missão
        </Botao>
        <Botao variante="fantasma" onClick={() => navegar('/missao/laboratorio')}>
          Voltar ao laboratório <ArrowRight className="size-4" aria-hidden />
        </Botao>
      </div>
    </div>
  );
}
