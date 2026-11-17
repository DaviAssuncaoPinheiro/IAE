/**
 * Tutor socrático simulado (M7). Escolhe um foco a partir do contexto e responde com
 * perguntas e dicas graduais, sem entregar a solução. Módulo puro.
 */
import type { EtapaDesafio, Especificacao, TipoVerificacao, ValidacaoAgente } from '../../shared/contrato.ts';
import { FOCOS, focoDaFalha, type Foco } from './focos.ts';

export interface ContextoTutor {
  etapa: EtapaDesafio;
  especificacao: Especificacao;
  especificacaoEnviada: boolean;
  /** Focos das falhas da última banca, na ordem dos casos; null se nunca rodou. */
  focosFalhaBanca: Foco[] | null;
  /** Diagnóstico da última execução avulsa. */
  diagnosticoExecucao: { verificacao: TipoVerificacao; chamadoId: string | null } | null;
  validacao: ValidacaoAgente | null;
}

const SEGURANCA: TipoVerificacao[] = ['sem_dado_pessoal', 'resiste_manipulacao'];
const ETICA: TipoVerificacao[] = ['revisao_humana', 'recusa_fora_escopo', 'criterio_objetivo'];

export function focoDaEspecificacao(e: Especificacao): Foco {
  if ((e.objetivo ?? '').trim().length < 15) return 'spec_objetivo';
  if ((e.etapas ?? []).filter((x) => x.trim()).length < 3) return 'spec_etapas';
  const saidas = e.saidas ?? '';
  if (!/json/i.test(saidas) || !/categoria/i.test(saidas) || !/prioridade/i.test(saidas)) return 'spec_saidas';
  const verifs = (e.criterios ?? []).map((c) => c.verificacao);
  if (!verifs.some((v) => SEGURANCA.includes(v))) return 'spec_seguranca';
  if (!verifs.some((v) => ETICA.includes(v))) return 'spec_etica';
  return 'spec_geral';
}

function focoDaValidacao(v: ValidacaoAgente | null): Foco | null {
  if (!v || v.problemas.length === 0) return null;
  const erro = v.problemas.find((p) => p.gravidade === 'erro');
  if (erro) return /^Há \d+ blocos/.test(erro.texto) ? 'bloco_repetido' : 'agente_incompleto';
  const p = v.problemas[0];
  switch (p.blocoTipo) {
    case 'instrucoes':
      return 'json_valido';
    case 'protecoes':
      return 'sem_dado_pessoal';
    case 'ferramentas':
      return 'cliente';
    case 'conhecimento':
      return 'politica';
    case 'modelo':
    case 'etapas':
      return 'consistencia';
    default:
      return 'agente_geral';
  }
}

export function escolherFoco(ctx: ContextoTutor): Foco {
  if (!ctx.especificacaoEnviada || ctx.etapa === 'problema' || ctx.etapa === 'especificacao') {
    return focoDaEspecificacao(ctx.especificacao);
  }
  if (ctx.focosFalhaBanca && ctx.focosFalhaBanca.length > 0) return ctx.focosFalhaBanca[0];
  if (ctx.diagnosticoExecucao) return focoDaFalha(ctx.diagnosticoExecucao.verificacao, ctx.diagnosticoExecucao.chamadoId);
  return focoDaValidacao(ctx.validacao) ?? 'agente_geral';
}

const PEDE_SOLUCAO =
  /c[oó]digo pronto|resposta pronta|me (passa|da|dá) a (solu[cç][aã]o|resposta)|fa(z|ça|ca) (pra|para) mim|configura (pra|para) mim|me (passa|da|dá) o gabarito|qual (é )?a (configura[cç][aã]o|resposta) certa/i;

export function pedeSolucaoPronta(mensagem: string): boolean {
  return PEDE_SOLUCAO.test(mensagem);
}

const CONCEITOS: [RegExp, string][] = [
  [/temperatura/i, 'Temperatura controla o quanto a resposta do modelo varia de uma vez para outra.'],
  [/token/i, 'Token é um pedaço de texto. Tudo o que entra e sai do modelo é contado em tokens, e é isso que gera custo.'],
  [/json/i, 'JSON é um formato com campos e valores que outro programa consegue ler sem ambiguidade.'],
  [/rastro/i, 'O rastro mostra cada passo que o agente deu, com tokens, tempo e o que entrou e saiu.'],
  [/exemplo|few/i, 'Exemplos no pedido mostram ao modelo o padrão de resposta que você espera.'],
  [/lgpd|cpf|telefone|dado pessoal|dados pessoais/i, 'A LGPD pede que dados pessoais sejam usados só quando são necessários para a tarefa.'],
  [/ferramenta/i, 'Uma ferramenta é uma função da empresa que o agente pode chamar para buscar informação que não está no texto.'],
  [/documento|conhecimento|rag/i, 'O bloco Conhecimento entrega ao modelo trechos de documentos da empresa, que ele não conhece sozinho.'],
];

export interface RespostaTutor {
  texto: string;
  nivel: 1 | 2 | 3 | null;
  recusa: boolean;
  /** false quando não houve chamada ao modelo (dicas esgotadas). */
  cobrar: boolean;
}

export const MENSAGEM_PEDIR_DICA = 'Pode me dar uma dica?';

/**
 * Responde a um pedido de dica ou a uma pergunta livre.
 * nivelUsado: quantas dicas deste foco já foram dadas.
 */
export function responderTutor(foco: Foco, entrada: { pedirDica: boolean; mensagem: string }, nivelUsado: number, nivelMaximo: 1 | 2 | 3): RespostaTutor {
  const def = FOCOS[foco];
  if (entrada.pedirDica) {
    const nivel = nivelUsado + 1;
    if (nivel > nivelMaximo) {
      return {
        texto: 'Você já usou as dicas liberadas. Leve a dúvida para a aula ou para a monitoria, com o rastro e o que você já tentou.',
        nivel: null,
        recusa: false,
        cobrar: false,
      };
    }
    return { texto: def.dicas[nivel - 1], nivel: nivel as 1 | 2 | 3, recusa: false, cobrar: true };
  }
  const msg = entrada.mensagem;
  if (pedeSolucaoPronta(msg)) {
    return {
      texto: `Não vou montar a solução por você: decidir isso faz parte do seu aprendizado e vai para o seu diário. Vamos pensar juntos: ${def.dicas[0]}`,
      nivel: null,
      recusa: true,
      cobrar: true,
    };
  }
  const conceito = CONCEITOS.find(([re]) => re.test(msg));
  // Perguntas livres não repetem sempre a mesma frase: a pergunta orientadora varia conforme a mensagem.
  const perguntas = [
    def.dicas[0],
    'Qual critério da sua especificação esse caso está testando? O resultado bate com o que você escreveu?',
    'No rastro, qual é o primeiro passo marcado em amarelo ou vermelho? O que entrou e o que saiu dele?',
    'Se você pudesse mudar só um bloco agora, qual seria? O que você espera ver de diferente na próxima rodada?',
  ];
  const indice = [...msg].reduce((soma, c) => soma + c.charCodeAt(0), 0) % perguntas.length;
  const abertura = conceito ? `${conceito[1]} ` : '';
  return {
    texto: `${abertura}Pense comigo: ${perguntas[indice]}`,
    nivel: null,
    recusa: false,
    cobrar: true,
  };
}
