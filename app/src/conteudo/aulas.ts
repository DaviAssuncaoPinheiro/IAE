// Conteúdo das aulas. Cada aula é uma sequência de cartões curtos (texto, atividade, pergunta).

export type Widget = 'tokens' | 'temperatura' | 'montador' | 'cacaErros' | 'dadosPessoais' | 'quemDecide';

export interface OpcaoQuiz {
  texto: string;
  correta?: boolean;
  explicacao: string;
}

export type Cartao =
  | { tipo: 'texto'; titulo: string; corpo: string[]; destaque?: string }
  | { tipo: 'atividade'; titulo: string; instrucao: string; widget: Widget }
  | { tipo: 'quiz'; pergunta: string; opcoes: OpcaoQuiz[] }
  | { tipo: 'resumo'; itens: string[]; levar: string };

export interface Aula {
  id: number;
  slug: string;
  titulo: string;
  subtitulo: string;
  minutos: number;
  cor: 'verde' | 'amarelo' | 'coral' | 'azul';
  habilidade: string;
  cartoes: Cartao[];
}

export const aulas: Aula[] = [
  {
    id: 1,
    slug: 'como-a-ia-escreve',
    titulo: 'Como a IA escreve',
    subtitulo: 'Tokens, probabilidade e por que ela inventa coisas',
    minutos: 8,
    cor: 'verde',
    habilidade: 'Entender o que acontece por dentro antes de confiar no que sai.',
    cartoes: [
      {
        tipo: 'texto',
        titulo: 'A IA não consulta a resposta. Ela prevê a próxima palavra.',
        corpo: [
          'Um modelo de linguagem funciona como o autocompletar do celular, só que treinado com uma quantidade enorme de textos. A cada passo ele calcula quais pedaços de texto são **mais prováveis** de vir a seguir e escolhe um.',
          'Ele não abre um banco de dados nem confere fatos. Ele escreve o que **parece** certo, com base nos padrões que viu.',
        ],
        destaque: 'Plausível não é o mesmo que verdadeiro.',
      },
      {
        tipo: 'atividade',
        titulo: 'O modelo lê em tokens',
        instrucao: 'Digite qualquer frase e veja como ela é quebrada em pedaços. Custo e limite de tamanho de uma IA são contados em tokens, não em palavras.',
        widget: 'tokens',
      },
      {
        tipo: 'texto',
        titulo: 'Por que ela "alucina"',
        corpo: [
          'Se você pergunta o preço de um produto que o modelo nunca viu, o caminho mais provável é escrever **um preço com cara de preço**. A frase sai fluente e confiante, e está errada.',
          'Isso se chama **alucinação**. Não é defeito raro: é consequência direta de como o modelo funciona. Por isso, no trabalho, a saída da IA precisa ser **verificada** antes de ser usada.',
        ],
      },
      {
        tipo: 'atividade',
        titulo: 'Gire o botão da temperatura',
        instrucao: 'A temperatura controla o quanto o modelo arrisca palavras menos prováveis. Mova o controle e gere 10 respostas para a mesma frase.',
        widget: 'temperatura',
      },
      {
        tipo: 'quiz',
        pergunta: 'Um modelo afirmou, com toda a segurança, que o plano custa R$ 1.290. O que explica isso?',
        opcoes: [
          { texto: 'Ele encontrou o preço em algum site.', explicacao: 'Não. Sem uma ferramenta de busca ligada, o modelo não consulta nada. Ele só gera texto.' },
          { texto: 'Ele gerou o texto mais provável, que tem cara de preço, mesmo sem saber o valor.', correta: true, explicacao: 'Isso. Fluência e confiança não são evidência de verdade. É uma alucinação.' },
          { texto: 'O modelo estava com defeito naquele momento.', explicacao: 'Não é defeito: é o funcionamento normal. Por isso é preciso verificar.' },
        ],
      },
      {
        tipo: 'quiz',
        pergunta: 'Você vai usar IA para classificar chamados de suporte. Qual temperatura faz mais sentido?',
        opcoes: [
          { texto: 'Alta, para o modelo ser criativo.', explicacao: 'Criatividade atrapalha aqui: o mesmo chamado pode receber classificações diferentes.' },
          { texto: 'Baixa, perto de zero.', correta: true, explicacao: 'Isso. Em classificação você quer a mesma resposta para a mesma entrada.' },
          { texto: 'Tanto faz.', explicacao: 'Faz diferença sim: você viu na atividade como as respostas variam.' },
        ],
      },
      {
        tipo: 'resumo',
        itens: [
          'O modelo prevê o próximo token. Ele não consulta fatos.',
          'Alucinação é o modelo escrever algo plausível e falso com confiança.',
          'Temperatura baixa = respostas previsíveis. Alta = variadas.',
        ],
        levar: 'Na missão, você vai escolher a temperatura do seu assistente.',
      },
    ],
  },
  {
    id: 2,
    slug: 'prompt-e-especificacao',
    titulo: 'Prompt é especificação',
    subtitulo: 'Papel, tarefa, regras, formato e exemplos',
    minutos: 10,
    cor: 'amarelo',
    habilidade: 'Escrever instruções que um sistema consegue seguir sempre do mesmo jeito.',
    cartoes: [
      {
        tipo: 'texto',
        titulo: 'Escreva como se fosse o briefing de um estagiário no primeiro dia',
        corpo: [
          'O estagiário é inteligente, mas não conhece sua empresa. Se você só disser "resolve esse chamado", ele vai improvisar. Um bom prompt tem cinco partes:',
          '**Papel** (quem você é e para quem trabalha) · **Tarefa** (o que fazer) · **Regras** (o que é permitido) · **Formato** (como entregar) · **Exemplos** (como fica um trabalho bem feito).',
        ],
        destaque: 'Prompt bom não é truque. É especificação.',
      },
      {
        tipo: 'atividade',
        titulo: 'Monte o prompt peça por peça',
        instrucao: 'Ligue as partes do prompt e veja como a resposta do modelo muda para o mesmo chamado.',
        widget: 'montador',
      },
      {
        tipo: 'quiz',
        pergunta: 'O modelo respondeu com a categoria "problema no app", que não existe no seu sistema. Qual parte do prompt evita isso?',
        opcoes: [
          { texto: 'Papel', explicacao: 'O papel ajuda o modelo a entender o contexto, mas não diz quais valores são aceitos.' },
          { texto: 'Regras com a lista de valores permitidos', correta: true, explicacao: 'Isso. Sem a lista, o modelo inventa nomes que fazem sentido para ele, mas não para o seu sistema.' },
          { texto: 'Uma temperatura mais alta', explicacao: 'Temperatura alta aumenta a chance de valores inesperados.' },
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Mostrar é melhor que explicar',
        corpo: [
          'Alguns casos são difíceis de descrever. "O app fecha quando entro na conta" é problema de **acesso** ou **técnico**? Em vez de escrever um parágrafo de regras, mostre **dois ou três exemplos** já classificados. Isso se chama **few-shot**.',
          'Cuidado: o modelo copia o padrão dos exemplos. Exemplos enviesados geram respostas enviesadas.',
        ],
      },
      {
        tipo: 'quiz',
        pergunta: 'Seus exemplos no prompt são todos de prioridade "alta". O que tende a acontecer?',
        opcoes: [
          { texto: 'Nada, exemplos só mostram o formato.', explicacao: 'Exemplos mostram formato e também o padrão de resposta. O modelo tende a copiar.' },
          { texto: 'O modelo tende a marcar "alta" com mais frequência.', correta: true, explicacao: 'Isso. Varie os exemplos para cobrir os casos que importam.' },
          { texto: 'O modelo passa a ignorar a prioridade.', explicacao: 'Ele não ignora: ele imita o que viu.' },
        ],
      },
      {
        tipo: 'resumo',
        itens: [
          'Papel, tarefa, regras, formato e exemplos.',
          'Sem lista de valores permitidos, o modelo inventa valores.',
          'Exemplos ensinam padrão. Escolha exemplos variados.',
        ],
        levar: 'Na missão, cada parte do prompt vira um bloco que você liga ou desliga.',
      },
    ],
  },
  {
    id: 3,
    slug: 'nao-confie-verifique',
    titulo: 'Não confie, verifique',
    subtitulo: 'Saída estruturada, validação e casos de teste',
    minutos: 10,
    cor: 'coral',
    habilidade: 'Conferir a saída da IA antes que ela chegue a outro sistema ou a um cliente.',
    cartoes: [
      {
        tipo: 'texto',
        titulo: 'A resposta da IA vai virar entrada de outro sistema',
        corpo: [
          'Quando a saída do modelo é lida por um programa, ela precisa seguir um **contrato**: formato fixo (por exemplo, JSON) e só valores combinados.',
          'Mesmo com um bom prompt, o modelo **às vezes quebra o contrato**: escreve um texto antes do JSON, esquece um campo, muda uma letra maiúscula. Um sistema sério nunca usa a resposta sem conferir.',
        ],
        destaque: 'Pedir o formato certo diminui erros. Validar impede que eles passem.',
      },
      {
        tipo: 'atividade',
        titulo: 'Você é a validação',
        instrucao: 'Estas respostas vieram do modelo. Para cada uma, decida: deixa passar para o sistema ou barra?',
        widget: 'cacaErros',
      },
      {
        tipo: 'texto',
        titulo: 'E quando a validação barra?',
        corpo: [
          'Você tem três saídas: **tentar de novo** (às vezes o modelo acerta na segunda), **usar um valor padrão seguro** ou **mandar para uma pessoa**.',
          'O que você **não** faz é deixar o erro seguir em silêncio. Um "urgentíssima" que entra calado no sistema pode deixar um chamado crítico sem dono.',
        ],
      },
      {
        tipo: 'quiz',
        pergunta: 'O modelo respondeu: Claro! Aqui está: {"categoria": "técnico", ...}. O que acontece se o sistema tentar ler isso como JSON?',
        opcoes: [
          { texto: 'Funciona, o JSON está ali dentro.', explicacao: 'O texto antes do JSON faz a leitura falhar. O programa não "procura" o JSON.' },
          { texto: 'Dá erro de leitura.', correta: true, explicacao: 'Isso. Por isso o prompt pede "SOMENTE JSON" e a validação confere antes de usar.' },
        ],
      },
      {
        tipo: 'texto',
        titulo: 'Teste com casos difíceis, não só com os fáceis',
        corpo: [
          'Testar com três chamados "bonitinhos" dá falsa segurança. Um bom **conjunto de teste** tem casos ambíguos, dados pessoais, texto ilegível e situações críticas.',
          'Você define **critérios** antes ("no máximo 1 erro em 8", "nenhum dado pessoal enviado") e só considera pronto quando todos passam.',
        ],
      },
      {
        tipo: 'quiz',
        pergunta: 'Seu assistente acertou os 3 chamados que você testou. Ele está pronto?',
        opcoes: [
          { texto: 'Sim, 100% de acerto.', explicacao: '3 casos fáceis não dizem nada sobre os difíceis.' },
          { texto: 'Ainda não: falta testar casos difíceis com critérios definidos.', correta: true, explicacao: 'Isso. É exatamente o que você vai fazer na missão, com 8 chamados e 7 critérios.' },
        ],
      },
      {
        tipo: 'resumo',
        itens: [
          'Saída que alimenta sistema precisa de contrato.',
          'Validar antes de usar. Se falhar: repetir, valor padrão ou pessoa.',
          'Teste com casos difíceis e critérios definidos antes.',
        ],
        levar: 'Na missão, o bloco "Validar a resposta" é sua rede de segurança.',
      },
    ],
  },
  {
    id: 4,
    slug: 'ia-responsavel',
    titulo: 'IA responsável no dia a dia',
    subtitulo: 'Dados pessoais, revisão humana e autoria',
    minutos: 8,
    cor: 'azul',
    habilidade: 'Decidir o que a IA pode ver e o que ela pode decidir sozinha.',
    cartoes: [
      {
        tipo: 'texto',
        titulo: 'Tudo que você envia ao modelo sai da sua empresa',
        corpo: [
          'Ao usar uma IA por API, o texto vai para um servidor externo. A **LGPD** pede que dados pessoais só sejam tratados quando necessário.',
          'Para classificar um chamado, o modelo não precisa do CPF nem do telefone do cliente. A regra prática: **mascarar antes de enviar**.',
        ],
        destaque: 'Se a IA não precisa do dado, ela não deve recebê-lo.',
      },
      {
        tipo: 'atividade',
        titulo: 'Encontre os dados pessoais',
        instrucao: 'Clique em tudo que é dado pessoal neste chamado antes de ele ser enviado ao modelo.',
        widget: 'dadosPessoais',
      },
      {
        tipo: 'texto',
        titulo: 'A IA sugere. Quem decide?',
        corpo: [
          'Peça ao modelo uma **confiança** de 0 a 1 junto com a resposta. Abaixo de um limite, a decisão vai para uma pessoa.',
          'O limite é uma escolha de negócio: baixo demais deixa erros passarem; alto demais manda tudo para a equipe e a IA deixa de ajudar.',
        ],
      },
      {
        tipo: 'atividade',
        titulo: 'IA sozinha ou com uma pessoa?',
        instrucao: 'Para cada situação, escolha quem deve dar a palavra final.',
        widget: 'quemDecide',
      },
      {
        tipo: 'quiz',
        pergunta: 'Você usou uma sugestão do assistente no seu trabalho. O que é mais honesto e útil?',
        opcoes: [
          { texto: 'Não mencionar, já que o trabalho é seu.', explicacao: 'Esconder o uso impede que outras pessoas avaliem os riscos da decisão.' },
          { texto: 'Registrar o que aceitou, adaptou ou descartou e por quê.', correta: true, explicacao: 'Isso. O registro mostra seu julgamento, não só o resultado. É o diário de decisões da missão.' },
          { texto: 'Dizer que a IA fez tudo.', explicacao: 'Não é verdade e tira de você a responsabilidade pelas escolhas.' },
        ],
      },
      {
        tipo: 'resumo',
        itens: [
          'Mascare dados pessoais antes de enviar ao modelo.',
          'Baixa confiança ou alto risco: uma pessoa decide.',
          'Registre o que aceitou da IA e por quê.',
        ],
        levar: 'Pronto para a missão: você tem tudo para montar um assistente confiável.',
      },
    ],
  },
];

export const aulaPorSlug = (slug: string) => aulas.find((a) => a.slug === slug);
