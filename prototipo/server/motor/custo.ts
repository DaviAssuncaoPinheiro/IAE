/** Custo simulado e nota de custo (REGRAS_MOTOR.md, seções 5 e 7). Módulo puro. */
import type { ConfigModelo } from '../../shared/contrato.ts';

/** R$ por mil tokens. */
export const PRECO_POR_MIL: Record<ConfigModelo['modelo'], number> = { leve: 0.01, medio: 0.03, grande: 0.08 };

/** Multiplicador de tokens do passo Modelo. */
export const MULTIPLICADOR: Record<ConfigModelo['modelo'], number> = { leve: 0.8, medio: 1.0, grande: 1.6 };

export const TOKENS_TUTOR = 180;

export function calcularCusto(tokens: number, modelo: ConfigModelo['modelo']): number {
  return Math.round(tokens * PRECO_POR_MIL[modelo] * 10) / 10000; // 4 casas
}

/** 10 até 70% do orçamento, cai em linha reta até 0 em 150%. */
export function notaCusto(tokens: number, orcamento: number): number {
  const fracao = tokens / orcamento;
  if (fracao <= 0.7) return 10;
  if (fracao >= 1.5) return 0;
  return arred1(10 * (1.5 - fracao) / 0.8);
}

export function arred1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function formatarNumero(n: number): string {
  return n.toLocaleString('pt-BR');
}

export function formatarDecimal(n: number, casas = 2): string {
  return n.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: casas });
}
