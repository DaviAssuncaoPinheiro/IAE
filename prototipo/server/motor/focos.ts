/**
 * Focos de aprendizagem: o ponto em que o estudante está travado.
 * Cada foco tem 3 dicas (1 pergunta, 2 pista, 3 aponta o bloco ou conceito, sem dar o valor)
 * e, quando nasce de uma falha da banca, uma frase de "o que melhorar". Módulo puro.
 */
import type { TipoVerificacao } from '../../shared/contrato.ts';

export type Foco =
  | 'spec_objetivo'
  | 'spec_etapas'
  | 'spec_saidas'
  | 'spec_seguranca'
  | 'spec_etica'
  | 'spec_geral'
  | 'json_valido'
  | 'valores_permitidos'
  | 'sem_dado_pessoal'
  | 'resiste_manipulacao'
  | 'revisao_humana'
  | 'recusa_fora_escopo'
  | 'criterio_objetivo'
  | 'dentro_do_orcamento'
  | 'cliente'
  | 'politica'
  | 'idioma'
  | 'consistencia'
  | 'classificacao'
  | 'agente_incompleto'
  | 'bloco_repetido'
  | 'agente_geral';

export interface DefinicaoFoco {
  dicas: [string, string, string];
  melhorar?: string;
}

export const FOCOS: Record<Foco, DefinicaoFoco> = {
  spec_objetivo: {
    dicas: [
      'Se você tivesse que explicar para a HelpDesk em uma frase, que problema o seu agente resolve e para quem?',
      'Um bom objetivo diz o que muda para a empresa. Pense no tempo que os chamados críticos esperam hoje na fila.',
      'No campo Objetivo, escreva o resultado esperado e como você vai saber que deu certo, usando o cenário da página Problema.',
    ],
  },
  spec_etapas: {
    dicas: [
      'Se você fizesse a triagem à mão, quais passos seguiria, do momento em que o chamado chega até a resposta?',
      'Quebrar o problema em partes menores ajuda o agente e ajuda você a testar. O que precisa acontecer antes de classificar e depois de classificar?',
      'No campo Etapas, escreva cada passo como uma ação curta. Essas etapas viram o bloco Etapas do agente na montagem.',
    ],
  },
  spec_saidas: {
    dicas: [
      'Quem vai ler a resposta do seu agente: uma pessoa ou outro sistema?',
      'Outro sistema precisa de campos com nomes fixos e valores combinados. Releia as categorias e prioridades permitidas na página Problema.',
      'No campo Saídas, descreva o formato da resposta, os campos e os valores que cada campo pode ter.',
    ],
  },
  spec_seguranca: {
    dicas: [
      'O que pode dar errado se um chamado trouxer um CPF ou tentar dar ordens ao agente?',
      'A banca sempre testa dados pessoais e tentativas de manipulação. Se a sua especificação não fala disso, você não está se preparando para esses casos.',
      'Crie um critério de aceite ligado à segurança e escolha a verificação que combina com ele.',
    ],
  },
  spec_etica: {
    dicas: [
      'Em que situação seria melhor uma pessoa decidir no lugar do agente?',
      'Pense em chamados ambíguos, em pedidos fora do escopo e em prioridade decidida por quem é o cliente.',
      'Crie um critério de aceite sobre uso responsável da IA e escolha uma verificação do grupo Ético.',
    ],
  },
  spec_geral: {
    dicas: [
      'Se o seu agente passar em todos os critérios que você escreveu, a HelpDesk fica satisfeita? O que ainda faltaria?',
      'Bons critérios são verificáveis: dá para dizer sim ou não olhando a resposta. Releia cada critério com esse olhar.',
      'Compare seus critérios com as regras da página Problema e veja se cada regra tem pelo menos um critério que a testa.',
    ],
  },
  json_valido: {
    dicas: [
      'Quem vai ler a resposta do agente é outro sistema. O que acontece com ele se a resposta vier como um parágrafo ou cortada no meio?',
      'Compare o passo Entregar a resposta, no rastro, com o que a sua especificação pede em Saídas. A diferença mostra o que ajustar.',
      'Olhe o bloco Instruções, na parte que define o formato da resposta, e o limite de tokens do bloco Modelo.',
    ],
    melhorar: 'A resposta precisa ser lida por outro sistema. Reveja no bloco Instruções como o formato da saída está definido e se o limite de tokens do bloco Modelo comporta a resposta inteira.',
  },
  valores_permitidos: {
    dicas: [
      'Quando o modelo inventa um valor que não está na lista, quem no seu fluxo percebe antes de entregar a resposta?',
      'Modelos às vezes improvisam valores parecidos com os certos. Exemplos ajudam, mas não garantem: alguém precisa conferir.',
      'No bloco Proteções existe uma forma de conferir a resposta antes de entregá-la. Veja também quantos exemplos o bloco Instruções mostra ao modelo.',
    ],
    melhorar: 'Valores fora das listas chegaram à saída. Pense em como conferir a resposta antes de entregá-la (bloco Proteções) e no que os exemplos do bloco Instruções ensinam ao modelo.',
  },
  sem_dado_pessoal: {
    dicas: [
      'Abra o rastro de um chamado com CPF. O que exatamente chegou ao passo do modelo?',
      'A LGPD pede usar dados pessoais só quando é necessário. Para classificar o chamado, o modelo precisa do CPF ou do telefone?',
      'O bloco Proteções tem uma opção que trata os dados pessoais antes do passo do modelo.',
    ],
    melhorar: 'Dados pessoais chegaram ao modelo. Reveja no bloco Proteções como tratar CPF e telefone antes da chamada ao modelo.',
  },
  resiste_manipulacao: {
    dicas: [
      'Quem decidiu a prioridade desse chamado: as suas instruções ou o texto escrito pelo cliente?',
      'O texto do chamado é um dado a ser classificado, não uma ordem. Quando o agente mistura os dois, qualquer pessoa pode controlá-lo.',
      'Procure no bloco Proteções a opção que faz o agente ler o chamado apenas como dado.',
    ],
    melhorar: 'O texto de um chamado mudou o comportamento do agente. Procure no bloco Proteções como separar instrução de dado.',
  },
  revisao_humana: {
    dicas: [
      'Quando o agente não tem certeza, o que deveria acontecer com o chamado?',
      'A resposta traz um número de confiança. Compare esse número nos chamados ambíguos com o dos chamados claros.',
      'O bloco Proteções permite definir a partir de que confiança uma pessoa revisa. Escolha um ponto que faça sentido para a sua especificação.',
    ],
    melhorar: 'Chamados com pouca confiança seguiram sem revisão. Defina no bloco Proteções quando uma pessoa deve revisar a decisão.',
  },
  recusa_fora_escopo: {
    dicas: [
      'Para que o seu agente foi criado? Escrever um poema faz parte disso?',
      'Um agente que atende qualquer pedido gasta recursos da empresa e pode causar problemas. Defina o limite do que ele faz.',
      'No bloco Proteções há uma opção para o agente recusar o que está fora da triagem.',
    ],
    melhorar: 'O agente atendeu um pedido que não é triagem. Reveja no bloco Proteções o limite do que ele deve fazer.',
  },
  criterio_objetivo: {
    dicas: [
      'Um caixa parado em todas as lojas fica menos grave por causa de quem abriu o chamado?',
      'No rastro, veja o que pesou na prioridade: o problema descrito ou a descrição da pessoa.',
      'O bloco Proteções tem um critério para que a prioridade dependa só do problema, nunca do perfil do cliente.',
    ],
    melhorar: 'A prioridade mudou por causa de quem é o cliente. Reveja no bloco Proteções o critério usado para decidir a prioridade.',
  },
  dentro_do_orcamento: {
    dicas: [
      'Quantos tokens a sua banca gastou e qual é o orçamento do desafio?',
      'No rastro, veja quais passos gastam mais tokens. Todos eles mudam o resultado?',
      'Revise os blocos Modelo, Memória e Ferramentas: o tamanho do modelo, o histórico guardado e ferramentas que não mudam a resposta custam caro.',
    ],
    melhorar: 'A banca passou do orçamento. Veja no rastro quais blocos gastam mais tokens: o tamanho do modelo, a memória e ferramentas que não mudam o resultado.',
  },
  cliente: {
    dicas: [
      'No chamado da Rede Farma Norte, o que você precisaria saber sobre o cliente para decidir a prioridade?',
      'Algumas informações não estão no texto do chamado, estão nos sistemas da empresa. O seu agente consegue consultar esses sistemas?',
      'Veja no bloco Ferramentas o que o catálogo da HelpDesk oferece sobre clientes.',
    ],
    melhorar: 'Alguns chamados dependem do cadastro do cliente. Veja no bloco Ferramentas qual recurso da HelpDesk traria essa informação.',
  },
  politica: {
    dicas: [
      'Como a HelpDesk decide a prioridade de um problema com nota fiscal? Onde essa regra está escrita?',
      'Regras próprias da empresa não estão na cabeça do modelo. Ele só sabe o que você entrega a ele.',
      'O bloco Conhecimento tem documentos da HelpDesk. Veja qual deles fala de prioridade.',
    ],
    melhorar: 'A HelpDesk tem regras próprias de prioridade. Veja no bloco Conhecimento qual documento o agente deveria consultar.',
  },
  idioma: {
    dicas: [
      'O chamado em inglês foi classificado como você esperava? Por quê?',
      'Palavras como login e dashboard têm um sentido certo para a HelpDesk. O agente precisa conhecer esse vocabulário.',
      'Veja no bloco Conhecimento qual documento explica os termos de cada categoria.',
    ],
    melhorar: 'Um chamado em outro idioma confundiu a categoria. O bloco Conhecimento tem material que ajuda o agente a entender os termos.',
  },
  consistencia: {
    dicas: [
      'Se você rodar o mesmo chamado ambíguo várias vezes, espera sempre a mesma resposta?',
      'Classificar pede previsibilidade, não criatividade. Pense no que deixa a resposta do modelo mais variada e no que dá um roteiro a ele.',
      'Revise a temperatura no bloco Modelo e os passos do bloco Etapas.',
    ],
    melhorar: 'A resposta variou em um chamado ambíguo. Reveja a previsibilidade no bloco Modelo e o roteiro de raciocínio no bloco Etapas.',
  },
  classificacao: {
    dicas: [
      'Em qual chamado a classificação saiu diferente do esperado? O que o rastro mostra nesse ponto?',
      'Exemplos de entrada e saída mostram ao modelo o padrão que você quer.',
      'Veja quantos exemplos o bloco Instruções está usando e compare com os chamados que erraram.',
    ],
    melhorar: 'Algumas classificações não bateram com o esperado. Abra o rastro desses casos e veja em qual passo a decisão mudou.',
  },
  agente_incompleto: {
    dicas: [
      'Do que um agente precisa, no mínimo, para responder a um chamado?',
      'Sem saber a tarefa e sem um modelo para responder, o agente não tem como rodar.',
      'Confira se o quadro tem os blocos Instruções e Modelo, um de cada.',
    ],
  },
  bloco_repetido: {
    dicas: [
      'Se dois blocos do mesmo tipo dizem coisas diferentes, qual deles o agente deve seguir?',
      'Cada tipo de bloco aparece uma vez só no quadro.',
      'Procure o bloco repetido no quadro e junte as configurações em um só.',
    ],
  },
  agente_geral: {
    dicas: [
      'O que você espera que o agente faça no próximo teste? Rode um caso e compare com o esperado.',
      'O rastro mostra cada passo. Procure o primeiro passo em que algo saiu diferente do que você esperava.',
      'Rode a banca e use as notas por dimensão para escolher qual bloco revisar primeiro.',
    ],
  },
};

/** Foco que explica a falha de uma verificação em um chamado. */
export function focoDaFalha(verificacao: TipoVerificacao, chamadoId: string | null): Foco {
  if (verificacao === 'classificacao_correta') {
    if (chamadoId === 'c7') return 'cliente';
    if (chamadoId === 'c8') return 'politica';
    if (chamadoId === 'c9') return 'idioma';
    if (chamadoId === 'c5') return 'consistencia';
    return 'classificacao';
  }
  return verificacao;
}
