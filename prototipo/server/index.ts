/**
 * AgentLab: servidor da Fase 1.
 *   npm run server   (porta 3333, ou PORT)
 * Em NODE_ENV=production também serve o front a partir de dist/.
 * Banco: server/dados/agentlab.db (criado e semeado se não existir; AGENTLAB_DB troca o caminho).
 */
import { abrirBanco, CAMINHO_PADRAO } from './db.ts';
import { criarServidor } from './app.ts';

const porta = Number(process.env.PORT ?? 3333);
const producao = process.env.NODE_ENV === 'production';
const caminho = process.env.AGENTLAB_DB ?? CAMINHO_PADRAO;

const inicio = Date.now();
const db = abrirBanco(caminho);
const servidor = criarServidor(db, { servirFront: producao });

servidor.listen(porta, () => {
  console.log(`AgentLab API em http://localhost:${porta}/api (banco: ${caminho}, pronto em ${Date.now() - inicio} ms)${producao ? ' · servindo dist/' : ''}`);
});

function encerrar(): void {
  servidor.close(() => {
    db.close();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', encerrar);
process.on('SIGTERM', encerrar);
