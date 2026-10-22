export type Perfil = 'estudante' | 'professor' | 'monitor';

export interface Usuario {
  id: string;
  nome: string;
  primeiroNome: string;
  email: string;
  perfil: Perfil;
  descricao: string;
  iniciais: string;
}

export const usuarios: Record<Perfil, Usuario> = {
  estudante: {
    id: 'u-lucas',
    nome: 'Lucas Andrade',
    primeiroNome: 'Lucas',
    email: 'lucas.andrade@aluno.agentlab.edu.br',
    perfil: 'estudante',
    descricao: '6º período · Análise e Desenvolvimento de Sistemas',
    iniciais: 'LA',
  },
  professor: {
    id: 'u-marcia',
    nome: 'Profa. Márcia Lopes',
    primeiroNome: 'Márcia',
    email: 'marcia.lopes@agentlab.edu.br',
    perfil: 'professor',
    descricao: 'Engenharia de Software · Projeto Integrador',
    iniciais: 'ML',
  },
  monitor: {
    id: 'u-bianca',
    nome: 'Bianca Torres',
    primeiroNome: 'Bianca',
    email: 'bianca.torres@aluno.agentlab.edu.br',
    perfil: 'monitor',
    descricao: 'Monitora · 8º período',
    iniciais: 'BT',
  },
};

export const rotuloPerfil: Record<Perfil, string> = {
  estudante: 'Estudante',
  professor: 'Professor',
  monitor: 'Monitor',
};
