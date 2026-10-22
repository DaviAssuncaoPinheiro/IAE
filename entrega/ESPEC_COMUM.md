# AgentLab – especificação comum (fonte única para documento, protótipo e slides)

Equipe: Davi Guilherme, Rafael Santos, Pedro Yutaro. Disciplina: Informática Aplicada à Educação I. Nome do produto: **AgentLab**.

## Personas
- **Lucas Andrade**, 22 anos, 6º período de Análise e Desenvolvimento de Sistemas, estagiário em uma software house. Programa bem, já consome APIs REST, usa ChatGPT "no improviso" e não sabe justificar quando a IA ajuda ou atrapalha. Estuda à noite, em sessões curtas.
- **Profa. Márcia Lopes**, 41 anos, leciona Engenharia de Software e Projeto Integrador. Domina a disciplina, mas não teve formação em IA aplicada. Quer atualizar as aulas sem reescrever a ementa.
- **Bianca Torres** (monitora), 8º período, ajuda a turma e acompanha o painel.

## Trilhas (conteúdo mockado)
1. Fundamentos de modelos de linguagem
2. Aplicações com APIs de IA
3. Recuperação de informação (RAG)
4. Agentes e ferramentas
5. Avaliação e testes de respostas de IA
Módulo transversal: Ética, segurança e uso crítico da IA.

Desafio principal do protótipo: **"Triagem automática de chamados de suporte"** (Trilha 2). O estudante classifica chamados em categoria e prioridade usando um modelo de linguagem, com saída em JSON validada.

## Casos de uso (apenas essenciais)
Atores: Estudante, Professor, Monitor; ator secundário: Serviço de IA (tutor/modelo).
- UC01 Autenticar-se (Estudante, Professor, Monitor) – RF01
- UC02 Estudar módulo (Estudante) – RF04
- UC03 Resolver desafio (Estudante) – RF05; «include» UC04 e UC05
- UC04 Escrever especificação (Estudante) – RF06
- UC05 Executar código com IA (Estudante, Serviço de IA) – RF07
- UC06 Solicitar dica ao tutor (Estudante, Serviço de IA) – RF08; «extend» UC03
- UC07 Enviar entrega e receber feedback (Estudante) – RF09
- UC08 Registrar diário de decisões (Estudante) – RF10
- UC09 Gerenciar turma (Professor) – RF11
- UC10 Atribuir desafio (Professor) – RF11
- UC11 Acompanhar painel da turma (Professor, Monitor) – RF12
- UC12 Definir cota de uso (Professor) – RF17

## Entidades do DER
- USUARIO (id PK, nome, email, senha_hash, perfil [estudante|professor|monitor], consentimento_lgpd_em)
- TURMA (id PK, nome, disciplina, semestre, professor_id FK→USUARIO)
- MATRICULA (usuario_id FK, turma_id FK, papel) – PK composta
- TRILHA (id PK, titulo, descricao, ordem)
- MODULO (id PK, trilha_id FK, titulo, conteudo, duracao_min, ordem)
- PROGRESSO_MODULO (usuario_id FK, modulo_id FK, status, atualizado_em)
- DESAFIO (id PK, trilha_id FK, titulo, cenario, enunciado, nivel_bloom)
- CRITERIO (id PK, desafio_id FK, descricao, tipo [teste|uso_critico], peso)
- ATRIBUICAO (id PK, turma_id FK, desafio_id FK, prazo)
- ENTREGA (id PK, atribuicao_id FK, estudante_id FK, especificacao, codigo, status, enviada_em)
- RESULTADO_CRITERIO (entrega_id FK, criterio_id FK, atendido, comentario)
- INTERACAO_TUTOR (id PK, entrega_id FK, nivel_dica [1..3], pergunta, resposta, tokens, criada_em)
- REGISTRO_DIARIO (id PK, entrega_id FK, sugestao_ia, decisao [aceitou|adaptou|descartou], justificativa)
- COTA (id PK, turma_id FK, limite_tokens_turma, limite_por_estudante, periodo)
- USO_MODELO (id PK, usuario_id FK, turma_id FK, tokens, data)

Regra de cota (resolve RF17 x RNF07): a turma tem um teto; cada estudante recebe um limite individual dentro desse teto.

## Telas do protótipo e arquivos de imagem
Pasta: `entrega/img/telas/`
| Arquivo | Tela | RF / UC |
|---|---|---|
| 01-login.png | Login com perfil + consentimento LGPD | RF01, RNF05 / UC01 |
| 02-inicio.png | Início do estudante: trilha atual, progresso, desafios com prazo | RF04, RF11 / UC02 |
| 03-modulo.png | Módulo curto com glossário | RF04, RNF01 / UC02 |
| 04-especificacao.png | Desafio: enunciado + editor de especificação (bloqueia implementação) | RF05, RF06 / UC03, UC04 |
| 05-ambiente-tutor.png | Ambiente de execução + tutor com dicas graduais + cota | RF07, RF08 / UC05, UC06 |
| 06-resultado.png | Resultado: testes, critérios de uso crítico, feedback | RF09 / UC07 |
| 07-diario.png | Diário de decisões | RF10 / UC08 |
| 08-turmas.png | Professor: turmas + criar turma | RF11 / UC09 |
| 09-atribuir.png | Atribuir desafio com prazo | RF11 / UC10 |
| 10-painel.png | Painel da turma: progresso por aluno e conceitos com mais erro | RF12 / UC11 |
| 11-cota.png | Cota de uso por turma e por estudante | RF17 / UC12 |

Diagramas: `entrega/img/modelagem/casos-de-uso.png` e `entrega/img/modelagem/der.png`.
