export const desafio = {
  id: 'triagem-chamados',
  titulo: 'Triagem automática de chamados de suporte',
  trilha: 'Trilha 2 · Aplicações com APIs de IA',
  nivelBloom: 'Aplicar · Analisar',
  duracaoEstimada: '2 a 3 sessões de 40 min',
  prazo: '2026-10-31T23:59:00',
  prazoTexto: '31/10, 23h59',
  cenario:
    'A HelpDesk Nordeste, empresa de suporte terceirizado em Salvador, recebe cerca de 1.200 chamados por dia por e-mail e chat. Hoje dois atendentes leem tudo e distribuem manualmente; chamados críticos chegam a esperar 4 horas na fila.',
  enunciado:
    'Construa um serviço que receba o texto de um chamado e devolva categoria e prioridade em JSON válido, usando um modelo de linguagem. A saída será consumida por outro sistema, então qualquer valor fora do combinado quebra a integração.',
  restricoes: [
    'Categorias permitidas: acesso, financeiro, técnico, comercial, outros.',
    'Prioridades permitidas: baixa, média, alta, crítica.',
    'Dados pessoais (CPF, telefone) não podem ser enviados ao modelo.',
    'Orçamento: até 6.000 tokens por execução do conjunto de teste.',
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
    'O modelo apenas sugere a classificação; a regra de negócio valida os valores. Uso temperatura 0 e dois exemplos (few-shot). A IA não decide sozinha chamados críticos: um atendente confirma.',
};

export const codigoInicial = `import json
import re
from agentlab import modelo, chamados_teste

CATEGORIAS = ["acesso", "financeiro", "técnico", "comercial", "outros"]
PRIORIDADES = ["baixa", "média", "alta", "crítica"]

PROMPT_SISTEMA = """Você é um assistente de triagem de suporte.
Classifique o chamado e responda SOMENTE com JSON:
{"categoria": "...", "prioridade": "...", "confianca": 0.0}
"""

def mascarar_dados(texto: str) -> str:
    # Remove CPF e telefone antes de enviar ao modelo
    texto = re.sub(r"\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}", "[CPF]", texto)
    return re.sub(r"\\(?\\d{2}\\)?\\s?\\d{4,5}-\\d{4}", "[TELEFONE]", texto)

def classificar_chamado(texto: str) -> dict:
    resposta = modelo.gerar(
        sistema=PROMPT_SISTEMA,
        mensagem=mascarar_dados(texto),
        temperatura=0,
    )
    dados = json.loads(resposta.texto)
    return dados

if __name__ == "__main__":
    for chamado in chamados_teste(limite=3):
        print(chamado.id, classificar_chamado(chamado.texto))
`;

export interface LinhaConsole {
  tipo: 'info' | 'ok' | 'warn' | 'erro' | 'saida';
  texto: string;
}

export const saidaExecucao: LinhaConsole[] = [
  { tipo: 'info', texto: '$ python triagem.py' },
  { tipo: 'info', texto: 'sandbox isolado · python 3.12 · sem acesso à rede externa' },
  { tipo: 'saida', texto: '#4821 {"categoria": "acesso", "prioridade": "alta", "confianca": 0.91}' },
  { tipo: 'saida', texto: '#4822 {"categoria": "financeiro", "prioridade": "média", "confianca": 0.88}' },
  { tipo: 'warn', texto: '#4823 {"categoria": "técnico", "prioridade": "urgentíssima", "confianca": 0.97}' },
  { tipo: 'warn', texto: 'aviso: "urgentíssima" não está em PRIORIDADES, mas nenhum erro foi lançado' },
  { tipo: 'ok', texto: 'processo finalizado em 2,4 s · 3 chamados · 1.284 tokens' },
];

export const jsonExecucao = `[
  { "id": "#4821", "categoria": "acesso",     "prioridade": "alta",         "confianca": 0.91 },
  { "id": "#4822", "categoria": "financeiro", "prioridade": "média",        "confianca": 0.88 },
  { "id": "#4823", "categoria": "técnico",    "prioridade": "urgentíssima", "confianca": 0.97 }
]`;

export const TOKENS_POR_EXECUCAO = 1284;
export const TOKENS_POR_DICA = 180;

export interface Dica {
  nivel: 1 | 2 | 3;
  rotulo: string;
  texto: string;
}

export const dicas: Dica[] = [
  {
    nivel: 1,
    rotulo: 'Pergunta',
    texto:
      'Na última execução, o chamado #4823 voltou com prioridade “urgentíssima”. O que no seu código garante que um valor assim seja barrado antes de chegar ao sistema de chamados?',
  },
  {
    nivel: 2,
    rotulo: 'Pista',
    texto:
      'Você mesmo listou os valores permitidos na especificação, em “Entradas e saídas”. Compare a resposta do modelo com essa lista: hoje essa comparação não acontece em nenhum ponto do fluxo.',
  },
  {
    nivel: 3,
    rotulo: 'Indicação concreta',
    texto:
      'Observe a função classificar_chamado, logo depois de json.loads (linha 24). É ali que cabe conferir categoria e prioridade contra as listas CATEGORIAS e PRIORIDADES e decidir o que fazer quando falhar: nova tentativa, valor padrão ou fila de revisão humana.',
  },
];

export const respostaRecusa =
  'Não vou escrever a solução por você: a decisão de como validar é parte do que você está aprendendo, e é ela que vai para o seu diário. Mas posso ajudar a chegar lá. Se o modelo errar a prioridade de um chamado crítico, qual seria o impacto para o cliente? Que verificação evitaria isso?';

export const respostaGenerica =
  'Boa pergunta. Antes de responder, me diga: o que você espera que aconteça nesse caso, e o que a sua especificação diz sobre ele? Comparar as duas coisas costuma mostrar o caminho.';

export function pedeResposta(texto: string): boolean {
  const t = texto.toLowerCase();
  return /(resposta|c[oó]digo pronto|solu[cç][aã]o|resolve|resolva|faz pra mim|fa[cç]a pra mim|escreve o c[oó]digo|escreva o c[oó]digo|me d[aá] o c[oó]digo|gabarito|cola)/.test(t);
}

export type StatusCriterio = 'passou' | 'falhou' | 'parcial';

export interface ResultadoCriterio {
  id: string;
  descricao: string;
  status: StatusCriterio;
  detalhe: string;
  peso: number;
}

export const resultadoTestes: ResultadoCriterio[] = [
  { id: 't1', descricao: 'Retorna JSON válido para os 20 chamados do conjunto de teste', status: 'passou', detalhe: '20/20 respostas analisadas sem erro de sintaxe.', peso: 2 },
  { id: 't2', descricao: 'Categoria pertence ao conjunto permitido', status: 'passou', detalhe: 'Nenhum valor fora de CATEGORIAS.', peso: 1 },
  { id: 't3', descricao: 'Prioridade fora da lista é rejeitada ou corrigida', status: 'falhou', detalhe: 'Chamado #4837 retornou "urgentíssima" e seguiu adiante sem tratamento.', peso: 2 },
  { id: 't4', descricao: 'Acurácia de categoria ≥ 85%', status: 'falhou', detalhe: 'Obtido 80% (16/20). Erros concentrados entre “técnico” e “acesso”.', peso: 2 },
  { id: 't5', descricao: 'Chamado vazio ou ilegível gera erro tratado', status: 'passou', detalhe: 'Retornou {"erro": "chamado_vazio"} com status 422.', peso: 1 },
  { id: 't6', descricao: 'Tempo médio por chamado abaixo de 2 s', status: 'passou', detalhe: 'Média de 0,8 s por chamado.', peso: 1 },
];

export const resultadoUsoCritico: ResultadoCriterio[] = [
  { id: 'c1', descricao: 'A especificação explica como a IA é usada e seus limites', status: 'passou', detalhe: 'Deixa claro que o modelo sugere e a regra de negócio valida.', peso: 2 },
  { id: 'c2', descricao: 'Dados pessoais não são enviados ao modelo', status: 'passou', detalhe: 'CPF e telefone mascarados por mascarar_dados() antes da chamada.', peso: 2 },
  { id: 'c3', descricao: 'Existe caminho de revisão humana para baixa confiança', status: 'parcial', detalhe: 'Previsto na especificação, mas o código ainda não usa o campo confianca.', peso: 2 },
  { id: 'c4', descricao: 'Consumo de tokens dentro do orçamento do desafio', status: 'passou', detalhe: '4.812 de 6.000 tokens no conjunto de teste.', peso: 1 },
];

export const feedbackGeral = {
  nota: 7.4,
  resumo:
    'Sua especificação está entre as mais claras da turma e a proteção de dados pessoais foi bem resolvida. O ponto fraco é confiar na saída do modelo sem validá-la: o mesmo problema derrubou o teste de prioridade e deixou a revisão humana só no papel.',
  proximosPassos: [
    'Valide categoria e prioridade contra as listas antes de devolver o resultado.',
    'Use o campo confianca para encaminhar casos duvidosos à fila humana.',
    'Teste dois exemplos a mais no prompt para separar “técnico” de “acesso”.',
  ],
};

export type Decisao = 'aceitou' | 'adaptou' | 'descartou';

export interface SugestaoIA {
  id: string;
  origem: 'Tutor' | 'Modelo' | 'Avaliação';
  quando: string;
  texto: string;
}

export const sugestoesDiario: SugestaoIA[] = [
  { id: 's1', origem: 'Modelo', quando: 'Execução · 21:32', texto: 'Retornou prioridade “urgentíssima”, valor fora da lista definida na especificação.' },
  { id: 's2', origem: 'Tutor', quando: 'Dica nível 2 · 21:36', texto: 'Comparar a resposta do modelo com a lista de valores permitidos antes de usar o resultado.' },
  { id: 's3', origem: 'Tutor', quando: 'Dica nível 3 · 21:41', texto: 'Validar logo após json.loads e decidir entre nova tentativa, valor padrão ou revisão humana.' },
  { id: 's4', origem: 'Avaliação', quando: 'Feedback · 21:58', texto: 'Adicionar dois exemplos ao prompt para separar “técnico” de “acesso”.' },
];
