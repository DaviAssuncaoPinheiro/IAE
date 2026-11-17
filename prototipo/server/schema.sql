-- Esquema do banco do AgentLab (Fase 1), em SQLite.
-- Segue o DER da AP1 com as entidades novas da oficina de agentes
-- (docs/continuacao/06-modelagem-fase1.md). Datas em texto ISO 8601 (UTC).
-- Campos *_json guardam estruturas definidas em shared/contrato.ts.

PRAGMA foreign_keys = ON;

-- Pessoas que usam a plataforma. senha_hash = "sal:hash" (scrypt).
CREATE TABLE IF NOT EXISTS usuario (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  perfil TEXT NOT NULL CHECK (perfil IN ('estudante', 'professor', 'monitor')),
  descricao TEXT NOT NULL DEFAULT '',
  consentimento_lgpd_em TEXT, -- quando aceitou o termo de uso de dados (LGPD)
  criado_em TEXT NOT NULL
);

-- Sessão de login. Guardamos só o hash do token que vai no cookie.
CREATE TABLE IF NOT EXISTS sessao (
  token_hash TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  criada_em TEXT NOT NULL,
  expira_em TEXT NOT NULL
);

-- Turma de uma disciplina, criada por um professor.
CREATE TABLE IF NOT EXISTS turma (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  disciplina TEXT NOT NULL,
  semestre TEXT NOT NULL, -- "2026.2"
  turno TEXT NOT NULL CHECK (turno IN ('manha', 'tarde', 'noite')),
  codigo_convite TEXT NOT NULL UNIQUE,
  professor_id TEXT NOT NULL REFERENCES usuario (id),
  criada_em TEXT NOT NULL
);

-- Vínculo de estudantes e monitores com a turma.
CREATE TABLE IF NOT EXISTS matricula (
  usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  turma_id TEXT NOT NULL REFERENCES turma (id) ON DELETE CASCADE,
  papel TEXT NOT NULL CHECK (papel IN ('estudante', 'monitor')),
  criada_em TEXT NOT NULL,
  PRIMARY KEY (usuario_id, turma_id)
);

-- Trilhas de aprendizagem. transversal = 1 para o módulo de ética.
CREATE TABLE IF NOT EXISTS trilha (
  id TEXT PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  ordem INTEGER NOT NULL,
  transversal INTEGER NOT NULL DEFAULT 0
);

-- Módulos curtos de uma trilha. conteudo_json = { secoes: [...], glossario: {...} }.
CREATE TABLE IF NOT EXISTS modulo (
  id TEXT PRIMARY KEY,
  trilha_id TEXT NOT NULL REFERENCES trilha (id),
  titulo TEXT NOT NULL,
  duracao_min INTEGER NOT NULL,
  ordem INTEGER NOT NULL,
  conteudo_json TEXT NOT NULL
);

-- Progresso do estudante em cada módulo.
CREATE TABLE IF NOT EXISTS progresso_modulo (
  usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  modulo_id TEXT NOT NULL REFERENCES modulo (id),
  status TEXT NOT NULL CHECK (status IN ('em_andamento', 'concluido')),
  atualizado_em TEXT NOT NULL,
  PRIMARY KEY (usuario_id, modulo_id)
);

-- Desafio prático de empresa fictícia. disponivel = 0 para os que ainda não abriram (fase 2).
CREATE TABLE IF NOT EXISTS desafio (
  id TEXT PRIMARY KEY,
  trilha_id TEXT REFERENCES trilha (id),
  titulo TEXT NOT NULL,
  trilha_rotulo TEXT NOT NULL,
  resumo TEXT NOT NULL,
  empresa TEXT NOT NULL DEFAULT '',
  cenario TEXT NOT NULL DEFAULT '',
  enunciado TEXT NOT NULL DEFAULT '',
  nivel_bloom TEXT NOT NULL,
  duracao TEXT NOT NULL,
  disponivel INTEGER NOT NULL DEFAULT 0,
  orcamento_tokens INTEGER NOT NULL DEFAULT 0, -- por rodada da banca
  regras_json TEXT NOT NULL DEFAULT '[]',
  categorias_json TEXT NOT NULL DEFAULT '[]',
  prioridades_json TEXT NOT NULL DEFAULT '[]',
  exemplos_json TEXT NOT NULL DEFAULT '[]',
  documentos_json TEXT NOT NULL DEFAULT '[]'
);

-- Critérios de avaliação.
--   entrega_id nulo: critério do desafio (as quatro dimensões da banca, com peso).
--   entrega_id preenchido: critério de aceite escrito pelo estudante na especificação.
CREATE TABLE IF NOT EXISTS criterio (
  id TEXT PRIMARY KEY,
  desafio_id TEXT NOT NULL REFERENCES desafio (id),
  entrega_id TEXT REFERENCES entrega (id) ON DELETE CASCADE,
  codigo TEXT NOT NULL, -- id visto pela tela ("funciona" ou o id do critério do estudante)
  descricao TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('teste', 'uso_critico', 'aceite')),
  dimensao TEXT CHECK (dimensao IN ('funciona', 'seguro', 'etico', 'custo')),
  verificacao TEXT,
  peso REAL NOT NULL DEFAULT 1
);

-- Ferramentas simuladas que o agente pode chamar no desafio.
CREATE TABLE IF NOT EXISTS ferramenta (
  id TEXT NOT NULL,
  desafio_id TEXT NOT NULL REFERENCES desafio (id),
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL,
  esquema TEXT NOT NULL,
  PRIMARY KEY (desafio_id, id)
);

-- Competências do mercado e sua ligação com os desafios.
CREATE TABLE IF NOT EXISTS competencia (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS desafio_competencia (
  desafio_id TEXT NOT NULL REFERENCES desafio (id),
  competencia_id TEXT NOT NULL REFERENCES competencia (id),
  peso REAL NOT NULL DEFAULT 1,
  PRIMARY KEY (desafio_id, competencia_id)
);

-- Aula pronta de 50 minutos por desafio (usada na fase 2).
CREATE TABLE IF NOT EXISTS roteiro_aula (
  id TEXT PRIMARY KEY,
  desafio_id TEXT NOT NULL REFERENCES desafio (id),
  disciplina TEXT NOT NULL,
  duracao_min INTEGER NOT NULL,
  conteudo TEXT NOT NULL
);

-- Desafio atribuído a uma turma, com prazo e nível máximo de dica do tutor.
CREATE TABLE IF NOT EXISTS atribuicao (
  id TEXT PRIMARY KEY,
  turma_id TEXT NOT NULL REFERENCES turma (id) ON DELETE CASCADE,
  desafio_id TEXT NOT NULL REFERENCES desafio (id),
  prazo TEXT NOT NULL,
  nivel_maximo_dica INTEGER NOT NULL CHECK (nivel_maximo_dica BETWEEN 1 AND 3),
  criada_em TEXT NOT NULL,
  UNIQUE (turma_id, desafio_id)
);

-- Trabalho do estudante em uma atribuição. A especificação fica em JSON;
-- o agente fica versionado na tabela agente.
CREATE TABLE IF NOT EXISTS entrega (
  id TEXT PRIMARY KEY,
  atribuicao_id TEXT NOT NULL REFERENCES atribuicao (id) ON DELETE CASCADE,
  estudante_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('rascunho', 'especificacao_enviada', 'agente_pronto', 'avaliada', 'finalizada')),
  especificacao_json TEXT NOT NULL,
  especificacao_enviada_em TEXT,
  especificacao_enviada_json TEXT, -- cópia da especificação no último envio (mostra "enviar de novo")
  finalizada_em TEXT,
  criada_em TEXT NOT NULL,
  salvo_em TEXT NOT NULL,
  UNIQUE (atribuicao_id, estudante_id)
);

-- Versões do agente montado por blocos. configuracao_json = Bloco[].
CREATE TABLE IF NOT EXISTS agente (
  id TEXT PRIMARY KEY,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  versao INTEGER NOT NULL,
  nome TEXT NOT NULL,
  configuracao_json TEXT NOT NULL,
  salvo_em TEXT NOT NULL,
  UNIQUE (entrega_id, versao)
);

-- Casos de teste gerados da especificação (aceite) ou do catálogo (oculto, adversarial).
-- O id é estável dentro da entrega, por exemplo "aceite-c1-json_valido".
CREATE TABLE IF NOT EXISTS caso_teste (
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  id TEXT NOT NULL,
  criterio_id TEXT REFERENCES criterio (id) ON DELETE SET NULL,
  chamado_id TEXT, -- chamado do motor ("c1"); nulo no caso de orçamento
  ordem INTEGER NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('aceite', 'oculto', 'adversarial')),
  titulo TEXT NOT NULL,
  entrada TEXT NOT NULL,
  esperado TEXT NOT NULL,
  verificacao TEXT NOT NULL,
  visivel INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (entrega_id, id)
);

-- Banca de testes rodada. resultado_json = ResultadoBanca completo.
CREATE TABLE IF NOT EXISTS banca (
  id TEXT PRIMARY KEY,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  agente_versao INTEGER NOT NULL,
  resultado_json TEXT NOT NULL,
  nota_final REAL NOT NULL,
  tokens INTEGER NOT NULL,
  custo REAL NOT NULL,
  focos_json TEXT NOT NULL DEFAULT '[]', -- pontos de aprendizagem das falhas, usados pelo tutor
  criada_em TEXT NOT NULL
);

-- Cada rodada do agente, avulsa ou dentro de uma banca. rastro_json = PassoRastro[].
CREATE TABLE IF NOT EXISTS execucao (
  id TEXT PRIMARY KEY,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  agente_versao INTEGER NOT NULL,
  caso_teste_id TEXT,
  chamado_id TEXT,
  banca_id TEXT REFERENCES banca (id) ON DELETE CASCADE,
  entrada TEXT NOT NULL,
  rastro_json TEXT NOT NULL,
  saida_json TEXT NOT NULL,
  diagnostico TEXT, -- primeiro problema percebido (tipo de verificação), usado pelo tutor
  tokens INTEGER NOT NULL,
  custo REAL NOT NULL,
  ms INTEGER NOT NULL,
  passo_problema INTEGER,
  criada_em TEXT NOT NULL
);

-- Resultado de cada caso da banca, ligado ao critério (dimensão) do desafio.
CREATE TABLE IF NOT EXISTS resultado_criterio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  banca_id TEXT NOT NULL REFERENCES banca (id) ON DELETE CASCADE,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  criterio_id TEXT NOT NULL REFERENCES criterio (id),
  caso_teste_id TEXT NOT NULL,
  verificacao TEXT NOT NULL,
  atendido INTEGER NOT NULL,
  avaliador TEXT NOT NULL CHECK (avaliador IN ('regra', 'juiz_ia')),
  comentario TEXT NOT NULL
);

-- Conversa com o tutor: uma linha por mensagem (do estudante ou do tutor).
CREATE TABLE IF NOT EXISTS interacao_tutor (
  id TEXT PRIMARY KEY,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  autor TEXT NOT NULL CHECK (autor IN ('estudante', 'tutor')),
  texto TEXT NOT NULL,
  nivel_dica INTEGER CHECK (nivel_dica BETWEEN 1 AND 3),
  recusa INTEGER NOT NULL DEFAULT 0,
  etapa TEXT NOT NULL,
  foco TEXT,
  tokens INTEGER NOT NULL DEFAULT 0,
  criada_em TEXT NOT NULL,
  seq INTEGER NOT NULL -- ordem estável das mensagens
);

-- Diário de decisões: sugestões da IA (tutor e banca) e o que o estudante fez com elas.
CREATE TABLE IF NOT EXISTS registro_diario (
  id TEXT PRIMARY KEY,
  entrega_id TEXT NOT NULL REFERENCES entrega (id) ON DELETE CASCADE,
  sugestao_ia TEXT NOT NULL,
  origem TEXT NOT NULL,
  decisao TEXT CHECK (decisao IN ('aceitou', 'adaptou', 'descartou')),
  justificativa TEXT NOT NULL DEFAULT '',
  criado_em TEXT NOT NULL,
  seq INTEGER NOT NULL
);

-- Cota de uso da IA por turma e período ("2026-11"): teto da turma e limite por estudante.
CREATE TABLE IF NOT EXISTS cota (
  id TEXT PRIMARY KEY,
  turma_id TEXT NOT NULL REFERENCES turma (id) ON DELETE CASCADE,
  periodo TEXT NOT NULL,
  teto_turma INTEGER NOT NULL,
  limite_por_estudante INTEGER NOT NULL,
  alerta REAL NOT NULL,
  UNIQUE (turma_id, periodo)
);

-- Cada chamada ao modelo, descontada da cota.
CREATE TABLE IF NOT EXISTS uso_modelo (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  turma_id TEXT NOT NULL REFERENCES turma (id) ON DELETE CASCADE,
  entrega_id TEXT REFERENCES entrega (id) ON DELETE SET NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('execucao', 'banca', 'tutor', 'exercicio')),
  modelo TEXT NOT NULL,
  tokens INTEGER NOT NULL,
  custo REAL NOT NULL,
  criado_em TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_uso_usuario ON uso_modelo (usuario_id, criado_em);
CREATE INDEX IF NOT EXISTS idx_uso_turma ON uso_modelo (turma_id, criado_em);
CREATE INDEX IF NOT EXISTS idx_execucao_entrega ON execucao (entrega_id, criada_em);
CREATE INDEX IF NOT EXISTS idx_interacao_entrega ON interacao_tutor (entrega_id, seq);
CREATE INDEX IF NOT EXISTS idx_diario_entrega ON registro_diario (entrega_id, seq);
CREATE INDEX IF NOT EXISTS idx_matricula_turma ON matricula (turma_id);
