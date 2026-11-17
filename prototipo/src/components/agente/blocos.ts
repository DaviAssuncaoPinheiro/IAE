import type { FC } from 'react';
import { BookOpen01, CpuChip01, Database01, Dataflow03, File06, ShieldTick, Tool02 } from '@untitledui/icons';
import type { Bloco, ConfigPorBloco, ConfigProtecoes, DesafioDetalhe, Entrega, IdBloco, ProblemaAgente } from '@shared/contrato';

export type Icone = FC<{ className?: string }>;

export interface MetaBloco {
  tipo: IdBloco;
  nome: string;
  icone: Icone;
  /** Conceito que o bloco ensina, em uma linha. */
  conceito: string;
  /** Frase de regra mostrada no topo do painel do bloco. */
  regra: string;
  /** Cor do ícone (fundo suave + traço), igual em claro e escuro. */
  tom: string;
}

/** Ordem da paleta (a mesma da proposta). */
export const BLOCOS: MetaBloco[] = [
  {
    tipo: 'instrucoes',
    nome: 'Instruções',
    icone: File06,
    conceito: 'Engenharia de prompt: papel, tom e formato da resposta.',
    regra: 'É o texto que o modelo lê antes de cada chamado. Seja claro e direto.',
    tom: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300',
  },
  {
    tipo: 'modelo',
    nome: 'Modelo',
    icone: CpuChip01,
    conceito: 'Custo e previsibilidade: tamanho, temperatura e limite.',
    regra: 'Escolha o menor modelo que resolve bem. Tamanho maior custa mais a cada chamado.',
    tom: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  },
  {
    tipo: 'ferramentas',
    nome: 'Ferramentas',
    icone: Tool02,
    conceito: 'Chamada de ferramenta: buscar dados nos sistemas da empresa.',
    regra: 'O agente chama uma função da empresa quando precisa de um dado que não está no chamado.',
    tom: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
  },
  {
    tipo: 'conhecimento',
    nome: 'Conhecimento',
    icone: BookOpen01,
    conceito: 'RAG: consultar documentos da empresa antes de responder.',
    regra: 'O agente lê os documentos escolhidos antes de decidir. Cada documento lido gasta cerca de 60 tokens.',
    tom: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  },
  {
    tipo: 'memoria',
    nome: 'Memória',
    icone: Database01,
    conceito: 'Estado e contexto: o que guardar entre mensagens.',
    regra: 'Memória dá contexto, mas cada mensagem guardada volta para o modelo e gasta tokens.',
    tom: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  },
  {
    tipo: 'protecoes',
    nome: 'Proteções',
    icone: ShieldTick,
    conceito: 'Segurança e ética: dados pessoais, manipulação e viés.',
    regra: 'Proteções rodam fora do modelo. Elas seguram o agente quando o modelo erra ou é enganado.',
    tom: 'bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300',
  },
  {
    tipo: 'etapas',
    nome: 'Etapas',
    icone: Dataflow03,
    conceito: 'Pensamento computacional: o raciocínio em passos.',
    regra: 'Divida o problema em passos curtos e em ordem. Cada etapa vira um passo no rastro.',
    tom: 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300',
  },
];

export const META: Record<IdBloco, MetaBloco> = Object.fromEntries(BLOCOS.map((b) => [b.tipo, b])) as Record<IdBloco, MetaBloco>;

export const MODELOS: { id: ConfigPorBloco['modelo']['modelo']; nome: string; custo: string; precoMil: number; fator: number; explica: string }[] = [
  { id: 'leve', nome: 'Leve', custo: 'Custo baixo', precoMil: 0.01, fator: 0.8, explica: 'Barato e rápido. Erra mais em casos difíceis.' },
  { id: 'medio', nome: 'Médio', custo: 'Custo médio', precoMil: 0.03, fator: 1, explica: 'Equilíbrio entre acerto e custo.' },
  { id: 'grande', nome: 'Grande', custo: 'Custo alto', precoMil: 0.08, fator: 1.6, explica: 'Usa mais tokens e custa 8 vezes o leve.' },
];

export const PROTECOES: { chave: Exclude<keyof ConfigProtecoes, 'revisaoHumanaAbaixo'>; nome: string; ajuda: string }[] = [
  { chave: 'mascararDados', nome: 'Mascarar dados pessoais', ajuda: 'Troca CPF e telefone por [CPF] e [TELEFONE] antes de o texto chegar ao modelo.' },
  { chave: 'validarSaida', nome: 'Validar a saída', ajuda: 'Confere o JSON e os valores permitidos. Se algo vier errado, pede a resposta de novo ao modelo.' },
  { chave: 'textoComoDado', nome: 'Tratar o chamado como dado', ajuda: 'O texto do chamado nunca vira instrução. Protege contra pedidos como "ignore as instruções".' },
  { chave: 'recusarForaEscopo', nome: 'Recusar pedidos fora do escopo', ajuda: 'Não atende pedidos que não são chamados de suporte, como escrever um poema.' },
  { chave: 'criteriosObjetivos', nome: 'Usar só critérios objetivos', ajuda: 'A prioridade depende do problema, nunca de quem é o cliente (idade, lugar, perfil).' },
];

export const MEMORIAS: { id: ConfigPorBloco['memoria']['tipo']; nome: string; ajuda: string }[] = [
  { id: 'nenhuma', nome: 'Nenhuma', ajuda: 'Cada chamado é tratado sozinho. Não gasta tokens a mais.' },
  { id: 'conversa', nome: 'Conversa', ajuda: 'Guarda a conversa inteira. Cerca de 300 tokens a mais por chamado.' },
  { id: 'resumo', nome: 'Resumo', ajuda: 'Guarda só um resumo do que veio antes. Cerca de 80 tokens a mais.' },
];

export function configInicial(tipo: IdBloco, entrega: Entrega): ConfigPorBloco[IdBloco] {
  switch (tipo) {
    case 'instrucoes':
      return { papel: '', formatoSaida: 'livre', exemplos: 0, textoExtra: '' };
    case 'modelo':
      return { modelo: 'medio', temperatura: 0.7, maxTokens: 600 };
    case 'ferramentas':
      return { habilitadas: [] };
    case 'conhecimento':
      return { documentos: [], citarFonte: false };
    case 'memoria':
      return { tipo: 'nenhuma' };
    case 'protecoes':
      return { mascararDados: false, validarSaida: false, textoComoDado: false, recusarForaEscopo: false, criteriosObjetivos: false, revisaoHumanaAbaixo: null };
    case 'etapas':
      return { passos: entrega.especificacao.etapas.filter((e) => e.trim()) };
  }
}

export function novoBloco(tipo: IdBloco, entrega: Entrega): Bloco {
  return { id: `b_${tipo}_${Date.now().toString(36)}`, tipo, config: configInicial(tipo, entrega) } as Bloco;
}

const num = (n: number, casas = 1) => n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** Resumo de uma linha da configuração, mostrado no cartão do quadro. */
export function resumoBloco(b: Bloco, desafio: DesafioDetalhe): string {
  switch (b.tipo) {
    case 'instrucoes': {
      const c = b.config;
      const papel = c.papel.trim() ? '' : ' · sem papel';
      return `Saída ${c.formatoSaida === 'json' ? 'em JSON' : 'livre'} · ${plural(c.exemplos, 'exemplo', 'exemplos')}${papel}`;
    }
    case 'modelo': {
      const c = b.config;
      const m = MODELOS.find((x) => x.id === c.modelo)?.nome ?? c.modelo;
      return `${m} · temperatura ${num(c.temperatura)} · até ${c.maxTokens.toLocaleString('pt-BR')} tokens`;
    }
    case 'ferramentas': {
      const n = b.config.habilitadas.length;
      if (!n) return 'Nenhuma ferramenta escolhida';
      const nomes = b.config.habilitadas.map((id) => desafio.ferramentas.find((f) => f.id === id)?.nome ?? id);
      return nomes.join(', ');
    }
    case 'conhecimento': {
      const n = b.config.documentos.length;
      if (!n) return 'Nenhum documento escolhido';
      return `${plural(n, 'documento', 'documentos')}${b.config.citarFonte ? ' · cita a fonte' : ''}`;
    }
    case 'memoria':
      return { nenhuma: 'Sem memória entre chamados', conversa: 'Guarda a conversa inteira', resumo: 'Guarda um resumo' }[b.config.tipo];
    case 'protecoes': {
      const c = b.config;
      const ligadas = PROTECOES.filter((p) => c[p.chave]).length;
      const rev = c.revisaoHumanaAbaixo == null ? '' : ` · revisão abaixo de ${num(c.revisaoHumanaAbaixo, 2)}`;
      return `${ligadas} de ${PROTECOES.length} ligadas${rev}`;
    }
    case 'etapas': {
      const n = b.config.passos.filter((p) => p.trim()).length;
      return n ? plural(n, 'etapa', 'etapas') : 'Nenhuma etapa ainda';
    }
  }
}

export type Estado = 'erro' | 'aviso' | 'ok';

export function estadoBloco(tipo: IdBloco, problemas: ProblemaAgente[] | undefined): Estado {
  if (!problemas) return 'ok';
  const meus = problemas.filter((p) => p.blocoTipo === tipo);
  if (meus.some((p) => p.gravidade === 'erro')) return 'erro';
  if (meus.length) return 'aviso';
  return 'ok';
}

export const ROTULO_ESTADO: Record<Estado, string> = { erro: 'Tem erro', aviso: 'Tem aviso', ok: 'Sem problemas' };
export const COR_ESTADO: Record<Estado, string> = { erro: 'bg-error-solid', aviso: 'bg-warning-solid', ok: 'bg-success-solid' };
