/** Servidor HTTP: API em /api e, em produção, os arquivos do front (dist/). */
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { usuarioDaRequisicao } from './auth.ts';
import type { Banco } from './db.ts';
import { ErroHttp, Roteador, enviarErro, enviarJson, erros, lerCookies, lerCorpo, type Contexto } from './http.ts';
import { rotasAuth } from './rotas/auth.ts';
import { rotasEstudante } from './rotas/estudante.ts';
import { rotasProfessor } from './rotas/professor.ts';

const DIST = resolve(fileURLToPath(new URL('../dist', import.meta.url)));

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
};

export function criarRoteador(): Roteador {
  const r = new Roteador();
  rotasAuth(r);
  rotasEstudante(r);
  rotasProfessor(r);
  return r;
}

function servirEstatico(req: IncomingMessage, res: ServerResponse, caminho: string): void {
  let decodificado = '/';
  try {
    decodificado = decodeURIComponent(caminho);
  } catch {
    // caminho malformado: cai no index.html
  }
  let arquivo = normalize(join(DIST, decodificado));
  if (!arquivo.startsWith(DIST + sep) && arquivo !== DIST) arquivo = join(DIST, 'index.html');
  if (!existsSync(arquivo) || statSync(arquivo).isDirectory()) arquivo = join(DIST, 'index.html');
  if (!existsSync(arquivo)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Front não encontrado. Rode npm run build.');
    return;
  }
  const ext = extname(arquivo);
  res.writeHead(200, {
    'Content-Type': TIPOS[ext] ?? 'application/octet-stream',
    'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
  });
  if (req.method === 'HEAD') res.end();
  else createReadStream(arquivo).pipe(res);
}

export function criarServidor(db: Banco, opcoes: { servirFront?: boolean } = {}): Server {
  const roteador = criarRoteador();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const metodo = req.method ?? 'GET';
    if (!url.pathname.startsWith('/api/') && url.pathname !== '/api') {
      if (opcoes.servirFront && (metodo === 'GET' || metodo === 'HEAD')) {
        try {
          return servirEstatico(req, res, url.pathname);
        } catch (e) {
          console.error(e);
          if (!res.headersSent) res.writeHead(500);
          res.end();
          return;
        }
      }
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Não encontrado.');
      return;
    }
    try {
      const achado = roteador.achar(metodo, url.pathname);
      if (!achado) throw erros.naoEncontrado('Rota não encontrada.');
      if (achado === 'metodo') throw new ErroHttp(405, 'invalido', 'Método não permitido nesta rota.');
      const ctx: Contexto = {
        req,
        res,
        db,
        params: achado.params,
        query: url.searchParams,
        corpo: metodo === 'GET' || metodo === 'HEAD' ? undefined : await lerCorpo(req),
        usuario: usuarioDaRequisicao(db, lerCookies(req)),
        cabecalhos: {},
      };
      const resultado = await achado.fn(ctx);
      enviarJson(res, 200, resultado ?? { ok: true }, ctx.cabecalhos);
    } catch (e) {
      if (e instanceof ErroHttp) return enviarErro(res, e);
      console.error(e);
      enviarErro(res, new ErroHttp(500, 'invalido', 'Algo deu errado no servidor. Tente de novo.'));
    }
  });
}
