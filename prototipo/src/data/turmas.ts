export interface Turma {
  id: string;
  nome: string;
  disciplina: string;
  semestre: string;
  turno: string;
  codigoConvite: string;
  estudantes: number;
  progressoMedio: number;
  desafiosAtivos: number;
  usoCota: number; // 0..1
  cor: string;
}

export const turmasIniciais: Turma[] = [
  { id: 'es-a', nome: 'Engenharia de Software · Turma A', disciplina: 'Engenharia de Software', semestre: '2026.2', turno: 'Noturno', codigoConvite: 'ESA-7K2Q', estudantes: 28, progressoMedio: 0.62, desafiosAtivos: 1, usoCota: 0.58, cor: '#0E5E57' },
  { id: 'pi-2', nome: 'Projeto Integrador II', disciplina: 'Projeto Integrador', semestre: '2026.2', turno: 'Noturno', codigoConvite: 'PI2-M4XA', estudantes: 34, progressoMedio: 0.41, desafiosAtivos: 2, usoCota: 0.37, cor: '#5B3FD1' },
  { id: 'es-b', nome: 'Engenharia de Software · Turma B', disciplina: 'Engenharia de Software', semestre: '2026.2', turno: 'Matutino', codigoConvite: 'ESB-9P1D', estudantes: 22, progressoMedio: 0.18, desafiosAtivos: 0, usoCota: 0.09, cor: '#B4561F' },
];

export interface DesafioCatalogo {
  id: string;
  titulo: string;
  trilha: string;
  bloom: string;
  duracao: string;
  descricao: string;
}

export const catalogoDesafios: DesafioCatalogo[] = [
  { id: 'triagem-chamados', titulo: 'Triagem automática de chamados de suporte', trilha: 'Trilha 2 · APIs de IA', bloom: 'Aplicar · Analisar', duracao: '≈ 2 h', descricao: 'Classificar chamados em categoria e prioridade com saída JSON validada.' },
  { id: 'faq-rag', titulo: 'Busca semântica no FAQ da biblioteca', trilha: 'Trilha 3 · RAG', bloom: 'Aplicar', duracao: '≈ 3 h', descricao: 'Responder dúvidas citando a fonte, sem inventar regras que não estão no FAQ.' },
  { id: 'agente-agenda', titulo: 'Agente que agenda monitorias', trilha: 'Trilha 4 · Agentes', bloom: 'Analisar · Avaliar', duracao: '≈ 3 h', descricao: 'Usar ferramentas de calendário com confirmação humana antes de agendar.' },
  { id: 'avaliar-resumos', titulo: 'Avaliar resumos gerados por IA', trilha: 'Trilha 5 · Avaliação', bloom: 'Avaliar', duracao: '≈ 2 h', descricao: 'Montar um conjunto de teste e uma rubrica para comparar dois prompts.' },
  { id: 'vies-curriculos', titulo: 'Viés em triagem de currículos', trilha: 'Módulo transversal · Ética', bloom: 'Avaliar', duracao: '≈ 1 h 30', descricao: 'Investigar e documentar vieses de um classificador e propor mitigação.' },
];

export type StatusAluno = 'concluido' | 'andamento' | 'atrasado' | 'nao-iniciado';

export interface AlunoPainel {
  id: string;
  nome: string;
  progresso: number; // 0..1
  status: StatusAluno;
  etapa: string;
  ultimaAtividade: string;
  dicas: number;
  tokens: number;
}

export const alunosPainel: AlunoPainel[] = [
  { id: 'a1', nome: 'Lucas Andrade', progresso: 0.75, status: 'andamento', etapa: 'Diário de decisões', ultimaAtividade: 'hoje, 21:58', dicas: 3, tokens: 31240 },
  { id: 'a2', nome: 'Ana Beatriz Rocha', progresso: 1, status: 'concluido', etapa: 'Entregue', ultimaAtividade: 'ontem, 19:20', dicas: 1, tokens: 18400 },
  { id: 'a3', nome: 'Caio Menezes', progresso: 0.25, status: 'atrasado', etapa: 'Especificação', ultimaAtividade: 'há 6 dias', dicas: 0, tokens: 2100 },
  { id: 'a4', nome: 'Daniela Souza', progresso: 0.5, status: 'andamento', etapa: 'Implementação', ultimaAtividade: 'hoje, 18:05', dicas: 7, tokens: 46020 },
  { id: 'a5', nome: 'Eduardo Lima', progresso: 1, status: 'concluido', etapa: 'Entregue', ultimaAtividade: 'há 2 dias', dicas: 2, tokens: 22950 },
  { id: 'a6', nome: 'Fernanda Carvalho', progresso: 0.5, status: 'andamento', etapa: 'Implementação', ultimaAtividade: 'hoje, 20:41', dicas: 2, tokens: 19800 },
  { id: 'a7', nome: 'Gabriel Nunes', progresso: 0, status: 'nao-iniciado', etapa: '—', ultimaAtividade: 'há 9 dias', dicas: 0, tokens: 0 },
  { id: 'a8', nome: 'Helena Prado', progresso: 0.75, status: 'andamento', etapa: 'Resultado', ultimaAtividade: 'ontem, 22:10', dicas: 4, tokens: 27300 },
  { id: 'a9', nome: 'Igor Batista', progresso: 0.5, status: 'andamento', etapa: 'Implementação', ultimaAtividade: 'hoje, 14:32', dicas: 9, tokens: 38900 },
  { id: 'a10', nome: 'Júlia Ferreira', progresso: 1, status: 'concluido', etapa: 'Entregue', ultimaAtividade: 'há 3 dias', dicas: 0, tokens: 15600 },
  { id: 'a11', nome: 'Kauã Ribeiro', progresso: 0.25, status: 'andamento', etapa: 'Especificação', ultimaAtividade: 'ontem, 23:02', dicas: 1, tokens: 4300 },
  { id: 'a12', nome: 'Larissa Moura', progresso: 0.75, status: 'andamento', etapa: 'Diário de decisões', ultimaAtividade: 'hoje, 17:15', dicas: 3, tokens: 24700 },
];

export const resumoTurma = {
  totalEstudantes: 28,
  entregues: 9,
  emAndamento: 13,
  atrasados: 3,
  naoIniciados: 3,
};

export const conceitosErro = [
  { conceito: 'Validação da saída do modelo', taxa: 0.64, alunos: 18 },
  { conceito: 'Tratamento de alucinação', taxa: 0.48, alunos: 13 },
  { conceito: 'Exemplos no prompt (few-shot)', taxa: 0.39, alunos: 11 },
  { conceito: 'Dados pessoais no prompt', taxa: 0.29, alunos: 8 },
  { conceito: 'Controle de custo em tokens', taxa: 0.21, alunos: 6 },
];

export const alunosAtencao = [
  { nome: 'Caio Menezes', motivo: 'Sem atividade há 6 dias e especificação incompleta', tipo: 'inatividade' as const },
  { nome: 'Daniela Souza', motivo: 'Usou 92% do limite individual de tokens', tipo: 'cota' as const },
  { nome: 'Igor Batista', motivo: 'Pediu 9 dicas, 5 delas no nível 3', tipo: 'dependencia' as const },
  { nome: 'Gabriel Nunes', motivo: 'Ainda não iniciou o desafio; prazo em 9 dias', tipo: 'inatividade' as const },
];

export const cotaInicial = {
  periodo: 'Outubro de 2026',
  limiteTurma: 1_500_000,
  limitePorEstudante: 50_000,
  alerta: 0.8,
  usado: 871_400,
};

// Uso diário (tokens) da turma em outubro, até o dia 22.
export const usoDiario = [
  18200, 22400, 9800, 4100, 31800, 36500, 29400, 41200, 38900, 12100, 6400, 44800, 52100, 47300,
  39800, 58200, 16900, 8700, 61400, 66800, 72300, 51700,
].map((tokens, i) => ({ dia: i + 1, tokens }));

export const maioresConsumos = [
  { nome: 'Daniela Souza', tokens: 46020 },
  { nome: 'Igor Batista', tokens: 38900 },
  { nome: 'Lucas Andrade', tokens: 31240 },
  { nome: 'Helena Prado', tokens: 27300 },
  { nome: 'Larissa Moura', tokens: 24700 },
];
