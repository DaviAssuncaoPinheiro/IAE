/** Utilitários HTTP: erro padronizado, leitura de JSON, cookies e roteador simples. */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ErroApi, UsuarioPublico } from '../shared/contrato.ts';
import type { Banco } from './db.ts';

export type CodigoErro = NonNullable<ErroApi['codigo']>;

export class ErroHttp extends Error {
  status: number;
  codigo: CodigoErro;
  constructor(status: number, codigo: CodigoErro, mensagem: string) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
  }
}

export const erros = {
  naoAutenticado: (m = 'Faça login para continuar.') => new ErroHttp(401, 'nao_autenticado', m),
  proibido: (m = 'Você não tem permissão para fazer isso.') => new ErroHttp(403, 'proibido', m),
  naoEncontrado: (m = 'Não encontramos o que você procurou.') => new ErroHttp(404, 'nao_encontrado', m),
  invalido: (m: string) => new ErroHttp(400, 'invalido', m),
  etapaBloqueada: (m: string) => new ErroHttp(409, 'etapa_bloqueada', m),
  prazoEncerrado: (m = 'O prazo desta atividade terminou.') => new ErroHttp(409, 'prazo_encerrado', m),
  cotaEsgotada: (m = 'Seu limite de uso da IA acabou. Fale com o professor.') => new ErroHttp(429, 'cota_esgotada', m),
};

export function enviarJson(res: ServerResponse, status: number, corpo: unknown, cabecalhos: Record<string, string | string[]> = {}): void {
  const texto = JSON.stringify(corpo);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(texto),
    'Cache-Control': 'no-store',
    ...cabecalhos,
  });
  res.end(texto);
}

export function enviarErro(res: ServerResponse, e: ErroHttp): void {
  const corpo: ErroApi = { erro: e.message, codigo: e.codigo };
  enviarJson(res, e.status, corpo);
}

const LIMITE_CORPO = 1024 * 1024;

export async function lerCorpo(req: IncomingMessage): Promise<unknown> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of req) {
    tamanho += (parte as Buffer).length;
    if (tamanho > LIMITE_CORPO) throw erros.invalido('O conteúdo enviado é grande demais.');
    partes.push(parte as Buffer);
  }
  if (tamanho === 0) return undefined;
  try {
    return JSON.parse(Buffer.concat(partes).toString('utf8'));
  } catch {
    throw erros.invalido('O conteúdo enviado não é um JSON válido.');
  }
}

export function lerCookies(req: IncomingMessage): Record<string, string> {
  const r: Record<string, string> = {};
  const bruto = req.headers.cookie;
  if (!bruto) return r;
  for (const par of bruto.split(';')) {
    const i = par.indexOf('=');
    if (i < 0) continue;
    const k = par.slice(0, i).trim();
    const v = par.slice(i + 1).trim();
    try {
      r[k] = decodeURIComponent(v);
    } catch {
      r[k] = v;
    }
  }
  return r;
}

/** Usuário logado com dados internos usados nas regras de acesso. */
export interface UsuarioSessao extends UsuarioPublico {
  tokenHash: string;
}

export interface Contexto {
  req: IncomingMessage;
  res: ServerResponse;
  db: Banco;
  params: Record<string, string>;
  query: URLSearchParams;
  corpo: unknown;
  usuario: UsuarioSessao | null;
  /** Cabeçalhos extras da resposta (ex.: Set-Cookie). */
  cabecalhos: Record<string, string | string[]>;
}

export type Manipulador = (ctx: Contexto) => unknown | Promise<unknown>;

interface Rota {
  metodo: string;
  regex: RegExp;
  nomes: string[];
  fn: Manipulador;
}

export class Roteador {
  rotas: Rota[] = [];
  add(metodo: string, caminho: string, fn: Manipulador): void {
    const nomes: string[] = [];
    const padrao = caminho.replace(/\/:([a-zA-Z]+)/g, (_m, nome: string) => {
      nomes.push(nome);
      return '/([^/]+)';
    });
    this.rotas.push({ metodo, regex: new RegExp(`^${padrao}/?$`), nomes, fn });
  }
  get(c: string, fn: Manipulador): void {
    this.add('GET', c, fn);
  }
  post(c: string, fn: Manipulador): void {
    this.add('POST', c, fn);
  }
  put(c: string, fn: Manipulador): void {
    this.add('PUT', c, fn);
  }
  /** Procura a rota. Devolve "metodo" se o caminho existe com outro método. */
  achar(metodo: string, caminho: string): { fn: Manipulador; params: Record<string, string> } | 'metodo' | null {
    let existe = false;
    for (const r of this.rotas) {
      const m = r.regex.exec(caminho);
      if (!m) continue;
      existe = true;
      if (r.metodo !== metodo) continue;
      const params: Record<string, string> = {};
      try {
        r.nomes.forEach((n, i) => {
          params[n] = decodeURIComponent(m[i + 1]);
        });
      } catch {
        return null; // endereço com codificação inválida: trata como não encontrado
      }
      return { fn: r.fn, params };
    }
    return existe ? 'metodo' : null;
  }
}

/* ───── Leitura defensiva do corpo ───── */

export function objeto(v: unknown, msg = 'Envie os dados no formato esperado.'): Record<string, unknown> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw erros.invalido(msg);
  return v as Record<string, unknown>;
}

export function textoObrigatorio(v: unknown, msg: string, max = 200): string {
  if (typeof v !== 'string' || !v.trim()) throw erros.invalido(msg);
  return v.trim().slice(0, max);
}
