/** Abertura do banco SQLite (node:sqlite), criação do esquema e semente. */
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { semear } from './seed.ts';

export type Banco = DatabaseSync;
export type Param = SQLInputValue;

const AQUI = dirname(fileURLToPath(import.meta.url));
export const CAMINHO_PADRAO = join(AQUI, 'dados', 'agentlab.db');
const ESQUEMA = readFileSync(join(AQUI, 'schema.sql'), 'utf8');

/** Abre (ou cria) o banco. Se estiver vazio, cria o esquema e roda a semente. */
export function abrirBanco(caminho: string = CAMINHO_PADRAO): Banco {
  if (caminho !== ':memory:') mkdirSync(dirname(caminho), { recursive: true });
  const db = new DatabaseSync(caminho);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 3000;');
  db.exec(ESQUEMA);
  const n = um<{ n: number }>(db, 'SELECT COUNT(*) AS n FROM usuario');
  if (!n || n.n === 0) transacao(db, () => semear(db));
  return db;
}

/** Apaga tudo e recria a partir da semente (POST /api/demo/reiniciar). */
export function reiniciarBanco(db: Banco): void {
  db.exec('PRAGMA foreign_keys = OFF;');
  const tabelas = todos<{ name: string }>(db, "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
  for (const t of tabelas) db.exec(`DROP TABLE IF EXISTS "${t.name}"`);
  db.exec(ESQUEMA);
  db.exec('PRAGMA foreign_keys = ON;');
  transacao(db, () => semear(db));
}

export function um<T>(db: Banco, sql: string, ...params: Param[]): T | null {
  return (db.prepare(sql).get(...params) as T | undefined) ?? null;
}

export function todos<T>(db: Banco, sql: string, ...params: Param[]): T[] {
  return db.prepare(sql).all(...params) as T[];
}

export function exec(db: Banco, sql: string, ...params: Param[]): void {
  db.prepare(sql).run(...params);
}

/** Roda fn dentro de uma transação. Aninhada, só executa fn. */
export function transacao<T>(db: Banco, fn: () => T): T {
  if (db.isTransaction) return fn();
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}
