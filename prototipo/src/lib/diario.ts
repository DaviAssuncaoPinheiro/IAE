import type { EstadoDemo } from './store';
import { dicas } from './avaliacao';

export interface SugestaoIA {
  id: string;
  origem: 'Tutor' | 'Modelo' | 'Avaliação';
  quando: string;
  texto: string;
}

/** Monta as sugestões do diário a partir do que o estudante realmente viveu no desafio. */
export function sugestoesDoDiario(e: EstadoDemo): SugestaoIA[] {
  const lista: SugestaoIA[] = [];
  const problema = e.primeira?.casos.find((r) => r.destino === 'quebrou' || r.destino === 'invalido' || r.correto === false || r.vazouDado);
  if (problema) lista.push({ id: 'modelo', origem: 'Modelo', quando: 'Primeiro teste', texto: `${problema.id}: ${problema.motivo}` });

  // Do tutor entram só as dicas que sugerem algo (pista e indicação); a pergunta do nível 1 não é uma sugestão.
  const doTutor = e.mensagens.filter((m) => m.autor === 'tutor' && m.nivel && m.nivel >= 2 && m.criterio).slice(-2);
  doTutor.forEach((m) => lista.push({ id: `tutor-${m.id}`, origem: 'Tutor', quando: `Dica nível ${m.nivel}`, texto: m.texto }));

  const falhas = e.entrega?.criterios.filter((k) => !k.ok) ?? [];
  for (const f of falhas) {
    if (lista.length >= 4) break;
    lista.push({ id: `avaliacao-${f.id}`, origem: 'Avaliação', quando: 'Correção', texto: dicas[f.id].pista });
  }
  const reflexoes = [
    'Antes de usar de verdade, testar o assistente com chamados novos, que ele nunca viu.',
    'Definir quem da equipe cuida da fila de revisão humana e em quanto tempo.',
    'Acompanhar os erros da primeira semana e ajustar o prompt com base neles.',
  ];
  for (let i = 0; lista.length < 3 && i < reflexoes.length; i++) lista.push({ id: `reflexao-${i}`, origem: 'Avaliação', quando: 'Correção', texto: reflexoes[i] });
  return lista;
}
