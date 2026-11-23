// Montagem do assistente sem código: o aluno liga/desliga blocos e o prompt é gerado aqui.
// Usado pelo navegador (pré-visualização e simulador) e pela função /api/testar (IA real).
import { CATEGORIAS, PRIORIDADES } from '../conteudo/missao';

export interface Config {
  papel: boolean;
  tarefa: boolean;
  formato: boolean;
  lista: boolean;
  exemplos: boolean;
  mascarar: boolean;
  validar: boolean;
  revisao: boolean;
  temperatura: number; // 0 a 1
  limiar: number; // 0,5 a 0,95
}

export const configInicial: Config = {
  papel: false,
  tarefa: true,
  formato: true,
  lista: false,
  exemplos: false,
  mascarar: false,
  validar: false,
  revisao: false,
  temperatura: 0.7,
  limiar: 0.7,
};

export type ChaveBloco = 'papel' | 'tarefa' | 'formato' | 'lista' | 'exemplos' | 'mascarar' | 'validar' | 'revisao';

export interface Bloco {
  chave: ChaveBloco;
  titulo: string;
  onde: 'prompt' | 'sistema';
  resumo: string;
  aula: number;
}

export const blocos: Bloco[] = [
  { chave: 'papel', titulo: 'Papel', onde: 'prompt', resumo: 'Diz quem o modelo é e para quem trabalha.', aula: 2 },
  { chave: 'tarefa', titulo: 'Tarefa', onde: 'prompt', resumo: 'Diz exatamente o que fazer com cada chamado.', aula: 2 },
  { chave: 'formato', titulo: 'Formato JSON', onde: 'prompt', resumo: 'Pede a resposta só em JSON, com confiança.', aula: 3 },
  { chave: 'lista', titulo: 'Valores permitidos', onde: 'prompt', resumo: 'Lista as categorias e prioridades aceitas.', aula: 2 },
  { chave: 'exemplos', titulo: 'Exemplos', onde: 'prompt', resumo: 'Mostra 2 chamados já classificados (few-shot).', aula: 2 },
  { chave: 'mascarar', titulo: 'Mascarar dados pessoais', onde: 'sistema', resumo: 'Troca CPF e telefone por [CPF] e [TELEFONE] antes de enviar.', aula: 4 },
  { chave: 'validar', titulo: 'Validar a resposta', onde: 'sistema', resumo: 'Confere o JSON e os valores antes de usar.', aula: 3 },
  { chave: 'revisao', titulo: 'Revisão humana', onde: 'sistema', resumo: 'Baixa confiança vai para uma pessoa decidir.', aula: 4 },
];

export const textoBloco: Record<'papel' | 'tarefa' | 'formato' | 'lista' | 'exemplos', string> = {
  papel: 'Você é o assistente de triagem da HelpDesk Nordeste. Você não conversa com clientes: apenas classifica chamados para a equipe interna.',
  tarefa: 'Leia o chamado enviado e classifique-o em uma categoria e uma prioridade.',
  formato:
    'Responda SOMENTE com um objeto JSON, sem nenhum texto antes ou depois, neste formato:\n{"categoria": "...", "prioridade": "...", "confianca": 0.0}\nEm "confianca", informe de 0 a 1 o quanto você tem certeza.',
  lista: `Use apenas estes valores, escritos exatamente assim:\ncategoria: ${CATEGORIAS.join(', ')}\nprioridade: ${PRIORIDADES.join(', ')}\nSe o chamado for ilegível, use "outros" e confiança baixa.`,
  exemplos:
    'Exemplos:\nChamado: "Esqueci minha senha e o link de recuperação não chega."\n{"categoria": "acesso", "prioridade": "média", "confianca": 0.9}\nChamado: "Depois da atualização, o sistema trava ao abrir o relatório."\n{"categoria": "técnico", "prioridade": "alta", "confianca": 0.85}\nPerceba: falha do aplicativo é "técnico", mesmo quando acontece ao entrar na conta. Cobrança é "financeiro", mesmo quando o cliente ameaça cancelar.',
};

export function montarPrompt(c: Config): string {
  const partes: string[] = [];
  if (c.papel) partes.push(textoBloco.papel);
  if (c.tarefa) partes.push(textoBloco.tarefa);
  if (c.formato) partes.push(textoBloco.formato);
  if (c.lista) partes.push(textoBloco.lista);
  if (c.exemplos) partes.push(textoBloco.exemplos);
  return partes.join('\n\n');
}

const RE_CPF = /\d{3}\.\d{3}\.\d{3}-\d{2}/g;
const RE_TELEFONE = /\(?\d{2}\)?\s?\d{4,5}-\d{4}/g;
const RE_EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;

export function mascarar(texto: string): string {
  return texto.replace(RE_CPF, '[CPF]').replace(RE_EMAIL, '[EMAIL]').replace(RE_TELEFONE, '[TELEFONE]');
}

export function temDadoPessoal(texto: string): boolean {
  return [RE_CPF, RE_TELEFONE, RE_EMAIL].some((re) => {
    re.lastIndex = 0;
    return re.test(texto);
  });
}

/** Normaliza a configuração recebida (inclusive de fora, na API). */
export function sanitizarConfig(bruto: unknown): Config {
  const o = (typeof bruto === 'object' && bruto !== null ? bruto : {}) as Record<string, unknown>;
  const bool = (k: keyof Config) => (typeof o[k] === 'boolean' ? (o[k] as boolean) : (configInicial[k] as boolean));
  const num = (k: keyof Config, min: number, max: number) => {
    const v = typeof o[k] === 'number' && Number.isFinite(o[k]) ? (o[k] as number) : (configInicial[k] as number);
    return Math.min(max, Math.max(min, v));
  };
  return {
    papel: bool('papel'),
    tarefa: bool('tarefa'),
    formato: bool('formato'),
    lista: bool('lista'),
    exemplos: bool('exemplos'),
    mascarar: bool('mascarar'),
    validar: bool('validar'),
    revisao: bool('revisao'),
    temperatura: num('temperatura', 0, 1),
    limiar: num('limiar', 0.5, 0.95),
  };
}
