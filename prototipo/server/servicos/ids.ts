/** Geração de ids curtos e legíveis: "ent_3f9a1c2b7d4e". */
import { randomBytes } from 'node:crypto';

export function novoId(prefixo: string): string {
  return `${prefixo}_${randomBytes(6).toString('hex')}`;
}
