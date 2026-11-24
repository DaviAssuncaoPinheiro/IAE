// POST /api/testar → roda os 8 chamados da missão no Gemini (Google).
// Segurança: o cliente envia só a configuração (liga/desliga + números). O prompt e os chamados
// são montados aqui no servidor, então este endpoint não serve como "IA grátis" para outros usos.
import { ApiError, GoogleGenAI } from '@google/genai';
import { chamados } from '../src/data/missao.js';
import { mascarar, montarPrompt, sanitizarConfig, type Config } from '../src/lib/montagem.js';

const CHAVE = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
// Modelo configurável pela Vercel; se o padrão não existir na conta, tenta o apelido "latest".
const MODELOS = [process.env.GEMINI_MODEL, 'gemini-3.8-flash', 'gemini-flash-latest'].filter(Boolean) as string[];
const JANELA_MS = 10 * 60 * 1000;
const LIMITE_POR_IP = Number(process.env.LIMITE_POR_IP || 12);

const usoPorIp = new Map<string, number[]>();
const cache = new Map<string, { id: string; bruto: string }[]>();
let cliente: GoogleGenAI | null = null;
let modeloOk: string | null = null;

function permitido(ip: string) {
  const agora = Date.now();
  const recentes = (usoPorIp.get(ip) ?? []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE_POR_IP) return false;
  recentes.push(agora);
  usoPorIp.set(ip, recentes);
  return true;
}

function chaveCache(c: Config) {
  // Validação e revisão humana acontecem depois do modelo: não mudam a resposta dele.
  const { limiar: _l, validar: _v, revisao: _r, ...resto } = c;
  return JSON.stringify(resto);
}

async function gerar(modelo: string, c: Config, sistema: string, texto: string) {
  cliente ??= new GoogleGenAI({ apiKey: CHAVE });
  const r = await cliente.models.generateContent({
    model: modelo,
    contents: texto,
    config: {
      ...(sistema ? { systemInstruction: sistema } : {}),
      temperature: c.temperatura,
      // O bloco "Formato JSON" também liga o modo JSON do Gemini (saída estruturada).
      ...(c.formato ? { responseMimeType: 'application/json' } : {}),
    },
  });
  if (r.promptFeedback?.blockReason) return `[o Gemini bloqueou a resposta: ${r.promptFeedback.blockReason}]`;
  return (r.text ?? '').trim() || `[resposta vazia: ${r.candidates?.[0]?.finishReason ?? 'sem motivo'}]`;
}

async function classificar(c: Config, sistema: string, texto: string): Promise<string> {
  const candidatos = modeloOk ? [modeloOk] : MODELOS;
  let ultimo: unknown;
  for (const m of candidatos) {
    try {
      const resp = await gerar(m, c, sistema, texto);
      modeloOk = m;
      return resp;
    } catch (e) {
      ultimo = e;
      if (e instanceof ApiError && e.status === 404) continue; // modelo indisponível: tenta o próximo
      throw e;
    }
  }
  throw ultimo;
}

export async function POST(req: Request) {
  if (!CHAVE) {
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
  if (emCache) return Response.json({ respostas: emCache, cache: true, modelo: modeloOk });

  const sistema = montarPrompt(config);
  try {
    const respostas = await Promise.all(
      chamados.map(async (ch) => ({ id: ch.id, bruto: await classificar(config, sistema, config.mascarar ? mascarar(ch.texto) : ch.texto) })),
    );
    if (cache.size > 300) cache.clear();
    cache.set(chave, respostas);
    return Response.json({ respostas, cache: false, modelo: modeloOk });
  } catch (erro) {
    const status = erro instanceof ApiError ? erro.status : 0;
    console.error('Falha no Gemini', status, erro instanceof Error ? erro.message : erro);
    if (status === 429) return Response.json({ erro: 'O Gemini está ocupado ou o limite gratuito acabou. Tente em instantes ou use o simulador.' }, { status: 429 });
    if (status === 400 || status === 401 || status === 403) return Response.json({ erro: 'Chave do Gemini inválida ou sem permissão no servidor.' }, { status: 503 });
    if (status === 404) return Response.json({ erro: 'Modelo do Gemini indisponível. Ajuste GEMINI_MODEL na Vercel.' }, { status: 503 });
    return Response.json({ erro: `Falha no serviço de IA (${status || 'rede'}). Use o simulador.` }, { status: 502 });
  }
}
