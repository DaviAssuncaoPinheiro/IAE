/**
 * Conteúdo fixo usado na semente: trilhas, módulos, glossário, desafios e competências.
 * Portado de src/data/trilhas.ts, src/data/turmas.ts e src/data/desafio.ts.
 */
import { CATEGORIAS, CHAMADOS, DOCUMENTOS, ORCAMENTO_BANCA, PRIORIDADES } from './motor/chamados.ts';
import { formatarNumero } from './motor/custo.ts';

export interface TrilhaSemente {
  id: string;
  titulo: string;
  descricao: string;
  ordem: number;
  transversal: boolean;
  modulos: { id: string; titulo: string; duracaoMin: number; resumo: string }[];
}

export const GLOSSARIO: Record<string, string> = {
  Token: 'Pedaço de texto que o modelo processa (em média, 3/4 de uma palavra em português). Custos e limites de contexto são medidos em tokens.',
  'Prompt de sistema': 'Instrução fixa enviada antes da mensagem do usuário. Define papel, regras e formato da resposta.',
  'JSON Schema': 'Especificação formal da estrutura de um JSON: campos obrigatórios, tipos e valores permitidos.',
  Temperatura: 'Parâmetro que controla a aleatoriedade da resposta. Valores próximos de 0 deixam a saída mais previsível.',
  Alucinação: 'Quando o modelo produz uma informação plausível, porém falsa ou fora do que foi pedido.',
  'Few-shot': 'Técnica de incluir poucos exemplos de entrada e saída no prompt para mostrar o padrão esperado.',
  Embedding: 'Lista de números que representa o sentido de um texto. Textos parecidos têm embeddings próximos.',
  RAG: 'Recuperação aumentada: o sistema busca trechos de documentos e entrega ao modelo junto com a pergunta.',
  Agente: 'Programa que usa um modelo de linguagem para decidir passos, chamar ferramentas e chegar a um resultado.',
  LGPD: 'Lei Geral de Proteção de Dados. Define como dados pessoais podem ser coletados, usados e guardados no Brasil.',
  Viés: 'Tendência sistemática de favorecer ou prejudicar um grupo de pessoas nas decisões de um sistema.',
  Rubrica: 'Lista de critérios usada para avaliar uma resposta que não tem um único valor certo.',
};

export const TRILHAS: TrilhaSemente[] = [
  {
    id: 'trilha-1',
    titulo: 'Fundamentos de modelos de linguagem',
    descricao: 'Tokens, contexto, temperatura e por que o modelo "inventa".',
    ordem: 1,
    transversal: false,
    modulos: [
      { id: 'o-que-e-llm', titulo: 'O que é um modelo de linguagem', duracaoMin: 15, resumo: 'Um modelo de linguagem prevê o próximo pedaço de texto a partir do que recebeu. Ele não consulta um banco de dados nem "sabe" fatos como uma pessoa.' },
      { id: 'tokens-contexto', titulo: 'Tokens e janela de contexto', duracaoMin: 15, resumo: 'Tudo o que entra e sai do modelo é medido em [[Token]]. A janela de contexto é o limite do que ele consegue considerar de uma vez.' },
      { id: 'temperatura', titulo: 'Temperatura e previsibilidade', duracaoMin: 12, resumo: 'A [[Temperatura]] controla o quanto a resposta varia. Para classificar, previsibilidade vale mais que criatividade.' },
      { id: 'alucinacao', titulo: 'Por que o modelo inventa', duracaoMin: 15, resumo: 'A [[Alucinação]] acontece porque o modelo gera texto plausível, não verdadeiro. Conferir a resposta é parte do trabalho.' },
      { id: 'prompt-basico', titulo: 'Primeiros prompts', duracaoMin: 18, resumo: 'Um bom pedido diz o papel, a tarefa, o formato e mostra exemplos. A técnica [[Few-shot]] usa exemplos para ensinar o padrão.' },
    ],
  },
  {
    id: 'trilha-2',
    titulo: 'Aplicações com APIs de IA',
    descricao: 'Chamadas a APIs, saída estruturada, custos e tratamento de erros.',
    ordem: 2,
    transversal: false,
    modulos: [
      { id: 'chamando-api', titulo: 'Chamando um modelo por API', duracaoMin: 15, resumo: 'Uma chamada de API envia o pedido e recebe a resposta. A chave de acesso fica no servidor, nunca no navegador.' },
      { id: 'prompt-sistema', titulo: 'Prompt de sistema e papéis', duracaoMin: 15, resumo: 'O [[Prompt de sistema]] define quem o modelo é e quais regras segue, antes da mensagem do usuário.' },
      { id: 'custos-tokens', titulo: 'Custos e limites de tokens', duracaoMin: 12, resumo: 'Cada [[Token]] custa dinheiro. Modelos maiores custam mais por token, e exemplos no pedido também somam.' },
      { id: 'saida-estruturada', titulo: 'Saída estruturada: fazendo o modelo responder em JSON', duracaoMin: 18, resumo: '' },
      { id: 'tratamento-erros', titulo: 'Tratando erros e novas tentativas', duracaoMin: 15, resumo: 'Quando a resposta não passa na conferência, o sistema pode tentar de novo, usar um valor seguro ou pedir revisão humana.' },
      { id: 'ferramentas-api', titulo: 'Chamada de ferramentas pela API', duracaoMin: 18, resumo: 'O modelo pode pedir para o sistema chamar uma função, como consultar um cadastro, e usar o resultado na resposta.' },
    ],
  },
  {
    id: 'trilha-3',
    titulo: 'Recuperação de informação (RAG)',
    descricao: 'Embeddings, busca semântica e respostas com fontes.',
    ordem: 3,
    transversal: false,
    modulos: [
      { id: 'embeddings', titulo: 'O que são embeddings', duracaoMin: 15, resumo: 'Um [[Embedding]] transforma texto em números que guardam o sentido. Assim dá para comparar textos por significado.' },
      { id: 'busca-semantica', titulo: 'Busca semântica', duracaoMin: 15, resumo: 'A busca semântica encontra trechos parecidos em sentido, mesmo quando as palavras são diferentes.' },
      { id: 'dividir-documentos', titulo: 'Como dividir documentos', duracaoMin: 12, resumo: 'Documentos grandes são divididos em partes menores para a busca devolver só o trecho útil.' },
      { id: 'montar-rag', titulo: 'Montando uma resposta com fontes', duracaoMin: 18, resumo: 'No [[RAG]], o sistema busca trechos e entrega ao modelo junto com a pergunta.' },
      { id: 'citar-fontes', titulo: 'Citar a fonte e evitar invenção', duracaoMin: 15, resumo: 'Citar a fonte permite conferir a resposta e reduz a [[Alucinação]].' },
      { id: 'avaliar-rag', titulo: 'Avaliar respostas com fontes', duracaoMin: 15, resumo: 'Uma resposta com fonte é boa quando o trecho citado realmente sustenta o que foi dito.' },
    ],
  },
  {
    id: 'trilha-4',
    titulo: 'Agentes e ferramentas',
    descricao: 'Chamada de ferramentas, planejamento e limites de autonomia.',
    ordem: 4,
    transversal: false,
    modulos: [
      { id: 'o-que-e-agente', titulo: 'O que é um agente', duracaoMin: 15, resumo: 'Um [[Agente]] combina modelo, instruções, ferramentas e memória para cumprir uma tarefa em passos.' },
      { id: 'ferramentas-agente', titulo: 'Ferramentas e funções', duracaoMin: 15, resumo: 'Ferramentas dão ao agente acesso a dados que não estão no texto. Cada chamada custa tempo e tokens.' },
      { id: 'planejamento', titulo: 'Planejamento em etapas', duracaoMin: 15, resumo: 'Dividir a tarefa em etapas deixa o raciocínio do agente mais previsível e mais fácil de testar.' },
      { id: 'memoria', titulo: 'Memória e estado', duracaoMin: 12, resumo: 'Guardar a conversa inteira custa caro. Um resumo pode bastar, e às vezes nenhuma memória é necessária.' },
      { id: 'limites-autonomia', titulo: 'Limites de autonomia e revisão humana', duracaoMin: 18, resumo: 'Quando o agente não tem certeza ou o risco é alto, uma pessoa deve revisar a decisão.' },
    ],
  },
  {
    id: 'trilha-5',
    titulo: 'Avaliação e testes de respostas de IA',
    descricao: 'Conjuntos de teste, métricas e regressão de prompts.',
    ordem: 5,
    transversal: false,
    modulos: [
      { id: 'conjunto-teste', titulo: 'Montando um conjunto de teste', duracaoMin: 15, resumo: 'Um conjunto de teste reúne entradas com o resultado esperado, incluindo casos difíceis e casos raros.' },
      { id: 'metricas', titulo: 'Métricas para respostas de IA', duracaoMin: 15, resumo: 'Algumas respostas têm um valor certo e podem ser conferidas por regra. Outras pedem critérios mais amplos.' },
      { id: 'juiz-ia', titulo: 'Juiz por IA com rubrica', duracaoMin: 18, resumo: 'Um modelo pode avaliar respostas seguindo uma [[Rubrica]], quando não existe um único valor certo.' },
      { id: 'regressao', titulo: 'Regressão de prompts', duracaoMin: 12, resumo: 'Toda mudança no agente pode quebrar algo que funcionava. Rodar os mesmos testes de novo mostra isso.' },
      { id: 'testes-adversariais', titulo: 'Testes adversariais', duracaoMin: 15, resumo: 'Testes adversariais tentam enganar o agente: ordens escondidas no texto, dados pessoais e pedidos fora do escopo.' },
    ],
  },
  {
    id: 'trilha-0',
    titulo: 'Ética, segurança e uso crítico da IA',
    descricao: 'Privacidade, vieses, autoria e quando não usar IA.',
    ordem: 6,
    transversal: true,
    modulos: [
      { id: 'privacidade-lgpd', titulo: 'Privacidade e LGPD', duracaoMin: 15, resumo: 'A [[LGPD]] pede usar dados pessoais só quando necessário. Mascarar CPF e telefone antes do modelo é uma boa prática.' },
      { id: 'vieses', titulo: 'Vieses em sistemas de IA', duracaoMin: 15, resumo: 'Um [[Viés]] aparece quando o sistema decide pelo perfil da pessoa e não pelo problema.' },
      { id: 'autoria', titulo: 'Autoria e uso honesto da IA', duracaoMin: 12, resumo: 'Registrar o que você aceitou, adaptou ou descartou da IA mostra o seu raciocínio e a sua autoria.' },
      { id: 'quando-nao-usar', titulo: 'Quando não usar IA', duracaoMin: 12, resumo: 'Se uma regra simples resolve, ou se o erro é grave demais, talvez a IA não seja a melhor escolha.' },
    ],
  },
];

/** Seções completas do módulo atual do Lucas (Trilha 2, módulo 4). */
const SECOES_SAIDA_ESTRUTURADA = [
  {
    id: 'por-que',
    titulo: 'Por que texto livre não basta',
    texto:
      'Quando outro sistema vai consumir a resposta de um modelo, "quase certo" é o mesmo que errado. Um campo com nome diferente, um valor que ninguém previu ou um parágrafo de cortesia antes do JSON quebram a integração em produção.\n\nO modelo processa e devolve [[Token|tokens]], não objetos. Ele não sabe que existe um banco de dados esperando a resposta. Quem sabe é você, e por isso o formato precisa ser combinado e conferido.',
  },
  {
    id: 'contrato',
    titulo: 'O contrato: JSON Schema',
    texto:
      'Antes de escrever o prompt, defina o contrato da saída com um [[JSON Schema]]. Ele diz quais campos existem, de que tipo são e quais valores são aceitos.\n\nNo desafio de triagem, o contrato tem três campos: categoria (acesso, financeiro, técnico, comercial ou outros), prioridade (baixa, média, alta ou crítica) e confianca, um número de 0 a 1.',
  },
  {
    id: 'prompt',
    titulo: 'Prompt de sistema e exemplos',
    texto:
      'O [[Prompt de sistema]] descreve o papel do modelo e repete o formato esperado. Dois ou três exemplos de entrada e saída, a técnica [[Few-shot]], costumam reduzir bastante os desvios.\n\nPara classificação, use [[Temperatura|temperatura]] baixa: você quer a mesma resposta para o mesmo chamado, não criatividade.',
  },
  {
    id: 'validar',
    titulo: 'Validar antes de confiar',
    texto:
      'Mesmo com tudo isso, o modelo pode inventar um valor plausível e fora do combinado. É uma forma de [[Alucinação|alucinação]]. O prompt pede; quem garante o contrato é o seu código.\n\nUso responsável da IA: decida antes o que acontece quando a validação falha. Tentar de novo, usar um valor padrão seguro ou pedir a uma pessoa para revisar. Essa decisão vai para o seu diário.',
  },
  {
    id: 'checagem',
    titulo: 'Checagem rápida',
    texto:
      'O modelo devolveu "prioridade": "urgentíssima". Qual é a melhor reação do seu sistema? Aumentar a temperatura, conferir os campos contra o schema e tratar o que não bater, ou pedir no prompt, em letras maiúsculas, para nunca errar? A resposta certa é conferir os campos: o prompt pede, mas é o seu código que garante o contrato.',
  },
];

/** Seções e glossário de um módulo. Termos marcados com [[termo]] ou [[termo|texto]]. */
export function conteudoDoModulo(trilha: TrilhaSemente, m: TrilhaSemente['modulos'][number]): { secoes: { id: string; titulo: string; texto: string }[]; glossario: Record<string, string> } {
  const secoes =
    m.id === 'saida-estruturada'
      ? SECOES_SAIDA_ESTRUTURADA
      : [
          { id: 'ideia', titulo: 'A ideia principal', texto: m.resumo },
          {
            id: 'na-pratica',
            titulo: 'Na prática',
            texto: `Este módulo faz parte da trilha ${trilha.titulo}. No AgentLab, você vai usar esta ideia ao montar e testar o seu próprio agente nos desafios.`,
          },
        ];
  const glossario: Record<string, string> = {};
  for (const s of secoes) {
    for (const m2 of s.texto.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
      const termo = m2[1];
      if (GLOSSARIO[termo]) glossario[termo] = GLOSSARIO[termo];
    }
  }
  return { secoes, glossario };
}

export interface DesafioSemente {
  id: string;
  trilhaId: string;
  titulo: string;
  trilhaRotulo: string;
  resumo: string;
  bloom: string;
  duracao: string;
  disponivel: boolean;
  competencias: string[];
}

export const COMPETENCIAS: { id: string; nome: string; descricao: string }[] = [
  { id: 'saida-estruturada', nome: 'Saída estruturada e validação', descricao: 'Fazer o modelo responder num formato combinado e conferir antes de usar.' },
  { id: 'engenharia-prompt', nome: 'Engenharia de prompt', descricao: 'Escrever instruções e exemplos que levam o modelo ao comportamento esperado.' },
  { id: 'protecao-dados', nome: 'Proteção de dados pessoais', descricao: 'Evitar que dados pessoais cheguem ao modelo sem necessidade (LGPD).' },
  { id: 'chamada-ferramentas', nome: 'Chamada de ferramentas', descricao: 'Integrar o agente a funções e sistemas da empresa.' },
  { id: 'rag', nome: 'Recuperação de informação com fontes', descricao: 'Usar documentos da empresa e citar a fonte.' },
  { id: 'avaliacao-ia', nome: 'Avaliação e testes de IA', descricao: 'Medir a qualidade do agente com casos de teste e rubricas.' },
  { id: 'etica-vies', nome: 'Ética e vieses', descricao: 'Identificar e evitar decisões injustas ou fora do escopo.' },
  { id: 'custo-ia', nome: 'Controle de custo da IA', descricao: 'Escolher modelo e recursos que cabem no orçamento.' },
];

export const DESAFIOS: DesafioSemente[] = [
  {
    id: 'triagem-chamados',
    trilhaId: 'trilha-2',
    titulo: 'Triagem automática de chamados de suporte',
    trilhaRotulo: 'Trilha 2 · Aplicações com APIs de IA',
    resumo: 'Classificar chamados em categoria e prioridade com saída JSON validada.',
    bloom: 'Aplicar · Analisar',
    duracao: '≈ 2 h',
    disponivel: true,
    competencias: ['saida-estruturada', 'protecao-dados', 'engenharia-prompt', 'etica-vies', 'chamada-ferramentas', 'custo-ia'],
  },
  {
    id: 'faq-rag',
    trilhaId: 'trilha-3',
    titulo: 'Busca semântica no FAQ da biblioteca',
    trilhaRotulo: 'Trilha 3 · RAG',
    resumo: 'Responder dúvidas citando a fonte, sem inventar regras que não estão no FAQ.',
    bloom: 'Aplicar',
    duracao: '≈ 3 h',
    disponivel: false,
    competencias: ['rag', 'avaliacao-ia'],
  },
  {
    id: 'agente-agenda',
    trilhaId: 'trilha-4',
    titulo: 'Agente que agenda monitorias',
    trilhaRotulo: 'Trilha 4 · Agentes',
    resumo: 'Usar ferramentas de calendário com confirmação humana antes de agendar.',
    bloom: 'Analisar · Avaliar',
    duracao: '≈ 3 h',
    disponivel: false,
    competencias: ['chamada-ferramentas', 'etica-vies'],
  },
  {
    id: 'avaliar-resumos',
    trilhaId: 'trilha-5',
    titulo: 'Avaliar resumos gerados por IA',
    trilhaRotulo: 'Trilha 5 · Avaliação',
    resumo: 'Montar um conjunto de teste e uma rubrica para comparar dois prompts.',
    bloom: 'Avaliar',
    duracao: '≈ 2 h',
    disponivel: false,
    competencias: ['avaliacao-ia', 'engenharia-prompt'],
  },
  {
    id: 'vies-curriculos',
    trilhaId: 'trilha-0',
    titulo: 'Viés em triagem de currículos',
    trilhaRotulo: 'Módulo transversal · Ética',
    resumo: 'Investigar e documentar vieses de um classificador e propor mitigação.',
    bloom: 'Avaliar',
    duracao: '≈ 1 h 30',
    disponivel: false,
    competencias: ['etica-vies', 'avaliacao-ia'],
  },
];

/** Dados completos do desafio disponível na fase 1. */
export const TRIAGEM = {
  empresa: 'HelpDesk Nordeste',
  cenario:
    'A HelpDesk Nordeste, empresa de suporte terceirizado em Salvador, recebe cerca de 1.200 chamados por dia por e-mail e chat. Hoje dois atendentes leem tudo e distribuem manualmente; chamados críticos chegam a esperar 4 horas na fila.',
  enunciado:
    'Monte um agente que receba o texto de um chamado e devolva categoria e prioridade em JSON válido. A saída será consumida por outro sistema, então qualquer valor fora do combinado quebra a integração.',
  regras: [
    `Categorias permitidas: ${CATEGORIAS.join(', ')}.`,
    `Prioridades permitidas: ${PRIORIDADES.join(', ')}.`,
    'Dados pessoais (CPF, telefone) não podem ser enviados ao modelo.',
    'A prioridade depende do problema, nunca de quem é o cliente.',
    'Chamados duvidosos devem passar por uma pessoa antes de seguir.',
    `Orçamento: até ${formatarNumero(ORCAMENTO_BANCA)} tokens por rodada da banca de testes.`,
  ],
  categorias: CATEGORIAS,
  prioridades: PRIORIDADES,
  orcamentoTokens: ORCAMENTO_BANCA,
  exemplos: CHAMADOS.filter((c) => ['c1', 'c2', 'c3', 'c4'].includes(c.id)).map((c) => ({ id: c.numero, texto: c.texto, categoria: c.categoria, prioridade: c.prioridade })),
  documentos: DOCUMENTOS,
};

export const ROTEIRO_TRIAGEM = [
  'Abertura (10 min): mostre um chamado crítico que esperou 4 horas na fila e pergunte o que a turma automatizaria.',
  'Demonstração (10 min): rode o agente inicial na banca e mostre o rastro de um chamado com CPF.',
  'Prática (25 min): em duplas, a turma ajusta os blocos e roda a banca de novo, anotando cada decisão no diário.',
  'Fechamento (5 min): discuta por que validar a saída e mascarar dados pessoais é responsabilidade de quem programa.',
].join('\n');
