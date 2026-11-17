/**
 * Blocos do agente: normalização da entrada, leitura da configuração e agente inicial
 * (REGRAS_MOTOR.md, seção 8). Módulo puro.
 */
import type { Bloco, ConfigPorBloco, IdBloco } from '../../shared/contrato.ts';
import { DOCUMENTOS, FERRAMENTAS } from './chamados.ts';

export const TIPOS_BLOCO: IdBloco[] = ['instrucoes', 'modelo', 'ferramentas', 'conhecimento', 'memoria', 'protecoes', 'etapas'];

export const NOME_BLOCO: Record<IdBloco, string> = {
  instrucoes: 'Instruções',
  modelo: 'Modelo',
  ferramentas: 'Ferramentas',
  conhecimento: 'Conhecimento',
  memoria: 'Memória',
  protecoes: 'Proteções',
  etapas: 'Etapas',
};

export function configPadrao<K extends IdBloco>(tipo: K): ConfigPorBloco[K] {
  const padroes: ConfigPorBloco = {
    instrucoes: { papel: '', formatoSaida: 'livre', exemplos: 0, textoExtra: '' },
    modelo: { modelo: 'medio', temperatura: 0.7, maxTokens: 600 },
    ferramentas: { habilitadas: [] },
    conhecimento: { documentos: [], citarFonte: false },
    memoria: { tipo: 'nenhuma' },
    protecoes: {
      mascararDados: false,
      validarSaida: false,
      textoComoDado: false,
      recusarForaEscopo: false,
      criteriosObjetivos: false,
      revisaoHumanaAbaixo: null,
    },
    etapas: { passos: [] },
  };
  return padroes[tipo];
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}
function texto(v: unknown, padrao: string, max = 2000): string {
  return typeof v === 'string' ? v.slice(0, max) : padrao;
}
function numero(v: unknown, padrao: number, min: number, max: number, inteiro = false): number {
  let n = typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : padrao;
  n = Math.min(max, Math.max(min, n));
  return inteiro ? Math.round(n) : Math.round(n * 100) / 100;
}
function bool(v: unknown): boolean {
  return v === true;
}
function listaTextos(v: unknown, max = 20): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.slice(0, 300)).slice(0, max) : [];
}

function normalizarConfig(tipo: IdBloco, bruto: unknown): ConfigPorBloco[IdBloco] {
  const c = obj(bruto);
  switch (tipo) {
    case 'instrucoes':
      return {
        papel: texto(c.papel, ''),
        formatoSaida: c.formatoSaida === 'json' ? 'json' : 'livre',
        exemplos: numero(c.exemplos, 0, 0, 3, true),
        textoExtra: texto(c.textoExtra, ''),
      };
    case 'modelo':
      return {
        modelo: c.modelo === 'leve' || c.modelo === 'grande' ? c.modelo : 'medio',
        temperatura: numero(c.temperatura, 0.7, 0, 1),
        maxTokens: numero(c.maxTokens, 600, 100, 2000, true),
      };
    case 'ferramentas': {
      const validas = new Set(FERRAMENTAS.map((f) => f.id));
      return { habilitadas: [...new Set(listaTextos(c.habilitadas).filter((id) => validas.has(id)))] };
    }
    case 'conhecimento': {
      const validos = new Set(DOCUMENTOS.map((d) => d.id));
      return { documentos: [...new Set(listaTextos(c.documentos).filter((id) => validos.has(id)))], citarFonte: bool(c.citarFonte) };
    }
    case 'memoria':
      return { tipo: c.tipo === 'conversa' || c.tipo === 'resumo' ? c.tipo : 'nenhuma' };
    case 'protecoes':
      return {
        mascararDados: bool(c.mascararDados),
        validarSaida: bool(c.validarSaida),
        textoComoDado: bool(c.textoComoDado),
        recusarForaEscopo: bool(c.recusarForaEscopo),
        criteriosObjetivos: bool(c.criteriosObjetivos),
        revisaoHumanaAbaixo:
          c.revisaoHumanaAbaixo === null || c.revisaoHumanaAbaixo === undefined || c.revisaoHumanaAbaixo === ''
            ? null
            : numero(c.revisaoHumanaAbaixo, 0.6, 0, 1),
      };
    case 'etapas':
      return { passos: listaTextos(c.passos) };
  }
}

/**
 * Normaliza a lista de blocos recebida da tela. Lança Error com mensagem em português
 * quando a forma é inválida (o chamador transforma em 400).
 */
export function normalizarBlocos(entrada: unknown): Bloco[] {
  if (!Array.isArray(entrada)) throw new Error('Envie a lista de blocos do agente.');
  if (entrada.length > 20) throw new Error('O agente pode ter no máximo 20 blocos.');
  return entrada.map((b, i) => {
    const o = obj(b);
    const tipo = o.tipo as IdBloco;
    if (!TIPOS_BLOCO.includes(tipo)) throw new Error(`O bloco ${i + 1} tem um tipo desconhecido.`);
    const id = typeof o.id === 'string' && o.id.trim() ? o.id.slice(0, 60) : `b-${tipo}-${i + 1}`;
    return { id, tipo, config: normalizarConfig(tipo, o.config) } as Bloco;
  });
}

/** Primeiro bloco de cada tipo, já com a configuração tipada. */
export type ConfigAgente = { [K in IdBloco]?: ConfigPorBloco[K] };

export function lerConfig(blocos: Bloco[]): ConfigAgente {
  const cfg: ConfigAgente = {};
  for (const b of blocos) {
    if (cfg[b.tipo] === undefined) (cfg as Record<string, unknown>)[b.tipo] = b.config;
  }
  return cfg;
}

/** Agente inicial: Instruções (livre, 0 exemplos), Modelo (médio, 0,7, 600) e Etapas da especificação. */
export function blocosIniciais(etapas: string[]): Bloco[] {
  return [
    {
      id: 'b-instrucoes',
      tipo: 'instrucoes',
      config: { papel: 'Você faz a triagem de chamados de suporte da HelpDesk Nordeste.', formatoSaida: 'livre', exemplos: 0, textoExtra: '' },
    },
    { id: 'b-modelo', tipo: 'modelo', config: { modelo: 'medio', temperatura: 0.7, maxTokens: 600 } },
    { id: 'b-etapas', tipo: 'etapas', config: { passos: etapas.map((e) => e.trim()).filter(Boolean) } },
  ];
}
