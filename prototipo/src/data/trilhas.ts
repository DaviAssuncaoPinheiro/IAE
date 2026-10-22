export interface Trilha {
  id: number;
  titulo: string;
  descricao: string;
  modulos: number;
  concluidos: number;
  transversal?: boolean;
}

export const trilhas: Trilha[] = [
  { id: 1, titulo: 'Fundamentos de modelos de linguagem', descricao: 'Tokens, contexto, temperatura e por que o modelo “inventa”.', modulos: 5, concluidos: 5 },
  { id: 2, titulo: 'Aplicações com APIs de IA', descricao: 'Chamadas a APIs, saída estruturada, custos e tratamento de erros.', modulos: 6, concluidos: 3 },
  { id: 3, titulo: 'Recuperação de informação (RAG)', descricao: 'Embeddings, busca semântica e respostas com fontes.', modulos: 6, concluidos: 0 },
  { id: 4, titulo: 'Agentes e ferramentas', descricao: 'Chamada de ferramentas, planejamento e limites de autonomia.', modulos: 5, concluidos: 0 },
  { id: 5, titulo: 'Avaliação e testes de respostas de IA', descricao: 'Conjuntos de teste, métricas e regressão de prompts.', modulos: 5, concluidos: 0 },
  { id: 0, titulo: 'Ética, segurança e uso crítico da IA', descricao: 'Privacidade, vieses, autoria e quando não usar IA.', modulos: 4, concluidos: 2, transversal: true },
];

export interface SecaoModulo {
  id: string;
  titulo: string;
}

export const moduloAtual = {
  id: 'saida-estruturada',
  trilhaId: 2,
  ordem: 4,
  totalTrilha: 6,
  titulo: 'Saída estruturada: fazendo o modelo responder em JSON',
  duracaoMin: 18,
  secoes: [
    { id: 'por-que', titulo: 'Por que texto livre não basta' },
    { id: 'contrato', titulo: 'O contrato: JSON Schema' },
    { id: 'prompt', titulo: 'Prompt de sistema e exemplos' },
    { id: 'validar', titulo: 'Validar antes de confiar' },
    { id: 'checagem', titulo: 'Checagem rápida' },
  ] as SecaoModulo[],
};

export const glossario: Record<string, string> = {
  Token: 'Pedaço de texto que o modelo processa (em média, ¾ de uma palavra em português). Custos e limites de contexto são medidos em tokens.',
  'Prompt de sistema': 'Instrução fixa enviada antes da mensagem do usuário. Define papel, regras e formato da resposta.',
  'JSON Schema': 'Especificação formal da estrutura de um JSON: campos obrigatórios, tipos e valores permitidos (enum).',
  Temperatura: 'Parâmetro que controla a aleatoriedade da resposta. Valores próximos de 0 deixam a saída mais previsível.',
  Alucinação: 'Quando o modelo produz uma informação plausível, porém falsa ou fora do que foi pedido.',
  'Few-shot': 'Técnica de incluir poucos exemplos de entrada e saída no prompt para mostrar o padrão esperado.',
};
