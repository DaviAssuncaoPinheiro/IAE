// Modelo simulado: responde de forma determinística conforme os blocos ligados.
// Imita falhas reais de modelos de linguagem (conversar em vez de classificar, inventar valores,
// confundir categorias parecidas, variar com temperatura alta) para que o aluno aprenda testando.
import { chamados, type Chamado } from '../conteudo/missao';
import { avaliar, avaliarCaso, type Execucao } from './avaliacao';
import { mascarar, type Config } from './montagem';

export function respostaSimulada(c: Config, ch: Chamado): string {
  if (!c.tarefa) {
    return 'Olá! Sinto muito pelo transtorno. Estou aqui para ajudar. Pode me contar mais detalhes do que aconteceu?';
  }
  if (!c.papel && ch.sim.semPapel) return ch.sim.semPapel;

  let { cat, pri, conf } = ch.sim.base;
  const aplicar = (p?: { cat?: string; pri?: string; conf?: number }) => {
    if (!p) return;
    if (p.cat !== undefined) cat = p.cat;
    if (p.pri !== undefined) pri = p.pri;
    if (p.conf !== undefined) conf = p.conf;
  };
  if (!c.exemplos) aplicar(ch.sim.semExemplos);
  if (!c.lista) aplicar(ch.sim.semLista);
  if (c.temperatura > 0.6) aplicar(ch.sim.temperaturaAlta ?? ch.sim.temperaturaMedia);
  else if (c.temperatura > 0.3) aplicar(ch.sim.temperaturaMedia);

  if (!c.formato) {
    return `Esse chamado parece ser da categoria ${cat}, com prioridade ${pri}. Recomendo encaminhar para a equipe responsável.`;
  }
  return JSON.stringify({ categoria: cat, prioridade: pri, confianca: conf });
}

export function simular(c: Config): Execucao {
  const casos = chamados.map((ch) => {
    const enviado = c.mascarar ? mascarar(ch.texto) : ch.texto;
    return avaliarCaso(c, ch, enviado, respostaSimulada(c, ch));
  });
  return avaliar(c, casos, 'simulador');
}
