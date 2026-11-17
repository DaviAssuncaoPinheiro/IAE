/** Revisão do agente antes de rodar (M4). Módulo puro. */
import type { Bloco, Especificacao, IdBloco, ProblemaAgente, ValidacaoAgente } from '../../shared/contrato.ts';
import { NOME_BLOCO, lerConfig } from './agente.ts';

export function validarAgente(blocos: Bloco[], especificacao: Especificacao | null): ValidacaoAgente {
  const problemas: ProblemaAgente[] = [];
  const contagem = new Map<IdBloco, number>();
  for (const b of blocos) contagem.set(b.tipo, (contagem.get(b.tipo) ?? 0) + 1);

  if (!contagem.get('instrucoes')) {
    problemas.push({ blocoTipo: 'instrucoes', gravidade: 'erro', texto: 'Falta o bloco Instruções. Sem ele o modelo não sabe qual é a tarefa.' });
  }
  if (!contagem.get('modelo')) {
    problemas.push({ blocoTipo: 'modelo', gravidade: 'erro', texto: 'Falta o bloco Modelo. Escolha qual modelo vai responder aos chamados.' });
  }
  for (const [tipo, n] of contagem) {
    if (n > 1) {
      problemas.push({ blocoTipo: tipo, gravidade: 'erro', texto: `Há ${n} blocos ${NOME_BLOCO[tipo]}. Deixe só um e junte as configurações nele.` });
    }
  }

  const cfg = lerConfig(blocos);
  if (cfg.instrucoes && cfg.instrucoes.formatoSaida === 'livre' && especificacao && /json/i.test(especificacao.saidas)) {
    problemas.push({ blocoTipo: 'instrucoes', gravidade: 'aviso', texto: 'Sua especificação pede JSON nas saídas, mas o bloco Instruções está com resposta em texto livre.' });
  }
  if (!cfg.protecoes) {
    problemas.push({ blocoTipo: 'protecoes', gravidade: 'aviso', texto: 'O agente não tem o bloco Proteções. Dados pessoais e textos maliciosos passam direto para o modelo.' });
  }
  if (cfg.ferramentas && cfg.ferramentas.habilitadas.length === 0) {
    problemas.push({ blocoTipo: 'ferramentas', gravidade: 'aviso', texto: 'O bloco Ferramentas está sem nenhuma ferramenta escolhida.' });
  }
  if (cfg.conhecimento && cfg.conhecimento.documentos.length === 0) {
    problemas.push({ blocoTipo: 'conhecimento', gravidade: 'aviso', texto: 'O bloco Conhecimento está sem nenhum documento escolhido.' });
  }
  if (cfg.modelo && cfg.modelo.temperatura > 0.6) {
    problemas.push({ blocoTipo: 'modelo', gravidade: 'aviso', texto: 'A temperatura está alta. Para classificar, respostas que variam muito podem atrapalhar.' });
  }
  if (cfg.etapas && cfg.etapas.passos.filter((p) => p.trim()).length === 0) {
    problemas.push({ blocoTipo: 'etapas', gravidade: 'aviso', texto: 'O bloco Etapas está vazio. Escreva os passos do raciocínio do agente.' });
  } else if (cfg.etapas && cfg.etapas.passos.some((p) => !p.trim())) {
    problemas.push({ blocoTipo: 'etapas', gravidade: 'aviso', texto: 'Há etapas em branco. Escreva cada passo ou apague os vazios.' });
  }
  if (cfg.instrucoes && cfg.instrucoes.papel.trim().length < 10) {
    problemas.push({ blocoTipo: 'instrucoes', gravidade: 'aviso', texto: 'O papel do agente está vazio ou curto demais. Diga quem ele é e o que deve entregar.' });
  }

  return { podeRodar: !problemas.some((p) => p.gravidade === 'erro'), problemas };
}
