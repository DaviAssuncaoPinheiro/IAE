export const desafio = {
  id: 'triagem-chamados',
  titulo: 'Triagem automática de chamados de suporte',
  trilha: 'Trilha 2 · Aplicações com APIs de IA',
  nivelBloom: 'Aplicar · Analisar',
  duracaoEstimada: '1 sessão de 30 min',
  prazo: '2026-10-31T23:59:00',
  prazoTexto: '31/10, 23h59',
  cenario:
    'A HelpDesk Nordeste, empresa de suporte terceirizado em Salvador, recebe cerca de 1.200 chamados por dia por e-mail e chat. Hoje dois atendentes leem tudo e distribuem manualmente; chamados críticos chegam a esperar 4 horas na fila.',
  enunciado:
    'Monte, sem escrever código, um assistente de IA que leia cada chamado e devolva categoria e prioridade em JSON. A resposta vai direto para o sistema de filas: qualquer valor fora do combinado quebra a integração.',
  restricoes: [
    'Categorias permitidas: acesso, financeiro, técnico, comercial, outros.',
    'Prioridades permitidas: baixa, média, alta, crítica.',
    'Dados pessoais (CPF, telefone) não podem ser enviados ao modelo.',
    'Casos ilegíveis ou duvidosos precisam de revisão humana, sem lotar a equipe.',
  ],
  exemplos: [
    { id: '#4821', texto: 'Não consigo acessar o portal desde ontem, aparece “senha expirada” mesmo depois de redefinir.', categoria: 'acesso', prioridade: 'alta' },
    { id: '#4822', texto: 'Fui cobrado duas vezes na fatura de outubro. CPF 123.456.789-00.', categoria: 'financeiro', prioridade: 'média' },
    { id: '#4823', texto: 'O sistema de vendas caiu para todas as lojas, ninguém consegue emitir nota.', categoria: 'técnico', prioridade: 'crítica' },
  ],
};

export interface Especificacao {
  objetivo: string;
  entradas: string;
  saidas: string;
  criterios: string[];
  usoIA: string;
}

export const especificacaoVazia: Especificacao = {
  objetivo: '',
  entradas: '',
  saidas: '',
  criterios: [''],
  usoIA: '',
};

export const especificacaoExemplo: Especificacao = {
  objetivo:
    'Reduzir o tempo até o primeiro atendimento de chamados críticos, classificando automaticamente cada chamado em categoria e prioridade assim que ele chega.',
  entradas: 'Texto livre do chamado (assunto + corpo), até 2.000 caracteres, com dados pessoais mascarados antes do envio ao modelo.',
  saidas:
    'JSON { "categoria": enum[acesso, financeiro, técnico, comercial, outros], "prioridade": enum[baixa, média, alta, crítica], "confianca": 0–1 }.',
  criterios: [
    '100% das respostas são JSON válido conforme o schema.',
    'Acurácia de categoria ≥ 85% no conjunto de 20 chamados rotulados.',
    'Chamados com confiança < 0,6 vão para revisão humana.',
  ],
  usoIA:
    'O modelo apenas sugere a classificação; o sistema valida os valores antes de usar. Temperatura baixa e dois exemplos no prompt. Dados pessoais são mascarados antes do envio e casos de baixa confiança vão para um atendente.',
};

export const TOKENS_POR_EXECUCAO = 1284;
export const TOKENS_POR_DICA = 180;

export const respostaRecusa =
  'Não vou montar a solução por você: escolher os blocos faz parte do aprendizado e vai para o seu diário. Pense comigo: se o modelo errar a prioridade de um chamado crítico, qual o impacto para o cliente? Que bloco evitaria isso?';

export const respostaGenerica =
  'Boa pergunta. Antes de responder, me diga: o que você espera que aconteça nesse caso, e o que a sua especificação diz sobre ele? Comparar as duas coisas costuma mostrar o caminho.';

export function pedeResposta(texto: string): boolean {
  const t = texto.toLowerCase();
  return /(resposta|c[oó]digo pronto|configura[cç][aã]o pronta|quais blocos|solu[cç][aã]o|resolve|resolva|faz pra mim|fa[cç]a pra mim|escreve o c[oó]digo|escreva o c[oó]digo|me d[aá] o c[oó]digo|gabarito|cola)/.test(t);
}

export type Decisao = 'aceitou' | 'adaptou' | 'descartou';
