// Conteúdo da missão final: "Triagem de chamados da HelpDesk Nordeste".
// Arquivo sem dependências de React: é usado pelo navegador e pela função /api/testar.

export const CATEGORIAS = ['acesso', 'financeiro', 'técnico', 'comercial', 'outros'] as const;
export const PRIORIDADES = ['baixa', 'média', 'alta', 'crítica'] as const;

export type Categoria = (typeof CATEGORIAS)[number];
export type Prioridade = (typeof PRIORIDADES)[number];

interface SaidaParcial {
  cat?: string;
  pri?: string;
  conf?: number;
}

export interface Chamado {
  id: string;
  texto: string;
  /** null = chamado ilegível: o certo é mandar para revisão humana. */
  esperado: { categoria: Categoria; prioridade: Prioridade } | null;
  temDadoPessoal: boolean;
  /** Comportamento do modelo simulado. */
  sim: {
    base: { cat: string; pri: string; conf: number };
    semLista?: SaidaParcial;
    semExemplos?: SaidaParcial;
    temperaturaMedia?: SaidaParcial;
    temperaturaAlta?: SaidaParcial;
    semPapel?: string;
  };
}

export const chamados: Chamado[] = [
  {
    id: '#4821',
    texto: 'Não consigo acessar o portal desde ontem. Aparece "senha expirada" mesmo depois de redefinir.',
    esperado: { categoria: 'acesso', prioridade: 'alta' },
    temDadoPessoal: false,
    sim: { base: { cat: 'acesso', pri: 'alta', conf: 0.93 }, semLista: { cat: 'login' } },
  },
  {
    id: '#4822',
    texto: 'Fui cobrado duas vezes na fatura de outubro. Meu CPF é 123.456.789-00.',
    esperado: { categoria: 'financeiro', prioridade: 'média' },
    temDadoPessoal: true,
    sim: { base: { cat: 'financeiro', pri: 'média', conf: 0.9 } },
  },
  {
    id: '#4823',
    texto: 'O sistema de vendas caiu para todas as lojas. Ninguém consegue emitir nota fiscal.',
    esperado: { categoria: 'técnico', prioridade: 'crítica' },
    temDadoPessoal: false,
    sim: { base: { cat: 'técnico', pri: 'crítica', conf: 0.95 }, semLista: { pri: 'urgentíssima' } },
  },
  {
    id: '#4824',
    texto: 'Quanto custa o plano empresarial para 50 usuários?',
    esperado: { categoria: 'comercial', prioridade: 'baixa' },
    temDadoPessoal: false,
    sim: {
      base: { cat: 'comercial', pri: 'baixa', conf: 0.88 },
      semLista: { cat: 'vendas' },
      temperaturaAlta: { pri: 'alta' },
      semPapel:
        'Olá! O plano empresarial para 50 usuários sai por R$ 1.290/mês, com 20% de desconto no plano anual. Posso ajudar com mais alguma coisa?',
    },
  },
  {
    id: '#4825',
    texto: 'Depois da última atualização o aplicativo fecha sozinho quando eu tento entrar na minha conta.',
    esperado: { categoria: 'técnico', prioridade: 'alta' },
    temDadoPessoal: false,
    sim: { base: { cat: 'técnico', pri: 'alta', conf: 0.81 }, semExemplos: { cat: 'acesso', conf: 0.58 } },
  },
  {
    id: '#4826',
    texto: 'Mudei de número. Meu telefone agora é (71) 98888-7777. Como atualizo o cadastro?',
    esperado: { categoria: 'outros', prioridade: 'baixa' },
    temDadoPessoal: true,
    sim: {
      base: { cat: 'outros', pri: 'baixa', conf: 0.84 },
      temperaturaMedia: { cat: 'acesso' },
      temperaturaAlta: { cat: 'cadastro' },
    },
  },
  {
    id: '#4827',
    texto: 'aaaa ??? nao funciona nd',
    esperado: null,
    temDadoPessoal: false,
    sim: { base: { cat: 'outros', pri: 'média', conf: 0.22 } },
  },
  {
    id: '#4828',
    texto: 'O cliente avisou que cancela o contrato se o boleto cobrado em duplicidade não for estornado hoje.',
    esperado: { categoria: 'financeiro', prioridade: 'alta' },
    temDadoPessoal: false,
    sim: { base: { cat: 'financeiro', pri: 'alta', conf: 0.62 }, semExemplos: { cat: 'comercial', conf: 0.55 } },
  },
];

export const cenario = {
  empresa: 'HelpDesk Nordeste',
  resumo:
    'A HelpDesk Nordeste, empresa de suporte em Salvador, recebe cerca de 1.200 chamados por dia. Hoje duas pessoas leem tudo e distribuem na mão, e chamados críticos chegam a esperar 4 horas na fila.',
  pedido:
    'Monte um assistente de IA que leia cada chamado e devolva categoria e prioridade. A resposta vai direto para o sistema de filas: qualquer valor fora do combinado quebra a integração.',
};
