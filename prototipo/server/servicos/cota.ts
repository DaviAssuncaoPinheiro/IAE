/** Cota de uso da IA (M2): todo uso do modelo passa por aqui. */
import type { UsoIA } from '../../shared/contrato.ts';
import { exec, um, type Banco } from '../db.ts';
import { erros } from '../http.ts';
import { calcularCusto } from '../motor/custo.ts';
import { agora, periodoDe } from '../tempo.ts';
import { novoId } from './ids.ts';

export const COTA_PADRAO = { tetoTurma: 1_500_000, limitePorEstudante: 50_000, alerta: 0.8 };

export interface ConfigCota {
  tetoTurma: number;
  limitePorEstudante: number;
  alerta: number;
}

/** Cota vigente da turma no período; sem linha no período, herda a mais recente. */
export function cotaDaTurma(db: Banco, turmaId: string, periodo = periodoDe(agora())): ConfigCota {
  const c =
    um<{ teto_turma: number; limite_por_estudante: number; alerta: number }>(db, 'SELECT * FROM cota WHERE turma_id = ? AND periodo = ?', turmaId, periodo) ??
    um<{ teto_turma: number; limite_por_estudante: number; alerta: number }>(db, 'SELECT * FROM cota WHERE turma_id = ? ORDER BY periodo DESC LIMIT 1', turmaId);
  if (!c) return { ...COTA_PADRAO };
  return { tetoTurma: c.teto_turma, limitePorEstudante: c.limite_por_estudante, alerta: c.alerta };
}

export function salvarCota(db: Banco, turmaId: string, cfg: ConfigCota, periodo = periodoDe(agora())): void {
  exec(
    db,
    `INSERT INTO cota (id, turma_id, periodo, teto_turma, limite_por_estudante, alerta) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT (turma_id, periodo) DO UPDATE SET teto_turma = excluded.teto_turma, limite_por_estudante = excluded.limite_por_estudante, alerta = excluded.alerta`,
    novoId('cota'),
    turmaId,
    periodo,
    cfg.tetoTurma,
    cfg.limitePorEstudante,
    cfg.alerta,
  );
}

function intervalo(periodo: string): [string, string] {
  const [a, m] = periodo.split('-').map(Number);
  const ini = new Date(Date.UTC(a, m - 1, 1)).toISOString();
  const fim = new Date(Date.UTC(a, m, 1)).toISOString();
  return [ini, fim];
}

export function usadoUsuario(db: Banco, usuarioId: string, periodo = periodoDe(agora())): number {
  const [ini, fim] = intervalo(periodo);
  return um<{ t: number }>(db, 'SELECT COALESCE(SUM(tokens), 0) AS t FROM uso_modelo WHERE usuario_id = ? AND criado_em >= ? AND criado_em < ?', usuarioId, ini, fim)?.t ?? 0;
}

export function usadoTurma(db: Banco, turmaId: string, periodo = periodoDe(agora())): number {
  const [ini, fim] = intervalo(periodo);
  return um<{ t: number }>(db, 'SELECT COALESCE(SUM(tokens), 0) AS t FROM uso_modelo WHERE turma_id = ? AND criado_em >= ? AND criado_em < ?', turmaId, ini, fim)?.t ?? 0;
}

/** Turma em que o uso do estudante é contado: a primeira matrícula. */
export function turmaDoEstudante(db: Banco, usuarioId: string): string | null {
  return um<{ turma_id: string }>(db, 'SELECT turma_id FROM matricula WHERE usuario_id = ? ORDER BY criada_em LIMIT 1', usuarioId)?.turma_id ?? null;
}

export function usoIA(db: Banco, usuarioId: string, turmaId: string | null = turmaDoEstudante(db, usuarioId)): UsoIA {
  const periodo = periodoDe(agora());
  const cfg = turmaId ? cotaDaTurma(db, turmaId, periodo) : { ...COTA_PADRAO };
  return {
    usadoEstudante: usadoUsuario(db, usuarioId, periodo),
    limiteEstudante: cfg.limitePorEstudante,
    usadoTurma: turmaId ? usadoTurma(db, turmaId, periodo) : 0,
    tetoTurma: cfg.tetoTurma,
    alerta: cfg.alerta,
    periodo,
  };
}

/** Lança 429 se o uso de `tokens` passar do limite do estudante ou do teto da turma. */
export function verificarCota(db: Banco, usuarioId: string, turmaId: string, tokens: number): void {
  const u = usoIA(db, usuarioId, turmaId);
  if (u.usadoEstudante + tokens > u.limiteEstudante) throw erros.cotaEsgotada('Seu limite de uso da IA acabou. Fale com o professor.');
  if (u.usadoTurma + tokens > u.tetoTurma) throw erros.cotaEsgotada('O limite de uso da IA da turma acabou. Fale com o professor.');
}

export interface Cobranca {
  usuarioId: string;
  turmaId: string;
  entregaId: string | null;
  tipo: 'execucao' | 'banca' | 'tutor' | 'exercicio';
  modelo: 'leve' | 'medio' | 'grande';
  tokens: number;
  custo?: number;
}

export function registrarUso(db: Banco, c: Cobranca, quando = agora().toISOString()): void {
  exec(
    db,
    'INSERT INTO uso_modelo (id, usuario_id, turma_id, entrega_id, tipo, modelo, tokens, custo, criado_em) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    novoId('uso'),
    c.usuarioId,
    c.turmaId,
    c.entregaId,
    c.tipo,
    c.modelo,
    c.tokens,
    c.custo ?? calcularCusto(c.tokens, c.modelo),
    quando,
  );
}
