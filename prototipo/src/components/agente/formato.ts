/** Reais com 2 a 4 casas: custos de uma execução costumam ser frações de centavo. */
export const reais = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: n > 0 && n < 0.1 ? 4 : 2 });

export const tempo = (ms: number) => (ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} s`);

export const tokens = (n: number) => `${n.toLocaleString('pt-BR')} ${n === 1 ? 'token' : 'tokens'}`;

export const nota = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
