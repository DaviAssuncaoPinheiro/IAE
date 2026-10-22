import { cx } from '@/utils/cx';
import { Rosto } from './brand';

/*
 * Ilustrações orgânicas desenhadas em SVG com a paleta (formas simples e rostos calmos),
 * usadas só em pontos-chave: login, boas-vindas, sucesso e estado vazio.
 */
const C = {
  laranja: '#f2772a', pessego: '#ffcaa5', pessegoClaro: '#ffe5d2', salvia: '#a6c598', salviaEsc: '#659154',
  manteiga: '#f8d36a', manteigaClara: '#fff1c2', azul: '#94bae2', azulClaro: '#dde9f6', marrom: '#3d1a07', creme: '#fbf7f2',
};

export function CenaLogin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 520 440" className={cx('h-auto w-full', className)} aria-hidden>
      <circle cx="390" cy="96" r="58" fill={C.manteiga} />
      <path d="M0 330c90-46 170-58 260-34s170 18 260-20v164H0Z" fill={C.salvia} opacity={0.55} />
      <path d="M0 372c110-30 200-26 290-4s150 14 230-6v78H0Z" fill={C.salvia} />
      {/* personagem azul ao fundo */}
      <path d="M96 318c0-40 26-66 60-66s58 28 58 66c0 22-26 34-58 34s-60-12-60-34Z" fill={C.azul} />
      <Rosto x={155} y={300} s={1.1} />
      {/* personagem principal laranja com o notebook */}
      <path d="M200 330c0-78 46-124 104-124s100 48 100 124c0 40-46 58-102 58s-102-18-102-58Z" fill={C.laranja} />
      <Rosto x={302} y={276} s={1.5} cor={C.marrom} />
      <rect x="250" y="318" width="108" height="66" rx="10" fill={C.creme} />
      <rect x="262" y="330" width="56" height="7" rx="3.5" fill={C.pessego} />
      <rect x="262" y="345" width="78" height="7" rx="3.5" fill={C.azul} />
      <rect x="262" y="360" width="42" height="7" rx="3.5" fill={C.salvia} />
      {/* personagem amarelo */}
      <path d="M400 352c0-30 18-50 44-50s42 20 42 50c0 18-18 26-42 26s-44-8-44-26Z" fill={C.manteiga} />
      <Rosto x={443} y={338} s={0.9} />
      {/* folhas */}
      <path d="M58 360c-6-30 6-58 30-70-2 30-10 52-30 70Z" fill={C.salviaEsc} opacity={0.8} />
      <path d="M470 290c18-14 40-14 50-6-16 10-32 12-50 6Z" fill={C.salviaEsc} opacity={0.6} />
      <circle cx="120" cy="120" r="6" fill={C.pessego} />
      <circle cx="80" cy="190" r="4" fill={C.azul} />
      <circle cx="250" cy="70" r="5" fill={C.salvia} />
    </svg>
  );
}

export function CenaBoasVindas({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 200" className={cx('h-auto w-full', className)} aria-hidden>
      <circle cx="248" cy="58" r="34" fill={C.manteiga} />
      <path d="M0 160c60-30 120-34 180-16s100 10 140-8v64H0Z" fill={C.salvia} opacity={0.6} />
      <path d="M86 168c0-52 30-82 68-82s66 32 66 82c0 26-30 38-66 38s-68-12-68-38Z" fill={C.laranja} />
      <Rosto x={154} y={132} s={1.15} cor={C.marrom} />
      <rect x="124" y="160" width="62" height="38" rx="7" fill={C.creme} />
      <rect x="132" y="168" width="30" height="5" rx="2.5" fill={C.pessego} />
      <rect x="132" y="178" width="42" height="5" rx="2.5" fill={C.azul} />
      <path d="M40 170c-4-22 4-40 22-50-2 22-8 38-22 50Z" fill={C.salviaEsc} opacity={0.7} />
      <circle cx="60" cy="60" r="5" fill={C.pessego} />
      <circle cx="200" cy="24" r="4" fill={C.azul} />
    </svg>
  );
}

export function CenaSucesso({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 180" className={cx('h-auto w-full', className)} aria-hidden>
      <circle cx="120" cy="96" r="70" fill={C.pessegoClaro} />
      <path d="M70 150c0-46 22-74 50-74s50 28 50 74c0 18-22 26-50 26s-50-8-50-26Z" fill={C.laranja} />
      <path d="M74 118c-14-8-22-22-22-36" stroke={C.laranja} strokeWidth={10} strokeLinecap="round" fill="none" />
      <path d="M166 118c14-8 22-22 22-36" stroke={C.laranja} strokeWidth={10} strokeLinecap="round" fill="none" />
      <Rosto x={120} y={116} s={1.1} cor={C.marrom} />
      <circle cx="40" cy="40" r="6" fill={C.manteiga} />
      <circle cx="200" cy="34" r="5" fill={C.salvia} />
      <circle cx="210" cy="96" r="4" fill={C.azul} />
      <circle cx="28" cy="110" r="4" fill={C.salvia} />
      <rect x="150" y="18" width="10" height="10" rx="2" transform="rotate(20 155 23)" fill={C.azul} />
      <rect x="70" y="16" width="9" height="9" rx="2" transform="rotate(-18 74 20)" fill={C.pessego} />
    </svg>
  );
}

export function CenaVazia({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 140" className={cx('h-auto w-full', className)} aria-hidden>
      <ellipse cx="100" cy="122" rx="70" ry="10" fill={C.azulClaro} />
      <path d="M60 116c0-40 18-64 40-64s40 24 40 64c0 12-18 16-40 16s-40-4-40-16Z" fill={C.azul} />
      <Rosto x={100} y={94} s={0.95} />
      <circle cx="150" cy="44" r="16" fill="none" stroke={C.salviaEsc} strokeWidth={5} />
      <path d="M161 56l12 12" stroke={C.salviaEsc} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
}

/** Personagem pequeno para avatares do tutor. */
export function MascoteTutor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cx('size-8 shrink-0', className)} aria-hidden>
      <circle cx="20" cy="20" r="20" fill={C.salvia} />
      <Rosto x={20} y={21} s={0.85} cor="#283d24" />
    </svg>
  );
}
