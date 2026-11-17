/**
 * Relógio do servidor. A semente troca o relógio para gravar datas do passado
 * (1 a 17 de novembro de 2026); fora disso vale a hora real.
 * AGENTLAB_AGORA (ISO) fixa a data, útil para demonstrações em outra época.
 */
let relogio: (() => Date) | null = null;

export function agora(): Date {
  if (relogio) return relogio();
  const fixo = process.env.AGENTLAB_AGORA;
  return fixo ? new Date(fixo) : new Date();
}

export function agoraIso(): string {
  return agora().toISOString();
}

export function definirRelogio(fn: (() => Date) | null): void {
  relogio = fn;
}

/** Período da cota no formato "2026-11". */
export function periodoDe(d: Date): string {
  return d.toISOString().slice(0, 7);
}
