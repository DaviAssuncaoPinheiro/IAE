# Modelagem da Fase 1 (M0)

Atualização dos requisitos, casos de uso, modelo de dados e rastreabilidade para a proposta da oficina de agentes. Substitui as seções 5 e 6 da documentação AP1 no que for diferente.

## 1. Requisitos funcionais

| ID | Requisito | Ator | Prioridade | Fase |
|---|---|---|---|---|
| RF01 | Cadastro e autenticação com perfis de estudante, professor e monitor | Todos | Essencial | 1 |
| RF02 | Diagnóstico inicial dos conhecimentos prévios | Estudante | Desejável | 2 |
| RF03 | Recomendação de trilha a partir do diagnóstico | Estudante | Desejável | 2 |
| RF04 | Trilhas com módulos curtos de conteúdo e exercícios | Estudante | Essencial | 1 |
| RF05 | Desafios práticos baseados em casos reais de empresa | Estudante, professor | Essencial | 1 |
| RF06 | Especificação estruturada antes da montagem do agente | Estudante | Essencial | 1 |
| RF07 | Execução do agente com acesso controlado ao modelo de linguagem | Estudante | Essencial | 1 |
| RF08 | Tutor que orienta por perguntas e dicas graduais, sem entregar a solução | Estudante | Essencial | 1 |
| RF09 | Avaliação automática por testes e critérios, com retorno por critério | Estudante, professor | Essencial | 1 |
| RF10 | Diário de decisões sobre o uso da IA | Estudante, professor | Essencial | 1 |
| RF11 | Criação de turmas e atribuição de desafios com prazo | Professor | Essencial | 1 |
| RF12 | Painel com progresso e dificuldades mais frequentes da turma | Professor, monitor | Essencial | 1 |
| RF13 | Comentários de professor e monitor nas entregas | Professor, monitor | Desejável | 2 |
| RF14 | Fórum de dúvidas por turma | Todos | Desejável | 2 |
| RF15 | Portfólio do agente com exportação para o GitHub | Estudante | Desejável | 2 |
| RF16 | Roteiros de aula alinhados aos desafios | Professor | Essencial | 2 |
| RF17 | Cota de uso da IA: teto da turma e limite por estudante | Professor | Essencial | 1 |
| RF18 | Montar o próprio agente por blocos: instruções, modelo, ferramentas, conhecimento, memória, proteções e etapas | Estudante | Essencial | 1 |
| RF19 | Mostrar o rastro de cada execução: passos, ferramentas, tokens e custo | Estudante | Essencial | 1 |
| RF20 | Gerar casos de teste a partir dos critérios de aceite da especificação | Estudante | Essencial | 1 |
| RF21 | Testar o agente com casos de segurança, privacidade e viés | Estudante | Essencial | 1 |
| RF22 | Mapa de competências por estudante e por turma | Professor, monitor | Essencial | 2 |
| RF23 | Trilha de formação do professor | Professor | Desejável | 2 |

Os requisitos não funcionais RNF01 a RNF10 permanecem como na documentação AP1. Na Fase 1, RNF05, RNF06, RNF07 e RNF08 passam a ser cumpridos no servidor: dados por perfil, chave do modelo fora do navegador, cota aplicada antes de cada chamada e salvamento automático no banco.

## 2. Casos de uso

### 2.1 Mudanças nos casos existentes

| Caso de uso | Mudança |
|---|---|
| UC03 Resolver desafio | Passa a incluir UC04, UC13, UC14 e UC15. Etapas: problema, especificação, montagem, execução, banca e diário |
| UC04 Escrever especificação | Formulário estruturado com etapas e critérios de aceite; o envio gera os casos de teste (RF20) |
| UC05 Executar código com IA | Substituído por UC14 Ver rastro da execução, pois o estudante executa o agente montado e não um script |
| UC06 Solicitar dica ao tutor | Estende UC04, UC13, UC14 e UC15; o tutor usa a especificação, o agente e o último resultado como contexto |
| UC07 Enviar entrega e receber feedback | Substituído por UC15 Rodar banca de testes |
| UC08 Registrar diário de decisões | As sugestões vêm das dicas reais do tutor e das falhas da banca |

### 2.2 Novos casos de uso

| UC13 Montar agente | |
|---|---|
| Ator | Estudante |
| Objetivo | Construir e customizar o próprio agente a partir de blocos |
| Pré-condições | Especificação enviada |
| Fluxo principal | (1) O sistema exibe o quadro com o agente inicial e a paleta de blocos. (2) O estudante adiciona, ordena e remove blocos. (3) O estudante configura cada bloco no painel lateral. (4) O sistema salva cada mudança automaticamente. Mudanças feitas em sequência ficam na mesma versão; uma versão nova é criada quando a anterior já foi rodada. (5) O sistema revisa o agente e lista erros e avisos. (6) O estudante segue para a execução. |
| Fluxos alternativos | 5a. Com erro na revisão, a execução fica bloqueada. 3a. O estudante pode ver o agente equivalente em código. |
| Pós-condições | Versão do agente registrada |
| Requisitos | RF18, RNF08 |

| UC14 Ver rastro da execução | |
|---|---|
| Ator | Estudante; ator secundário: Serviço de IA |
| Objetivo | Entender o que o agente fez em cada passo |
| Pré-condições | Agente sem erros e cota disponível |
| Fluxo principal | (1) O estudante escolhe um caso de teste ou escreve um texto livre. (2) O sistema verifica a cota. (3) O sistema executa o agente. (4) O sistema mostra a linha do tempo com passos, tokens, tempo e custo. (5) O sistema destaca o primeiro passo com problema. (6) O sistema desconta o consumo. |
| Fluxos alternativos | 2a. Cota esgotada: a execução não ocorre e o estudante é avisado. 3a. Falha do serviço: nada é descontado. |
| Pós-condições | Execução registrada com rastro |
| Requisitos | RF07, RF19, RF17, RNF06, RNF07 |

| UC15 Rodar banca de testes | |
|---|---|
| Ator | Estudante; ator secundário: Serviço de IA |
| Objetivo | Avaliar o agente em todos os casos de teste |
| Pré-condições | Especificação enviada, agente sem erros e cota disponível |
| Fluxo principal | (1) O estudante roda a banca. (2) O sistema executa os casos de aceite, ocultos e adversariais. (3) O sistema verifica cada caso por regra ou por juiz de IA com rubrica. (4) O sistema calcula as notas Funciona, Seguro, Ético e Custo e a nota final. (5) O sistema mostra o que melhorar e revela os casos ocultos. (6) O sistema adiciona sugestões ao diário. |
| Fluxos alternativos | 1a. Cota insuficiente: a banca não roda. 2a. O estudante abre o rastro de qualquer caso. |
| Pós-condições | Resultado da banca e resultados por critério registrados |
| Requisitos | RF09, RF20, RF21, RF17 |

| UC16 Consultar mapa de competências | |
|---|---|
| Atores | Professor e monitor |
| Objetivo | Ver em quais competências cada estudante e a turma estão fracos |
| Pré-condições | Turma com bancas registradas |
| Fluxo principal | (1) O usuário escolhe a turma. (2) O sistema mostra a grade estudante por competência. (3) O usuário filtra por competência. |
| Fluxos alternativos | 2a. Sem dados, o sistema informa que nenhuma banca foi rodada. |
| Pós-condições | Nenhuma alteração |
| Requisitos | RF22 (Fase 2). Na Fase 1, o painel já mostra a média das quatro dimensões da banca |

| UC17 Usar aula pronta | |
|---|---|
| Ator | Professor |
| Objetivo | Conduzir uma aula sobre o desafio sem formação prévia em IA |
| Pré-condições | Desafio com roteiro cadastrado |
| Fluxo principal | (1) O professor abre o desafio na biblioteca. (2) O sistema mostra o roteiro de 50 minutos. (3) O professor conduz a aula seguindo os quatro momentos. |
| Fluxos alternativos | 1a. O professor filtra a biblioteca por disciplina. |
| Pós-condições | Nenhuma alteração |
| Requisitos | RF16, RF23 (Fase 2) |

## 3. Modelo de dados

Entidades da AP1 mantidas: USUARIO, TURMA, MATRICULA, TRILHA, MODULO, PROGRESSO_MODULO, DESAFIO, CRITERIO, ATRIBUICAO, ENTREGA, RESULTADO_CRITERIO, INTERACAO_TUTOR, REGISTRO_DIARIO, COTA e USO_MODELO. ENTREGA deixa de guardar código e passa a apontar para a versão do agente.

| Entidade nova | Atributos principais | Finalidade |
|---|---|---|
| SESSAO | token, usuario_id, criada_em, expira_em | Sessão de login no servidor |
| AGENTE | id, entrega_id, versao, nome, configuracao_json, salvo_em | Versões do agente montado |
| CASO_TESTE | id, entrega_id, criterio_id, tipo, titulo, entrada, esperado, verificacao, visivel | Teste gerado da especificação ou do catálogo |
| EXECUCAO | id, entrega_id, agente_versao, caso_teste_id, rastro_json, saida_json, tokens, custo, criada_em | Cada rodada do agente |
| BANCA | id, entrega_id, agente_versao, notas_json, nota_final, tokens, custo, criada_em | Resultado de uma banca |
| FERRAMENTA | id, desafio_id, nome, descricao, esquema | Ferramenta que o agente pode usar |
| COMPETENCIA | id, nome, descricao | Competência do mercado |
| DESAFIO_COMPETENCIA | desafio_id, competencia_id, peso | Competências treinadas pelo desafio |
| ROTEIRO_AULA | id, desafio_id, disciplina, duracao_min, conteudo | Aula pronta (Fase 2) |

Relações principais: ENTREGA 1:N AGENTE, ENTREGA 1:N CASO_TESTE, ENTREGA 1:N EXECUCAO, ENTREGA 1:N BANCA, CRITERIO 1:N CASO_TESTE, CASO_TESTE 1:N EXECUCAO, DESAFIO 1:N FERRAMENTA, DESAFIO N:M COMPETENCIA, DESAFIO 1:N ROTEIRO_AULA, USUARIO 1:N SESSAO.

## 4. Rastreabilidade

| Exigência da ficha | Requisitos | Casos de uso | Tela |
|---|---|---|---|
| F1 Integrar IA ao software | RF07, RF18 | UC13, UC14 | Montagem, Execução |
| F2 Desenvolvimento guiado por especificação | RF06, RF20 | UC04, UC15 | Especificação, Banca |
| F3 Criar, integrar e customizar o próprio agente | RF18, RF19 | UC13, UC14 | Montagem, Execução |
| F4 Pensamento computacional | RF06, RF18 | UC04, UC13 | Especificação (etapas), Montagem (bloco Etapas) |
| F5 Ética e senso crítico | RF10, RF21 | UC08, UC15 | Banca (Seguro e Ético), Diário |
| F6 Além do uso instrumental | RF19, RF08 | UC14, UC06 | Execução (rastro), Tutor |
| F7 Formação docente | RF12, RF16, RF23 | UC11, UC17 | Painel; Aula pronta na Fase 2 |
| F8 Encaixe no currículo rígido | RF05, RF11 | UC10 | Atribuir desafio |
| F9 Prática do mercado | RF05, RF22, RF15 | UC03, UC16 | Problema (empresa e competências); mapa e portfólio na Fase 2 |

## 5. Rotas da Fase 1

| Tela | Rota |
|---|---|
| Login | /login |
| Início | /estudante |
| Módulo | /estudante/modulo/:moduloId |
| Desafio | /estudante/desafio/:atribuicaoId/problema, especificacao, montagem, execucao, banca, diario |
| Tutor | painel lateral nas etapas especificação, montagem, execução e banca |
| Turmas | /professor/turmas |
| Atribuir | /professor/atribuir |
| Painel | /professor/painel e /monitor/painel |
| Uso da IA | /professor/cota |

Diagramas: `entrega/img/modelagem/fase1/casos-de-uso.png` e `entrega/img/modelagem/fase1/der.png`.
