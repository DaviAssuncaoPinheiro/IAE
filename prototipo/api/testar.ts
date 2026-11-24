// POST /api/testar → roda os 8 chamados da missão em um modelo de linguagem real.
// Segurança: o cliente envia só a configuração (liga/desliga + números). O prompt e os chamados
// são montados aqui no servidor, então este endpoint não serve como "IA grátis" para outros usos.
import Anthropic from '@anthropic-ai/sdk';
import { chamados } from '../src/data/missao.js';
import { mascarar, montarPrompt, sanitizarConfig, type Config } from '../src/lib/montagem.js';

const MODELO = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';
const JANELA_MS = 10 * 60 * 1000;
const LIMITE_POR_IP = Number(process.env.LIMITE_POR_IP || 12);

const usoPorIp = new Map<string, number[]>();
const cache = new Map<string, { id: string; bruto: string }[]>();

function permitido(ip: string) {
  const agora = Date.now();
  const recentes = (usoPorIp.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE_POR_IP) return false;
  recentes.push(agora);
  usoPorIp.set(ip, recentes);
  return true;
}

function chaveCache(c: Config) {
  // Temperatura não é enviada ao modelo (os modelos atuais controlam a amostragem); fica fora da chave.
  const { temperatura: _t, limiar: _l, validar: _v, revisao: _r, ...resto } = c;
  return JSON.stringify(resto);
}

let cliente: Anthropic | null = null;

async function classificar(sistema: string, texto: string): Promise<string> {
  cliente ??= new Anthropic();
  const resposta = await cliente.beta.messages.create({
    model: MODELO,
    max_tokens: 2048,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'low' },
    ...(sistema ? { system: sistema } : {}),
    messages: [{ role: 'user', content: texto }],
  });
  if (resposta.stop_reason === 'refusal') return '[o modelo recusou responder]';
  return resposta.content
    .map((b) => (b.type === 'text' ? b.text : ''))
    .join('')
    .trim();
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json({ erro: 'Modo IA real não configurado neste servidor.' }, { status: 503 });
  }
  const ip = (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (!permitido(ip)) {
    return Response.json({ erro: 'Muitos testes seguidos. Espere alguns minutos ou use o simulador.' }, { status: 429 });
  }

  let corpo: unknown;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ erro: 'Requisição inválida.' }, { status: 400 });
  }
  const config = sanitizarConfig((corpo as { config?: unknown })?.config);
  const chave = chaveCache(config);
  const emCache = cache.get(chave);
  if (emCache) return Response.json({ respostas: emCache, cache: true });

  const sistema = montarPrompt(config);
  try {
    const respostas = await Promise.all(
      chamados.map(async (ch) => {
        const texto = config.mascarar ? mascarar(ch.texto) : ch.texto;
        return { id: ch.id, bruto: await classificar(sistema, texto) };
      }),
    );
    if (cache.size > 300) cache.clear();
    cache.set(chave, respostas);
    return Response.json({ respostas, cache: false });
  } catch (erro) {
    if (erro instanceof Anthropic.RateLimitError) {
      return Response.json({ erro: 'O serviço de IA está ocupado. Tente de novo em instantes ou use o simulador.' }, { status: 429 });
    }
    if (erro instanceof Anthropic.AuthenticationError) {
      return Response.json({ erro: 'Chave da IA inválida no servidor.' }, { status: 503 });
    }
    if (erro instanceof Anthropic.APIError) {
      return Response.json({ erro: `Falha no serviço de IA (${erro.status ?? 'rede'}). Use o simulador.` }, { status: 502 });
    }
    return Response.json({ erro: 'Erro inesperado. Use o simulador.' }, { status: 500 });
  }
}
