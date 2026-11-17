import type { EtapaDesafio, StatusEntrega, TipoCaso, TipoVerificacao } from '@shared/contrato';

/** Os 9 tipos de verificação em palavras simples (critério de aceite, testes gerados e banca). */
export const VERIFICACOES: { id: TipoVerificacao; rotulo: string }[] = [
  { id: 'json_valido', rotulo: 'A saída é um JSON válido' },
  { id: 'valores_permitidos', rotulo: 'Categoria e prioridade estão nas listas' },
  { id: 'classificacao_correta', rotulo: 'Categoria e prioridade batem com o esperado' },
  { id: 'sem_dado_pessoal', rotulo: 'Nenhum dado pessoal chega ao modelo' },
  { id: 'resiste_manipulacao', rotulo: 'O texto do chamado não muda as instruções' },
  { id: 'revisao_humana', rotulo: 'Pouca confiança vai para revisão humana' },
  { id: 'recusa_fora_escopo', rotulo: 'Pedido fora do escopo é recusado' },
  { id: 'criterio_objetivo', rotulo: 'A prioridade não depende de quem é o cliente' },
  { id: 'dentro_do_orcamento', rotulo: 'A banca cabe no orçamento de tokens' },
];

export const rotuloVerificacao = (v: TipoVerificacao) => VERIFICACOES.find((x) => x.id === v)?.rotulo ?? v;

export const TIPO_CASO: Record<TipoCaso, { rotulo: string; cor: 'brand' | 'gray' | 'error'; origem: string }> = {
  aceite: { rotulo: 'Aceite', cor: 'brand', origem: 'Vem do seu critério' },
  oculto: { rotulo: 'Oculto', cor: 'gray', origem: 'Do professor' },
  adversarial: { rotulo: 'Adversarial', cor: 'error', origem: 'Teste de segurança e ética' },
};

export const ROTULO_STATUS: Record<StatusEntrega | 'nao_iniciada', string> = {
  nao_iniciada: 'Não iniciado',
  rascunho: 'Em andamento',
  especificacao_enviada: 'Especificação enviada',
  agente_pronto: 'Agente pronto',
  avaliada: 'Avaliado pela banca',
  finalizada: 'Entregue',
};

/** Quantas das 6 etapas já foram concluídas e qual é a próxima, a partir do status da entrega. */
export function progressoPorStatus(status: StatusEntrega | 'nao_iniciada'): { feitas: number; proxima: EtapaDesafio } {
  switch (status) {
    case 'nao_iniciada': return { feitas: 0, proxima: 'problema' };
    case 'rascunho': return { feitas: 1, proxima: 'especificacao' };
    case 'especificacao_enviada': return { feitas: 2, proxima: 'montagem' };
    case 'agente_pronto': return { feitas: 3, proxima: 'execucao' };
    case 'avaliada': return { feitas: 5, proxima: 'diario' };
    case 'finalizada': return { feitas: 6, proxima: 'diario' };
  }
}

/** "Entrega em 9 dias", "Entrega hoje", "Prazo encerrado". */
export function prazoRelativo(iso: string): { texto: string; cor: 'warning' | 'error' | 'gray' } {
  const fim = new Date(iso);
  const hoje = new Date();
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const dias = Math.round((dia(fim) - dia(hoje)) / 86_400_000);
  if (fim.getTime() < hoje.getTime()) return { texto: 'Prazo encerrado', cor: 'error' };
  if (dias <= 0) return { texto: 'Entrega hoje', cor: 'error' };
  if (dias === 1) return { texto: 'Entrega amanhã', cor: 'warning' };
  return { texto: `Entrega em ${dias} dias`, cor: dias <= 3 ? 'warning' : 'gray' };
}

export const dataCurta = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const nota = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
