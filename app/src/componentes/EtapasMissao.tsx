import { Link } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';
import { useEstado } from '@/lib/estado';
import { cx } from './ui';

const etapas = [
  { n: 1, t: 'Plano', to: '/missao' },
  { n: 2, t: 'Laboratório', to: '/missao/laboratorio' },
  { n: 3, t: 'Diário', to: '/missao/diario' },
  { n: 4, t: 'Certificado', to: '/missao/certificado' },
];

export default function EtapasMissao({ atual }: { atual: number }) {
  const { estado } = useEstado();
  const m = estado.missao;
  const liberada = [true, m.planoEnviado, m.tentativas.length > 0, m.concluida];
  const feita = [m.planoEnviado, m.tentativas.length > 0, m.concluida, m.concluida];

  return (
    <nav aria-label="Etapas da missão" className="nao-imprimir">
      <ol className="flex flex-wrap items-center gap-2">
        {etapas.map((e, i) => {
          const ativo = e.n === atual;
          const conteudo = (
            <span
              className={cx(
                'inline-flex items-center gap-2 rounded-full border-2 border-tinta px-3 py-1.5 text-sm font-semibold',
                ativo ? 'bg-tinta text-papel' : feita[i] ? 'bg-verde-claro' : liberada[i] ? 'bg-cartao' : 'bg-papel-2 text-tinta-3',
              )}
            >
              <span className={cx('grid size-5 place-items-center rounded-full text-[11px] font-bold', ativo ? 'bg-amarelo text-tinta' : 'bg-tinta text-papel')}>
                {feita[i] && !ativo ? <Check className="size-3" /> : !liberada[i] ? <Lock className="size-3" /> : e.n}
              </span>
              {e.t}
            </span>
          );
          return (
            <li key={e.n} className="flex items-center gap-2">
              {liberada[i] && !ativo ? <Link to={e.to}>{conteudo}</Link> : <span aria-current={ativo ? 'step' : undefined}>{conteudo}</span>}
              {i < etapas.length - 1 && <span className="hidden h-0.5 w-5 bg-tinta sm:block" aria-hidden />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
