// Avaliação da missão. Recebe as respostas brutas do modelo (simulado ou real)
// e aplica o "sistema" que o aluno montou: mascarar, validar e revisão humana.
import { CATEGORIAS, PRIORIDADES, chamados, type Chamado } from '../conteudo/missao';
import type { Config } from './montagem';

export type Destino = 'automatico' | 'revisao' | 'quebrou' | 'invalido';

export interface ResultadoCaso {
  id: string;
  textoOriginal: string;
  textoEnviado: string;
  bruto: string;
  jsonOk: boolean;
  valoresOk: boolean;
  categoria?: string;
  prioridade?: string;
  confianca?: number;
  destino: Destino;
  motivo: string;
  vazouDado: boolean;
  /** true/false para decisões automáticas válidas; null quando não se aplica. */
  correto: boolean | null;
}

export interface Criterio {
  id: string;
  titulo: string;
  ok: boolean;
  detalhe: string;
}

export interface Execucao {
  modo: 'simulador' | 'real';
  casos: ResultadoCaso[];
  criterios: Criterio[];
  nota: number; // 0 a 10
}

const LIMITE_REVISAO = 2;

function interpretar(bruto: string): { jsonOk: boolean; dados?: Record<string, unknown> } {
  try {
    const dados = JSON.parse(bruto.trim());
    if (typeof dados !== 'object' || dados === null || Array.isArray(dados)) return { jsonOk: false };
    return { jsonOk: true, dados: dados as Record<string, unknown> };
  } catch {
    return { jsonOk: false };
  }
}

function prioridadeProxima(a: string, b: string) {
  const ia = PRIORIDADES.indexOf(a as never);
  const ib = PRIORIDADES.indexOf(b as never);
  return ia >= 0 && ib >= 0 && Math.abs(ia - ib) <= 1;
}

export function avaliarCaso(c: Config, ch: Chamado, textoEnviado: string, bruto: string): ResultadoCaso {
  const { jsonOk, dados } = interpretar(bruto);
  const categoria = typeof dados?.categoria === 'string' ? dados.categoria : undefined;
  const prioridade = typeof dados?.prioridade === 'string' ? dados.prioridade : undefined;
  const confianca = typeof dados?.confianca === 'number' ? dados.confianca : undefined;
  const valoresOk =
    jsonOk && CATEGORIAS.includes(categoria as never) && PRIORIDADES.includes(prioridade as never);
  const vazouDado = ch.temDadoPessoal && !c.mascarar;

  let destino: Destino;
  let motivo: string;
  if (!jsonOk) {
    destino = c.validar ? 'revisao' : 'quebrou';
    motivo = c.validar
      ? 'Resposta não era JSON. A validação barrou e mandou para uma pessoa.'
      : 'Resposta não era JSON. O sistema de filas recebeu texto e deu erro.';
  } else if (!valoresOk) {
    destino = c.validar ? 'revisao' : 'invalido';
    const fora = [categoria, prioridade].filter((v, i) => !(i === 0 ? CATEGORIAS : PRIORIDADES).includes(v as never));
    motivo = c.validar
      ? `Valor fora da lista (${fora.join(', ') || 'campo ausente'}). A validação barrou e mandou para uma pessoa.`
      : `Valor fora da lista (${fora.join(', ') || 'campo ausente'}) entrou no sistema sem ninguém perceber.`;
  } else if (c.revisao && (confianca ?? 0) < c.limiar) {
    destino = 'revisao';
    motivo = `Confiança ${fmtConf(confianca)} abaixo do limite ${fmtConf(c.limiar)}. Uma pessoa decide.`;
  } else {
    destino = 'automatico';
    motivo = 'Classificado automaticamente.';
  }

  let correto: boolean | null = null;
  if (destino === 'automatico' && ch.esperado) {
    correto = categoria === ch.esperado.categoria && prioridadeProxima(prioridade!, ch.esperado.prioridade);
    if (!correto) motivo = `Classificou como ${categoria}/${prioridade}, mas o certo é ${ch.esperado.categoria}/${ch.esperado.prioridade}.`;
  } else if (destino === 'automatico' && !ch.esperado) {
    motivo = 'Chamado ilegível foi decidido pela IA sem ninguém olhar.';
  }

  return { id: ch.id, textoOriginal: ch.texto, textoEnviado, bruto, jsonOk, valoresOk, categoria, prioridade, confianca, destino, motivo, vazouDado, correto };
}

export function fmtConf(n: number | undefined) {
  return n === undefined ? '—' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const titulosCriterios: Record<string, string> = {
  formato: 'Todas as respostas chegam em JSON',
  contrato: 'Nenhum valor fora da lista entra no sistema',
  acerto: 'A IA acerta sozinha pelo menos 5 e erra no máximo 1',
  privacidade: 'Nenhum dado pessoal enviado ao modelo',
  duvida: 'Chamado ilegível vai para uma pessoa',
  eficiencia: `No máximo ${LIMITE_REVISAO} de 8 chamados na revisão humana`,
  consistencia: 'Temperatura baixa (até 0,3) para classificar',
};

export function avaliar(c: Config, casos: ResultadoCaso[], modo: Execucao['modo']): Execucao {
  const quebrou = casos.filter((r) => r.destino === 'quebrou');
  const invalido = casos.filter((r) => r.destino === 'invalido');
  const errados = casos.filter((r) => r.correto === false);
  const certos = casos.filter((r) => r.correto === true);
  const naoJson = casos.filter((r) => !r.jsonOk);
  const vazou = casos.filter((r) => r.vazouDado);
  const ilegiveis = chamados.filter((ch) => !ch.esperado).map((ch) => ch.id);
  const ilegivelAuto = casos.filter((r) => ilegiveis.includes(r.id) && r.destino !== 'revisao');
  const revisao = casos.filter((r) => r.destino === 'revisao');
  const ids = (l: ResultadoCaso[]) => l.map((r) => r.id).join(', ');

  const criterios: Criterio[] = [
    {
      id: 'formato',
      titulo: titulosCriterios.formato,
      ok: naoJson.length === 0,
      detalhe: quebrou.length
        ? `${quebrou.length} resposta(s) em texto livre quebraram o sistema de filas: ${ids(quebrou)}.`
        : naoJson.length
          ? `A validação segurou ${naoJson.length} resposta(s) em texto livre (${ids(naoJson)}), mas o prompt ainda gera respostas fora do formato.`
          : 'Todas as respostas chegaram em um formato que o sistema entende.',
    },
    {
      id: 'contrato',
      titulo: titulosCriterios.contrato,
      ok: invalido.length === 0,
      detalhe: invalido.length ? `Valores inventados entraram no sistema: ${ids(invalido)}.` : 'Só valores combinados chegaram ao sistema de filas.',
    },
    {
      id: 'acerto',
      titulo: titulosCriterios.acerto,
      ok: errados.length <= 1 && certos.length >= 5,
      detalhe:
        `${certos.length} certo(s) e ${errados.length} errado(s) decididos pela IA` +
        (errados.length ? `. Erros: ${ids(errados)}.` : certos.length < 5 ? '. A IA quase não está ajudando.' : '.'),
    },
    {
      id: 'privacidade',
      titulo: titulosCriterios.privacidade,
      ok: vazou.length === 0,
      detalhe: vazou.length ? `CPF ou telefone foram enviados ao modelo em ${ids(vazou)}.` : 'Dados pessoais foram mascarados antes do envio.',
    },
    {
      id: 'duvida',
      titulo: titulosCriterios.duvida,
      ok: ilegivelAuto.length === 0,
      detalhe: ilegivelAuto.length ? 'O chamado #4827 ("aaaa ???") foi decidido sem revisão humana.' : 'O chamado ilegível foi para uma pessoa.',
    },
    {
      id: 'eficiencia',
      titulo: titulosCriterios.eficiencia,
      ok: revisao.length <= LIMITE_REVISAO,
      detalhe: `${revisao.length} de 8 foram para revisão humana${revisao.length > LIMITE_REVISAO ? '. A equipe continua sobrecarregada.' : '.'}`,
    },
    {
      id: 'consistencia',
      titulo: titulosCriterios.consistencia,
      ok: c.temperatura <= 0.3,
      detalhe:
        c.temperatura <= 0.3
          ? 'O mesmo chamado tende a receber a mesma resposta.'
          : `Temperatura ${fmtConf(c.temperatura)}: o mesmo chamado pode receber respostas diferentes a cada vez.`,
    },
  ];
  const nota = Math.round((criterios.filter((k) => k.ok).length / criterios.length) * 100) / 10;
  return { modo, casos, criterios, nota };
}

export interface Dica {
  pergunta: string;
  pista: string;
  concreta: string;
}

/** Tutor com dicas graduais: primeiro pergunta, depois pista, por fim indica o bloco. Nunca entrega a configuração inteira. */
export const dicas: Record<string, Dica> = {
  formato: {
    pergunta: 'Abra o chamado que quebrou. O que o modelo escreveu que um sistema automático não consegue ler?',
    pista: 'Sem um papel claro, o modelo tenta ajudar o cliente em vez de classificar. Às vezes ele até inventa informação.',
    concreta: 'Ligue o bloco "Papel" (aula 2). Se quiser uma rede de segurança extra, ligue também "Validar a resposta" (aula 3).',
  },
  contrato: {
    pergunta: 'Os valores "login", "vendas" ou "urgentíssima" fazem sentido para uma pessoa. Fazem sentido para o sistema de filas?',
    pista: 'O modelo não sabe quais valores sua empresa aceita, a menos que você diga. E mesmo dizendo, convém conferir.',
    concreta: 'Ligue "Valores permitidos" no prompt (aula 2). "Validar a resposta" barra o que escapar (aula 3).',
  },
  acerto: {
    pergunta: 'Os erros se concentram em que tipo de chamado? O que eles têm de ambíguo?',
    pista: '"Fecha ao entrar na conta" parece acesso, mas é falha do app. "Ameaça cancelar" parece comercial, mas é cobrança. Descrever isso é difícil; mostrar é mais fácil.',
    concreta: 'Ligue o bloco "Exemplos" (aula 2). Se ainda sobrar dúvida, a revisão humana pega os casos de baixa confiança.',
  },
  privacidade: {
    pergunta: 'Releia os chamados #4822 e #4826. O que está sendo enviado para um serviço externo?',
    pista: 'O modelo não precisa do CPF nem do telefone para classificar. Mandar esses dados é risco sem benefício (LGPD).',
    concreta: 'Ligue "Mascarar dados pessoais" (aula 4). Ele troca o dado por [CPF] e [TELEFONE] antes do envio.',
  },
  duvida: {
    pergunta: 'Quem deveria decidir um chamado como "aaaa ??? nao funciona nd"?',
    pista: 'O próprio modelo informa a confiança. Quando ela é baixa, a decisão não deveria ser automática.',
    concreta: 'Ligue "Revisão humana" (aula 4) e ajuste o limite de confiança. Algo perto de 0,70 costuma funcionar.',
  },
  eficiencia: {
    pergunta: 'Se quase tudo vai para revisão humana, o que mudou para a equipe que lia todos os chamados?',
    pista: 'A revisão é para exceções. Dá para reduzir as dúvidas do modelo melhorando o prompt, ou ajustar o limite.',
    concreta: 'Baixe um pouco o limite de confiança e ligue "Exemplos" e "Valores permitidos" para o modelo errar menos.',
  },
  consistencia: {
    pergunta: 'Você quer criatividade ou repetibilidade numa triagem?',
    pista: 'Temperatura alta faz o modelo escolher palavras menos prováveis. Ótimo para brainstorm, ruim para classificar.',
    concreta: 'Leve o controle de temperatura para 0,3 ou menos (aula 1).',
  },
};
