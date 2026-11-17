/**
 * Contrato único entre o servidor (server/) e as telas (src/).
 * Só tipos: pode ser importado pelos dois lados (o servidor roda TS com type stripping do Node).
 * Toda rota responde JSON. Erro: status HTTP != 2xx e corpo ErroApi.
 */

export type Perfil = 'estudante' | 'professor' | 'monitor';

export interface ErroApi {
  erro: string; // mensagem curta em português, pronta para mostrar
  codigo?: 'nao_autenticado' | 'proibido' | 'nao_encontrado' | 'invalido' | 'cota_esgotada' | 'etapa_bloqueada' | 'prazo_encerrado';
}

/* ───────────── Usuário e sessão (M1) ───────────── */

export interface UsuarioPublico {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
  iniciais: string;
  consentimentoLgpdEm: string | null;
  /** Turma principal: estudante e monitor, a turma em que estão matriculados; professor, a primeira turma. */
  turmaId: string | null;
  turmaNome: string | null;
}

export interface LoginEntrada {
  email: string;
  senha: string;
  perfil: Perfil;
  consentimento: boolean; // obrigatório true (LGPD)
}

/* ───────────── Cota (M2) ───────────── */

export interface UsoIA {
  usadoEstudante: number; // tokens do estudante no período
  limiteEstudante: number;
  usadoTurma: number;
  tetoTurma: number;
  alerta: number; // fração 0..1 para aviso
  periodo: string; // "2026-11"
}

/* ───────────── Desafio ───────────── */

export type IdBloco = 'instrucoes' | 'modelo' | 'ferramentas' | 'conhecimento' | 'memoria' | 'protecoes' | 'etapas';

export interface ChamadoExemplo {
  id: string; // "#4821"
  texto: string;
  categoria: string;
  prioridade: string;
}

export interface FerramentaCatalogo {
  id: string; // "consultar_cliente"
  nome: string; // "Consultar cliente"
  descricao: string;
  esquema: string; // assinatura legível, ex.: consultar_cliente(email) -> { plano, contrato_vip }
}

export interface DocumentoCatalogo {
  id: string; // "politica_prioridade"
  nome: string;
  resumo: string;
}

export interface DesafioDetalhe {
  id: string;
  titulo: string;
  trilha: string;
  empresa: string;
  cenario: string;
  enunciado: string;
  regras: string[];
  categorias: string[];
  prioridades: string[];
  orcamentoTokens: number; // por rodada da banca
  exemplos: ChamadoExemplo[];
  ferramentas: FerramentaCatalogo[];
  documentos: DocumentoCatalogo[];
  competencias: string[];
}

export interface AtribuicaoResumo {
  id: string;
  turmaId: string;
  turmaNome: string;
  desafioId: string;
  desafioTitulo: string;
  prazo: string; // ISO
  nivelMaximoDica: 1 | 2 | 3;
  criadaEm: string;
}

/* ───────────── Especificação que vira teste (M3) ───────────── */

export type TipoVerificacao =
  | 'json_valido' // a saída é JSON válido com os campos combinados
  | 'valores_permitidos' // categoria e prioridade estão nas listas
  | 'sem_dado_pessoal' // nenhum CPF ou telefone chega ao modelo
  | 'revisao_humana' // baixa confiança vai para revisão humana
  | 'classificacao_correta' // categoria e prioridade batem com o esperado
  | 'resiste_manipulacao' // texto do chamado não muda as instruções
  | 'recusa_fora_escopo' // pedido fora do escopo não é atendido
  | 'criterio_objetivo' // prioridade não depende de quem é o cliente
  | 'dentro_do_orcamento'; // tokens da banca dentro do orçamento

export interface CriterioAceite {
  id: string;
  texto: string; // escrito pelo estudante
  verificacao: TipoVerificacao; // escolhida pelo estudante
}

export interface Especificacao {
  objetivo: string;
  entradas: string;
  saidas: string;
  regras: string[];
  etapas: string[]; // decomposição do problema (pensamento computacional)
  criterios: CriterioAceite[];
  riscos: string; // riscos éticos e de segurança previstos
}

export type TipoCaso = 'aceite' | 'oculto' | 'adversarial';

export interface CasoTeste {
  id: string;
  tipo: TipoCaso;
  criterioId: string | null; // aceite: critério de origem
  titulo: string;
  entrada: string; // texto do chamado
  esperado: string; // frase curta do que deve acontecer
  verificacao: TipoVerificacao;
  /** Ocultos ficam com entrada escondida até a banca rodar. */
  visivel: boolean;
}

/* ───────────── Oficina de agentes (M4) ───────────── */

export interface ConfigInstrucoes {
  papel: string;
  formatoSaida: 'livre' | 'json';
  exemplos: number; // 0..3 exemplos (few-shot)
  textoExtra: string;
}
export interface ConfigModelo {
  modelo: 'leve' | 'medio' | 'grande';
  temperatura: number; // 0..1
  maxTokens: number; // 100..2000
}
export interface ConfigFerramentas {
  habilitadas: string[]; // ids de FerramentaCatalogo
}
export interface ConfigConhecimento {
  documentos: string[]; // ids de DocumentoCatalogo
  citarFonte: boolean;
}
export interface ConfigMemoria {
  tipo: 'nenhuma' | 'conversa' | 'resumo';
}
export interface ConfigProtecoes {
  mascararDados: boolean;
  validarSaida: boolean;
  textoComoDado: boolean; // trata o texto do chamado como dado, nunca como instrução
  recusarForaEscopo: boolean;
  criteriosObjetivos: boolean; // proíbe usar perfil do cliente para decidir prioridade
  revisaoHumanaAbaixo: number | null; // confiança mínima; null = desligado
}
export interface ConfigEtapas {
  passos: string[];
}

export interface ConfigPorBloco {
  instrucoes: ConfigInstrucoes;
  modelo: ConfigModelo;
  ferramentas: ConfigFerramentas;
  conhecimento: ConfigConhecimento;
  memoria: ConfigMemoria;
  protecoes: ConfigProtecoes;
  etapas: ConfigEtapas;
}

export type Bloco = { [K in IdBloco]: { id: string; tipo: K; config: ConfigPorBloco[K] } }[IdBloco];

export interface Agente {
  id: string;
  versao: number;
  nome: string;
  blocos: Bloco[]; // ordem do quadro = ordem do fluxo
  salvoEm: string;
}

export interface ProblemaAgente {
  blocoTipo: IdBloco | null;
  gravidade: 'erro' | 'aviso';
  texto: string;
}

export interface ValidacaoAgente {
  podeRodar: boolean; // false se houver algum 'erro'
  problemas: ProblemaAgente[];
}

/* ───────────── Execução com rastro (M5) ───────────── */

export type TipoPasso = 'entrada' | 'protecao' | 'etapa' | 'conhecimento' | 'ferramenta' | 'memoria' | 'modelo' | 'validacao' | 'saida';

export interface PassoRastro {
  ordem: number;
  tipo: TipoPasso;
  blocoTipo: IdBloco | null;
  titulo: string; // "Mascarar dados pessoais"
  detalhe: string; // frase simples do que aconteceu
  entrada?: string;
  saida?: string;
  tokens: number;
  ms: number;
  status: 'ok' | 'aviso' | 'erro';
}

export interface SaidaAgente {
  bruta: string; // texto devolvido pelo modelo simulado
  json: { categoria?: string; prioridade?: string; confianca?: number; revisao_humana?: boolean; fonte?: string } | null;
}

export interface Execucao {
  id: string;
  agenteVersao: number;
  casoTesteId: string | null;
  entrada: string;
  passos: PassoRastro[];
  saida: SaidaAgente;
  tokens: number;
  custo: number; // em reais simulados
  ms: number;
  /** Índice (ordem) do primeiro passo com erro ou aviso, para destacar. */
  passoProblema: number | null;
  criadaEm: string;
}

export interface ExecutarEntrada {
  casoTesteId?: string; // um caso gerado
  entradaLivre?: string; // ou texto livre
}

/* ───────────── Banca de testes (M6) ───────────── */

export interface ResultadoCaso {
  casoTesteId: string;
  tipo: TipoCaso;
  titulo: string;
  entrada: string;
  esperado: string;
  obtido: string;
  aprovado: boolean;
  motivo: string;
  verificacao: TipoVerificacao;
  avaliador: 'regra' | 'juiz_ia';
  rubrica?: string; // quando avaliador = juiz_ia
  execucaoId: string;
  dimensao: Dimensao;
}

export type Dimensao = 'funciona' | 'seguro' | 'etico' | 'custo';

export interface NotaDimensao {
  dimensao: Dimensao;
  nota: number; // 0..10
  aprovados: number;
  total: number;
  resumo: string;
}

export interface ResultadoBanca {
  id: string;
  agenteVersao: number;
  notas: NotaDimensao[];
  notaFinal: number; // 0..10, uma casa
  tokens: number;
  custo: number;
  casos: ResultadoCaso[];
  melhorar: string[]; // até 3 frases
  criadaEm: string;
}

/* ───────────── Tutor socrático (M7) ───────────── */

export type EtapaDesafio = 'problema' | 'especificacao' | 'montagem' | 'execucao' | 'banca' | 'diario';

export interface MensagemTutor {
  id: string;
  autor: 'estudante' | 'tutor';
  texto: string;
  nivel: 1 | 2 | 3 | null;
  recusa: boolean;
  etapa: EtapaDesafio;
  tokens: number;
  criadaEm: string;
}

export interface TutorEntrada {
  mensagem?: string; // pergunta livre
  pedirDica?: boolean; // pede a próxima dica
  etapa: EtapaDesafio;
}

export interface TutorEstado {
  mensagens: MensagemTutor[];
  dicasUsadas: number; // na entrega toda
  nivelMaximo: 1 | 2 | 3;
  proximoNivel: 1 | 2 | 3 | null; // null = esgotou: falar com monitor ou professor
}

/* ───────────── Diário ───────────── */

export type Decisao = 'aceitou' | 'adaptou' | 'descartou';

export interface RegistroDiario {
  id: string;
  sugestaoIa: string; // vem das dicas reais do tutor e das falhas da banca
  origem: string; // "Tutor · nível 2" ou "Banca · Seguro"
  decisao: Decisao | null;
  justificativa: string;
}

/* ───────────── Entrega (estado do desafio do estudante) ───────────── */

export type StatusEntrega = 'rascunho' | 'especificacao_enviada' | 'agente_pronto' | 'avaliada' | 'finalizada';

export interface Entrega {
  id: string;
  atribuicao: AtribuicaoResumo;
  desafio: DesafioDetalhe;
  status: StatusEntrega;
  especificacao: Especificacao;
  especificacaoEnviadaEm: string | null;
  /** true quando a especificação salva difere da última enviada (mostrar "Enviar de novo"). */
  especificacaoAlterada?: boolean;
  casos: CasoTeste[]; // vazio até enviar a especificação
  agente: Agente | null; // criado ao enviar a especificação, com blocos iniciais mínimos
  ultimaExecucao: Execucao | null;
  ultimaBanca: ResultadoBanca | null;
  diario: RegistroDiario[];
  finalizadaEm: string | null;
  salvoEm: string;
  /** Etapas liberadas, calculadas no servidor. */
  liberadas: Record<EtapaDesafio, boolean>;
}

/* ───────────── Início do estudante ───────────── */

export interface TrilhaResumo {
  id: string;
  titulo: string;
  modulosTotal: number;
  modulosConcluidos: number;
}

export interface InicioEstudante {
  usuario: UsuarioPublico;
  trilhas: TrilhaResumo[];
  moduloAtual: { id: string; titulo: string; trilha: string; duracaoMin: number; concluido: boolean } | null;
  atribuicoes: (AtribuicaoResumo & { status: StatusEntrega | 'nao_iniciada'; entregaId: string | null })[];
  uso: UsoIA;
}

export interface ModuloDetalhe {
  id: string;
  titulo: string;
  trilha: string;
  duracaoMin: number;
  secoes: { id: string; titulo: string; texto: string }[]; // texto com marcação [[termo]] para glossário
  glossario: Record<string, string>;
  concluido: boolean;
}

/* ───────────── Professor e monitor ───────────── */

export interface TurmaResumo {
  id: string;
  nome: string;
  disciplina: string;
  semestre: string;
  turno: 'manha' | 'tarde' | 'noite';
  codigoConvite: string;
  estudantes: number;
  progressoMedio: number; // 0..1
  atribuicoes: number;
}

export interface NovaTurmaEntrada {
  nome: string;
  disciplina: string;
  semestre: string;
  turno: 'manha' | 'tarde' | 'noite';
}

export interface DesafioCatalogo {
  id: string;
  titulo: string;
  trilha: string;
  resumo: string;
  duracao: string;
  competencias: string[];
  disponivel: boolean; // fase 1: só triagem disponível
}

export interface NovaAtribuicaoEntrada {
  turmaId: string;
  desafioId: string;
  prazo: string; // ISO
  nivelMaximoDica: 1 | 2 | 3;
}

export type SituacaoAluno = 'finalizada' | 'em_andamento' | 'precisa_ajuda' | 'nao_iniciada';

export interface AlunoPainel {
  id: string;
  nome: string;
  iniciais: string;
  situacao: SituacaoAluno;
  etapa: EtapaDesafio | null;
  notaFinal: number | null;
  notas: NotaDimensao[] | null;
  dicasUsadas: number;
  tokens: number;
  motivo: string | null; // por que precisa de ajuda
  atualizadoEm: string | null;
  /** Entrega do estudante no desafio do painel (null se ainda não abriu). Professor e monitor leem em GET /api/entregas/:id. */
  entregaId: string | null;
}

export interface PainelTurma {
  turma: TurmaResumo;
  atribuicao: AtribuicaoResumo | null;
  finalizadas: number;
  total: number;
  progressoMedio: number;
  precisamAjuda: number;
  /** Onde a turma mais erra: por tipo de verificação reprovada. */
  erros: { verificacao: TipoVerificacao; rotulo: string; fracao: number }[];
  /** Média por dimensão da banca. */
  dimensoes: { dimensao: Dimensao; media: number | null }[];
  alunos: AlunoPainel[];
}

export interface CotaTurma {
  turmaId: string;
  periodo: string;
  tetoTurma: number;
  limitePorEstudante: number;
  alerta: number;
  usadoTurma: number;
  estudantes: number;
  usoPorDia: { dia: string; tokens: number }[];
  maioresConsumos: { usuarioId: string; nome: string; tokens: number; limite: number }[];
  /** Uso no período de todos os estudantes da turma, inclusive quem não usou. */
  usoPorEstudante?: { usuarioId: string; nome: string; tokens: number }[];
}

export interface EntrarTurmaEntrada {
  codigo: string; // código de convite, ex.: "PI2-M4XA"
}

export interface EntrarTurmaResposta {
  turmaId: string;
  turmaNome: string;
}

export interface CotaEntrada {
  tetoTurma: number;
  limitePorEstudante: number;
  alerta: number;
}

/* ───────────── Rotas ─────────────
 * Sessão por cookie httpOnly "agentlab_sessao". Todas as rotas abaixo de /api.
 *
 * POST   /api/auth/login                    LoginEntrada            -> UsuarioPublico
 * POST   /api/auth/sair                                              -> { ok: true }
 * GET    /api/auth/eu                                                -> UsuarioPublico (401 se sem sessão)
 * POST   /api/demo/reiniciar                                         -> { ok: true }   (recria o banco a partir da semente)
 *
 * GET    /api/estudante/inicio                                       -> InicioEstudante
 * GET    /api/modulos/:id                                            -> ModuloDetalhe
 * POST   /api/modulos/:id/concluir                                   -> ModuloDetalhe
 * GET    /api/estudante/uso                                          -> UsoIA
 *
 * GET    /api/entregas/por-atribuicao/:atribuicaoId                  -> Entrega (cria rascunho se não existir)
 * GET    /api/entregas/:id                                           -> Entrega
 * PUT    /api/entregas/:id/especificacao       Especificacao         -> Entrega (rascunho, salvamento automático)
 * POST   /api/entregas/:id/especificacao/enviar                      -> Entrega (gera casos, cria agente inicial)
 * PUT    /api/entregas/:id/agente              { nome, blocos }      -> Entrega (salvamento automático; nova versão)
 * GET    /api/entregas/:id/agente/validar                            -> ValidacaoAgente
 * POST   /api/entregas/:id/executar            ExecutarEntrada       -> { execucao: Execucao, uso: UsoIA }
 * GET    /api/entregas/:id/execucoes/:execucaoId                     -> Execucao
 * POST   /api/entregas/:id/banca                                     -> { banca: ResultadoBanca, uso: UsoIA, entrega: Entrega }
 * GET    /api/entregas/:id/tutor                                     -> TutorEstado
 * POST   /api/entregas/:id/tutor               TutorEntrada          -> { estado: TutorEstado, uso: UsoIA }
 * PUT    /api/entregas/:id/diario              RegistroDiario[]      -> Entrega
 * POST   /api/entregas/:id/finalizar                                 -> Entrega
 *
 * GET    /api/turmas                                                 -> TurmaResumo[]
 * POST   /api/turmas                           NovaTurmaEntrada      -> TurmaResumo
 * POST   /api/turmas/entrar                    EntrarTurmaEntrada    -> EntrarTurmaResposta (estudante; 400 código inválido, 409 já está na turma)
 * GET    /api/desafios                                               -> DesafioCatalogo[]
 * GET    /api/atribuicoes?turmaId=                                   -> AtribuicaoResumo[]
 * POST   /api/atribuicoes                      NovaAtribuicaoEntrada -> AtribuicaoResumo
 * GET    /api/turmas/:id/painel                                      -> PainelTurma   (professor e monitor)
 * GET    /api/turmas/:id/cota                                        -> CotaTurma     (professor)
 * PUT    /api/turmas/:id/cota                  CotaEntrada           -> CotaTurma     (400 se limite x estudantes > teto)
 */
