// Aulas da trilha "Usar IA com senso crítico".
// Marcação nos textos: **negrito** e [[Termo do glossário|texto exibido]].

export type Atividade = 'tokens' | 'temperatura' | 'montador' | 'cacaErros' | 'dadosPessoais' | 'quemDecide';

export type BlocoAula =
  | { tipo: 'p'; texto: string }
  | { tipo: 'atividade'; atividade: Atividade; titulo: string; instrucao: string }
  | { tipo: 'cuidado'; titulo: string; texto: string }
  | { tipo: 'codigo'; linhas: [string, string][] };

export interface SecaoAula {
  id: string;
  titulo: string;
  blocos: BlocoAula[];
}

export interface Alternativa {
  id: string;
  texto: string;
  certa: boolean;
  explica: string;
}

export interface Aula {
  id: number;
  titulo: string;
  resumo: string;
  duracaoMin: number;
  secoes: SecaoAula[];
  checagem: { pergunta: string; alternativas: Alternativa[] };
}

export const trilha = {
  titulo: 'Usar IA com senso crítico',
  descricao: 'Quatro aulas curtas e um desafio prático. Sem precisar programar.',
};

export const aulas: Aula[] = [
  {
    id: 1,
    titulo: 'Como a IA escreve',
    resumo: 'Tokens, probabilidade e por que o modelo inventa coisas com confiança.',
    duracaoMin: 8,
    secoes: [
      {
        id: 'preve',
        titulo: 'Ela prevê a próxima palavra',
        blocos: [
          { tipo: 'p', texto: 'Um [[Modelo de linguagem|modelo de linguagem]] funciona como o autocompletar do celular, só que treinado com uma quantidade enorme de textos. A cada passo ele calcula quais pedaços de texto são **mais prováveis** de vir a seguir e escolhe um.' },
          { tipo: 'p', texto: 'Ele não abre um banco de dados nem confere fatos. Ele escreve o que **parece** certo, com base nos padrões que viu. Plausível não é o mesmo que verdadeiro.' },
        ],
      },
      {
        id: 'tokens',
        titulo: 'O modelo lê em tokens',
        blocos: [
          { tipo: 'p', texto: 'O texto é quebrado em [[Token|tokens]]: pedaços de palavra. Custo, velocidade e limite de tamanho de uma IA são contados em tokens, não em palavras.' },
          { tipo: 'atividade', atividade: 'tokens', titulo: 'Experimente', instrucao: 'Escreva uma frase e veja como ela é quebrada.' },
        ],
      },
      {
        id: 'alucinacao',
        titulo: 'Por que ela inventa',
        blocos: [
          { tipo: 'p', texto: 'Se você pergunta o preço de um produto que o modelo nunca viu, o caminho mais provável é escrever **um preço com cara de preço**. A frase sai fluente, confiante e errada. Isso é uma [[Alucinação|alucinação]].' },
          { tipo: 'cuidado', titulo: 'Uso responsável da IA', texto: 'Alucinação não é defeito raro: é consequência de como o modelo funciona. No trabalho, a resposta da IA precisa ser conferida antes de chegar a um cliente ou a outro sistema.' },
        ],
      },
      {
        id: 'temperatura',
        titulo: 'O botão da temperatura',
        blocos: [
          { tipo: 'p', texto: 'A [[Temperatura|temperatura]] controla o quanto o modelo arrisca palavras menos prováveis. Baixa: respostas previsíveis. Alta: respostas variadas, às vezes estranhas.' },
          { tipo: 'atividade', atividade: 'temperatura', titulo: 'Experimente', instrucao: 'Gere 10 respostas com temperatura baixa e depois com temperatura alta.' },
        ],
      },
    ],
    checagem: {
      pergunta: 'Você vai usar IA para classificar chamados de suporte. Qual temperatura faz mais sentido?',
      alternativas: [
        { id: 'a', texto: 'Alta, para o modelo ser mais criativo.', certa: false, explica: 'Criatividade atrapalha aqui: o mesmo chamado pode receber classificações diferentes.' },
        { id: 'b', texto: 'Baixa, perto de zero.', certa: true, explica: 'Isso. Em classificação você quer a mesma resposta para a mesma entrada.' },
        { id: 'c', texto: 'Tanto faz, o modelo sempre acerta.', certa: false, explica: 'Faz diferença, e o modelo não sempre acerta. Você viu na atividade como as respostas variam.' },
      ],
    },
  },
  {
    id: 2,
    titulo: 'Prompt é especificação',
    resumo: 'Papel, tarefa, regras, formato e exemplos: o briefing que a IA precisa.',
    duracaoMin: 10,
    secoes: [
      {
        id: 'briefing',
        titulo: 'Escreva como um briefing',
        blocos: [
          { tipo: 'p', texto: 'Pense num estagiário no primeiro dia: inteligente, mas sem conhecer sua empresa. Se você só disser "resolve esse chamado", ele improvisa. Um bom [[Prompt de sistema|prompt]] tem cinco partes:' },
          { tipo: 'p', texto: '**Papel** (quem é e para quem trabalha), **Tarefa** (o que fazer), **Regras** (o que é permitido), **Formato** (como entregar) e **Exemplos** (como fica um trabalho bem feito).' },
        ],
      },
      {
        id: 'montar',
        titulo: 'Monte peça por peça',
        blocos: [
          { tipo: 'atividade', atividade: 'montador', titulo: 'Experimente', instrucao: 'Ligue as partes do prompt e veja a resposta do modelo mudar para o mesmo chamado.' },
        ],
      },
      {
        id: 'exemplos',
        titulo: 'Mostrar é melhor que explicar',
        blocos: [
          { tipo: 'p', texto: '"O app fecha quando entro na conta" é problema de acesso ou técnico? Em vez de escrever um parágrafo de regras, mostre dois ou três exemplos já classificados. Essa técnica se chama [[Few-shot|few-shot]].' },
          { tipo: 'cuidado', titulo: 'Uso responsável da IA', texto: 'O modelo copia o padrão dos exemplos. Se todos os exemplos tiverem prioridade "alta", ele tende a marcar "alta" com mais frequência. Escolha exemplos variados.' },
        ],
      },
    ],
    checagem: {
      pergunta: 'O modelo respondeu a categoria "problema no app", que não existe no seu sistema. Qual parte do prompt evita isso?',
      alternativas: [
        { id: 'a', texto: 'Papel', certa: false, explica: 'O papel dá contexto, mas não diz quais valores são aceitos.' },
        { id: 'b', texto: 'Regras com a lista de valores permitidos', certa: true, explica: 'Isso. Sem a lista, o modelo inventa nomes que fazem sentido para ele, mas não para o seu sistema.' },
        { id: 'c', texto: 'Uma temperatura mais alta', certa: false, explica: 'Temperatura alta aumenta a chance de valores inesperados.' },
      ],
    },
  },
  {
    id: 3,
    titulo: 'Não confie, verifique',
    resumo: 'Saída em JSON, validação e testes com casos difíceis.',
    duracaoMin: 10,
    secoes: [
      {
        id: 'por-que',
        titulo: 'Por que texto livre não basta',
        blocos: [
          { tipo: 'p', texto: 'Quando outro sistema vai ler a resposta do modelo, "quase certo" é o mesmo que errado. Um campo com nome diferente, um valor que ninguém previu ou uma frase de cortesia antes do JSON quebram a integração.' },
        ],
      },
      {
        id: 'contrato',
        titulo: 'O contrato da resposta',
        blocos: [
          { tipo: 'p', texto: 'Antes de escrever o prompt, combine o formato da saída com um [[JSON Schema|JSON Schema]]: quais campos existem e quais valores são aceitos.' },
          {
            tipo: 'codigo',
            linhas: [
              ['{', ''],
              ['  "categoria"', ': "acesso | financeiro | técnico | comercial | outros",'],
              ['  "prioridade"', ': "baixa | média | alta | crítica",'],
              ['  "confianca"', ': 0.0 a 1.0'],
              ['}', ''],
            ],
          },
        ],
      },
      {
        id: 'validar',
        titulo: 'Você é a validação',
        blocos: [
          { tipo: 'p', texto: 'Mesmo com um bom prompt, o modelo às vezes quebra o contrato. Por isso o sistema **confere a resposta antes de usar**. O prompt pede; quem garante é a validação.' },
          { tipo: 'atividade', atividade: 'cacaErros', titulo: 'Experimente', instrucao: 'Para cada resposta do modelo, decida: deixa passar ou barra?' },
          { tipo: 'cuidado', titulo: 'Uso responsável da IA', texto: 'Quando a validação barra, você tem três saídas: tentar de novo, usar um valor padrão seguro ou mandar para uma pessoa. O que não pode é deixar o erro seguir em silêncio.' },
        ],
      },
      {
        id: 'testes',
        titulo: 'Teste com casos difíceis',
        blocos: [
          { tipo: 'p', texto: 'Testar com três chamados fáceis dá falsa segurança. Um bom conjunto de teste tem casos ambíguos, dados pessoais, texto ilegível e situações críticas. Defina os **critérios** antes ("no máximo 1 erro em 8") e só considere pronto quando todos passarem.' },
        ],
      },
    ],
    checagem: {
      pergunta: 'O modelo devolveu "prioridade": "urgentíssima". Qual é a melhor reação do seu sistema?',
      alternativas: [
        { id: 'a', texto: 'Aumentar a temperatura para o modelo "pensar" melhor.', certa: false, explica: 'Temperatura alta deixa a saída mais variada, o oposto do que um contrato precisa.' },
        { id: 'b', texto: 'Conferir os valores contra a lista e tratar o que não bater.', certa: true, explica: 'Isso. O prompt pede, mas é a validação que garante o contrato.' },
        { id: 'c', texto: 'Pedir no prompt, em letras maiúsculas, para nunca errar.', certa: false, explica: 'Reforçar a instrução ajuda pouco: o modelo continua podendo errar.' },
      ],
    },
  },
  {
    id: 4,
    titulo: 'IA responsável no dia a dia',
    resumo: 'Dados pessoais, revisão humana e registro das suas decisões.',
    duracaoMin: 8,
    secoes: [
      {
        id: 'dados',
        titulo: 'O que sai da empresa',
        blocos: [
          { tipo: 'p', texto: 'Ao usar uma IA por API, o texto vai para um servidor externo. A [[LGPD|LGPD]] pede que dados pessoais só sejam tratados quando necessário. Para classificar um chamado, o modelo não precisa do CPF do cliente: a regra prática é **mascarar antes de enviar**.' },
          { tipo: 'atividade', atividade: 'dadosPessoais', titulo: 'Experimente', instrucao: 'Clique em tudo que é dado pessoal neste chamado.' },
        ],
      },
      {
        id: 'decide',
        titulo: 'A IA sugere. Quem decide?',
        blocos: [
          { tipo: 'p', texto: 'Peça ao modelo uma **confiança** de 0 a 1 junto com a resposta. Abaixo de um limite, a decisão vai para uma pessoa. Limite baixo demais deixa erros passarem; alto demais manda tudo para a equipe e a IA deixa de ajudar.' },
          { tipo: 'atividade', atividade: 'quemDecide', titulo: 'Experimente', instrucao: 'Para cada situação, escolha quem dá a palavra final.' },
        ],
      },
      {
        id: 'registro',
        titulo: 'Registre o que você aceitou',
        blocos: [
          { tipo: 'p', texto: 'Usar uma sugestão da IA é normal. O que mostra seu julgamento é dizer **o que você aceitou, adaptou ou descartou, e por quê**. É isso que o diário do desafio pede.' },
          { tipo: 'cuidado', titulo: 'Uso responsável da IA', texto: 'Quem assina o trabalho responde por ele. Registrar o uso da IA não diminui seu mérito: mostra que você entende os riscos de cada decisão.' },
        ],
      },
    ],
    checagem: {
      pergunta: 'O chamado "aaaa ??? nao funciona nd" voltou com confiança 0,22. O que fazer?',
      alternativas: [
        { id: 'a', texto: 'Aceitar a classificação, a IA sabe o que faz.', certa: false, explica: 'A confiança baixa é o próprio modelo avisando que está chutando.' },
        { id: 'b', texto: 'Mandar para uma pessoa revisar.', certa: true, explica: 'Isso. A pessoa cuida das exceções e a IA cuida do volume.' },
        { id: 'c', texto: 'Apagar o chamado.', certa: false, explica: 'O cliente continua com o problema. Alguém precisa olhar.' },
      ],
    },
  },
];

export const glossario: Record<string, string> = {
  'Modelo de linguagem': 'Programa treinado com muitos textos para prever a continuação mais provável de um texto.',
  Token: 'Pedaço de texto que o modelo processa (em média, ¾ de uma palavra em português). Custos e limites são medidos em tokens.',
  Alucinação: 'Quando o modelo produz uma informação plausível, porém falsa ou fora do que foi pedido.',
  Temperatura: 'Parâmetro que controla a aleatoriedade da resposta. Valores perto de 0 deixam a saída previsível.',
  'Prompt de sistema': 'Instrução fixa enviada antes da mensagem do usuário. Define papel, regras e formato da resposta.',
  'Few-shot': 'Técnica de incluir poucos exemplos de entrada e saída no prompt para mostrar o padrão esperado.',
  'JSON Schema': 'Descrição formal de um JSON: campos obrigatórios, tipos e valores permitidos.',
  LGPD: 'Lei Geral de Proteção de Dados: regula como dados pessoais podem ser coletados e usados no Brasil.',
};

export const minutosTotais = aulas.reduce((s, a) => s + a.duracaoMin, 0);
