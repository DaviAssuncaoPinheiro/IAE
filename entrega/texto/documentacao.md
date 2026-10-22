# AgentLab: documentação parcial do projeto (AP1)

## 1. Introdução e problema/necessidade educacional

### 1.1 Problema ou necessidade educacional identificado

Os cursos técnicos e superiores de TI concentram a formação em sintaxe de linguagens e modelagem de sistemas. Esses fundamentos permanecem necessários, mas a prática profissional passou a incluir assistentes de código, modelos de linguagem acessados por API e agentes que executam tarefas com ferramentas. Em consequência, o egresso domina a programação, porém não dispõe de critérios para decidir quando uma sugestão de IA é adequada, como verificá-la e como justificar seu uso. A necessidade educacional identificada é a de um percurso estruturado, com prática e retorno, que desenvolva a integração crítica e ética de IA ao desenvolvimento de software.

### 1.2 Contexto em que ocorre

O problema se manifesta nas disciplinas de programação, engenharia de software e projeto integrador de cursos técnicos e de graduação em TI, com maior intensidade na metade final do curso, quando o estudante inicia o estágio, elabora o trabalho de conclusão e se aproxima dos processos seletivos. A rigidez curricular o agrava: a revisão de uma ementa é lenta, enquanto as ferramentas de IA se modificam em meses. Cabe ao docente decidir quanto do tema incorporar às disciplinas existentes, em geral sem formação específica em IA aplicada. Essa caracterização decorre da vivência dos integrantes da equipe como estudantes de TI, registrada na Etapa I, e não de pesquisa própria.

### 1.3 Público-alvo

O público-alvo são estudantes da metade final de cursos técnicos e de graduação em TI, que já dominam fundamentos de programação, modelagem de dados e consumo de APIs REST. Os docentes das disciplinas citadas e os monitores que apoiam as turmas são usuários diretos, pois conduzem e acompanham o uso da plataforma.

### 1.4 Justificativa e relevância

A formação de profissionais que utilizam IA sem compreender seus limites acarreta custos ao estudante, que perde competitividade, à empresa, que precisa treiná-lo nesse ponto, e à instituição, cujo curso se afasta das exigências do mercado. A relevância é também ética. O marco de competências em IA para estudantes da UNESCO organiza essa formação em quatro dimensões: mentalidade centrada no ser humano, ética da IA, técnicas e aplicações de IA e projeto de sistemas de IA (MIAO; SHIOHIRA, 2024). A proposta adota essa estrutura como referência de conteúdo.

### 1.5 Evidências e indícios

O Fórum Econômico Mundial projeta, para 2030, a criação de 170 milhões de postos de trabalho e a extinção de 92 milhões, com saldo líquido de 78 milhões, e estima que quase 40% das competências exigidas no trabalho se modificarão (WORLD ECONOMIC FORUM, 2025). O relatório baseia-se em pesquisa com empregadores e, portanto, expressa a expectativa das empresas.

A pesquisa TIC Educação 2024 indica que sete em cada dez estudantes do ensino médio usuários de internet já utilizam IA generativa em pesquisas escolares, e que apenas cerca de um terço relata ter recebido orientação da escola para isso (CETIC.BR, 2025). A Base Nacional Comum Curricular e o complemento de Computação, instituído pela Resolução CNE/CEB nº 1/2022, preveem o desenvolvimento do pensamento computacional na educação básica (BRASIL, 2018; BRASIL, 2022).

Esses dados tratam da educação básica e do mercado em geral, não especificamente do ensino técnico e superior de TI, e por isso são tratados como indícios. A afirmação da Etapa I sobre um percentual de escolas com formação docente em programação, atribuída ao Cetic.br, não pôde ser confirmada em fonte primária e foi retirada. A insuficiência de formação docente em IA aplicada permanece como hipótese da equipe, a ser verificada.

### 1.6 Soluções existentes e limitações

O CS50.ai, conjunto de ferramentas de IA do curso CS50 de Harvard, inclui um assistente que conduz o estudante até a resposta sem entregá-la (LIU et al., 2024). Foi concebido para um curso introdutório de programação, e não para o ensino de aplicações com modelos de linguagem. O curso gratuito de agentes da Hugging Face cobre fundamentos, frameworks e um projeto final e pressupõe conhecimentos básicos de Python e de modelos de linguagem (HUGGING FACE, [s.d.]). Os cursos curtos da DeepLearning.AI tratam de técnicas específicas, como RAG agêntico (DEEPLEARNING.AI, [s.d.]), e o repositório Generative AI for Beginners, da Microsoft, reúne 21 lições para a construção de aplicações (MICROSOFT, [s.d.]).

Até onde foi possível verificar nas páginas de cada iniciativa, os três últimos materiais destinam-se ao estudo individual e não oferecem gestão de turmas, atribuição de atividades com prazo nem painel para o docente. Não foi identificada solução que combine trilha progressiva em português, elaboração de plano antes do código, tutor com dicas graduais, avaliação do uso crítico da IA e acompanhamento docente, combinação que o AgentLab propõe.

## 2. Usuários, stakeholders e contexto de uso

### 2.1 Principais usuários

| Usuário | Características | Objetivos | Dificuldades e necessidades |
|---|---|---|---|
| Estudante | Cursa a metade final de curso de TI, estuda em sessões curtas e frequentemente estagia | Integrar IA a sistemas com critério e constituir evidências de competência para processos seletivos | Ausência de percurso organizado, custo das APIs e inglês técnico intermediário; necessita de módulos curtos, prática e retorno claro |
| Professor | Domina a disciplina, sem formação específica em IA aplicada | Atualizar as aulas sem alterar a ementa e acompanhar a turma | Escassez de material e de tempo; necessita de desafios prontos, prazos e painel de progresso |
| Monitor | Estudante em período mais avançado que apoia a turma | Identificar colegas com dificuldade e auxiliá-los | Falta de visibilidade sobre o progresso; necessita de painel de consulta |

### 2.2 Demais stakeholders

A instituição de ensino fornece os laboratórios e, no modelo proposto, a cota de acesso aos modelos de linguagem, com interesse em manter os cursos alinhados ao mercado e em controlar custos. A coordenação decide a incorporação da plataforma às disciplinas e se preocupa com a aderência curricular e com a carga docente. Os familiares são atores indiretos, interessados na empregabilidade do estudante. O mercado, representado por empresas e recrutadores, recebe os egressos e demanda profissionais capazes de usar IA com critério.

### 2.3 Contexto de uso

O estudante utiliza a plataforma em laboratório, durante as aulas práticas, em geral em duplas ou pequenos grupos, e fora da sala, em ritmo próprio, em computadores de configuração média ou, para leitura, no celular. O docente a utiliza no planejamento, ao escolher desafios e definir prazos, e após as aulas, ao consultar o painel. A conexão pode ser instável em laboratórios e residências, o que motiva o salvamento automático do progresso.

### 2.4 Personas

As personas são fictícias e foram elaboradas a partir da experiência da equipe e das características descritas na Etapa I, e não de entrevistas.

| Campo | Lucas Andrade (estudante) |
|---|---|
| Perfil | 22 anos, cursa o 6º período de Análise e Desenvolvimento de Sistemas e estagia em uma empresa de desenvolvimento de software |
| Contexto | Estuda à noite, em sessões curtas, após o expediente |
| Conhecimentos | Domina os fundamentos de programação e já integra APIs REST em projetos |
| Uso atual de IA | Utiliza assistentes de IA generativa sem critérios definidos de verificação |
| Dificuldade | Não consegue justificar em que situações a IA contribui ou prejudica o resultado |
| Objetivos | Integrar modelos de linguagem a sistemas e justificar suas decisões técnicas perante a equipe |
| Necessidades | Módulos curtos, prática com problemas semelhantes aos do estágio, retorno claro e conteúdo em português |

| Campo | Profa. Márcia Lopes (docente) |
|---|---|
| Perfil | 41 anos, leciona Engenharia de Software e Projeto Integrador |
| Contexto | Planeja as aulas com tempo limitado e ementas já aprovadas |
| Conhecimentos | Domina o conteúdo da disciplina, sem formação em IA aplicada |
| Dificuldade | Dispõe de pouco material estruturado e de pouco tempo para elaborá-lo |
| Objetivos | Atualizar as aulas sem alterar a ementa e acompanhar a evolução da turma |
| Necessidades | Desafios prontos com prazo, painel de progresso e controle do consumo de IA |

### 2.5 Cenários de uso

Cenário 1. Ao final do expediente, o estudante acessa a plataforma, aceita o termo de consentimento e consulta, na tela inicial, o desafio de triagem de chamados, com entrega em nove dias. Após ler um módulo de dezoito minutos, abre o desafio e, antes de acessar o editor de código, redige o plano da solução. Na execução, o modelo devolve uma prioridade fora da lista permitida. O estudante solicita uma dica ao tutor, recebe uma pergunta orientadora e corrige o código. Ao enviar a entrega, obtém a nota preliminar, identifica dois testes reprovados e registra no diário que adaptou uma sugestão do tutor, com a respectiva justificativa.

Cenário 2. A professora cria a turma de Projeto Integrador, atribui o desafio com prazo e define o limite de uso de IA da turma e de cada estudante. Dias antes do prazo, consulta o painel, no qual identifica quatro estudantes que precisam de ajuda e a validação da saída do modelo como o conceito com mais erros (64% da turma). Dedica parte da aula seguinte a esse conteúdo. A monitora, que acessa o painel apenas para leitura, contata os estudantes sinalizados.

## 3. Fundamentação e proposta educacional

A proposta fundamenta-se no construtivismo e, em particular, no construcionismo de Papert (1980), segundo o qual a aprendizagem é mais sólida quando o aluno constrói um artefato significativo. Por isso cada trilha termina em um projeto funcional. A aprendizagem significativa de Ausubel (AUSUBEL; NOVAK; HANESIAN, 1980) orienta a sequência das trilhas: o público já domina programação e consumo de APIs, e esses conhecimentos servem de ancoragem para os conceitos novos.

O tutor baseia-se na zona de desenvolvimento proximal de Vygotsky (2007) e no conceito de andaimento de Wood, Bruner e Ross (1976). As dicas são oferecidas em três níveis, de pergunta a indicação, e o apoio é reduzido à medida que o estudante ganha autonomia, de modo a não substituir seu raciocínio. O CS50.ai adota estratégia semelhante (LIU et al., 2024).

Como metodologias ativas, a plataforma adota a aprendizagem baseada em projetos, por meio de desafios derivados de situações profissionais, e admite a sala de aula invertida, com módulos para estudo prévio e aulas dedicadas à prática. O diário de decisões promove a metacognição, ao exigir que o estudante justifique o que aceitou, adaptou ou descartou das sugestões da IA. O retorno por critério fundamenta-se em Hattie e Timperley (2007), para quem a eficácia do feedback depende da forma como é oferecido. Os objetivos de módulos e desafios foram classificados segundo a taxonomia de Bloom revisada (ANDERSON; KRATHWOHL, 2001), com desafios concentrados nos níveis de aplicar, avaliar e criar, e o conteúdo toma como referência o marco da UNESCO (MIAO; SHIOHIRA, 2024).

## 4. Descrição da solução

### 4.1 Objetivo

Apoiar estudantes da fase final de cursos técnicos e superiores de TI no desenvolvimento das competências necessárias para integrar IA ao desenvolvimento de software de forma crítica e ética, por meio de prática orientada em problemas próximos da realidade profissional, e oferecer aos docentes condições de trabalhar o tema nas disciplinas existentes.

### 4.2 Descrição geral e usuários

O AgentLab é uma plataforma web organizada em cinco trilhas progressivas: fundamentos de modelos de linguagem, aplicações com APIs de IA, recuperação de informação (RAG), agentes e ferramentas, e avaliação e testes de respostas de IA. Um módulo transversal trata de ética, segurança e uso crítico. Cada trilha reúne módulos de 15 a 20 minutos e desafios inspirados em situações de trabalho. Destina-se a estudantes, docentes e monitores.

### 4.3 Contexto e forma de utilização

Em cada desafio o estudante percorre quatro etapas: redige o plano do que pretende construir; implementa a solução em um ambiente de execução com acesso controlado a modelos de linguagem, com apoio de um tutor que oferece dicas graduais; recebe a avaliação por testes e por critérios de uso responsável da IA; e registra em um diário as decisões tomadas sobre as sugestões recebidas. O docente cria turmas, atribui desafios com prazo, acompanha o painel e define a cota de uso de IA.

### 4.4 Contribuição esperada

Espera-se converter um aprendizado hoje disperso e autodidata em um percurso com prática, retorno e acompanhamento docente. Ao estudante, a solução oferece critério de uso e um projeto concreto; ao docente, desafios prontos e dados sobre a turma, que permitem atualizar a formação sem aguardar a revisão do currículo; à instituição, previsibilidade de custo por meio do controle de cota.

## 5. Requisitos funcionais e não funcionais

### 5.1 Requisitos funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RF01 | Cadastro e autenticação de usuários com perfis de estudante, professor e monitor | Essencial |
| RF02 | Diagnóstico inicial dos conhecimentos prévios do estudante | Desejável |
| RF03 | Recomendação de trilha a partir do diagnóstico | Desejável |
| RF04 | Trilhas compostas por módulos curtos com conteúdo e exercícios | Essencial |
| RF05 | Desafios práticos baseados em cenários reais de desenvolvimento de software | Essencial |
| RF06 | Elaboração e envio de plano (especificação) antes da implementação do desafio | Essencial |
| RF07 | Ambiente de execução de código com acesso controlado a modelos de linguagem | Essencial |
| RF08 | Tutor com IA que oriente por perguntas e dicas graduais, sem fornecer a solução completa | Essencial |
| RF09 | Avaliação automática das entregas por testes e critérios, com feedback ao estudante | Essencial |
| RF10 | Diário de decisões sobre o uso da IA em cada desafio | Essencial |
| RF11 | Criação de turmas e atribuição de desafios com prazo | Essencial |
| RF12 | Painel com o progresso dos estudantes e as dificuldades mais frequentes da turma | Essencial |
| RF13 | Comentários de professor e monitores nas entregas | Desejável |
| RF14 | Fórum de dúvidas por turma | Desejável |
| RF15 | Portfólio de projetos concluídos, com exportação para o GitHub | Desejável |
| RF16 | Roteiros de aula alinhados às trilhas | Desejável |
| RF17 | Definição e acompanhamento da cota de uso de modelos de linguagem: a turma possui um teto, e cada estudante, um limite individual dentro desse teto | Essencial |

### 5.2 Requisitos não funcionais

| ID | Requisito | Prioridade |
|---|---|---|
| RNF01 | Interface e conteúdo em português, com glossário para termos técnicos em inglês | Essencial |
| RNF02 | Carregamento de páginas em até 3 segundos em conexão de 10 Mbps e resposta do tutor em até 10 segundos | Desejável |
| RNF03 | Funcionamento nos principais navegadores e em notebooks de configuração média, com leitura adaptada ao celular | Desejável |
| RNF04 | Interface conforme a WCAG 2.1, nível AA (W3C, 2018) | Desejável |
| RNF05 | Tratamento de dados pessoais conforme a LGPD, Lei nº 13.709/2018, com resultado de cada estudante visível apenas a ele e aos docentes da turma | Essencial |
| RNF06 | Execução do código dos estudantes em ambiente isolado, sem exposição das chaves de API | Essencial |
| RNF07 | Consumo de modelos de linguagem limitado por estudante, dentro do teto da turma definido no RF17, com prioridade para modelos abertos ou de baixo custo | Essencial |
| RNF08 | Salvamento automático do progresso (essencial); acesso offline aos módulos de leitura (desejável) | Essencial / Desejável |
| RNF09 | Disponibilidade mínima de 99% no período letivo | Desejável |
| RNF10 | Cadastro e atualização de trilhas, módulos e desafios sem alteração do código | Desejável |

### 5.3 Priorização

| Prioridade | Itens | Critério |
|---|---|---|
| Essencial | RF01, RF04 a RF12, RF17 | Compõem o ciclo completo de aprendizagem do estudante, o acompanhamento docente e o controle de custo |
| Essencial (não funcional) | RNF01, RNF05, RNF06, RNF07, RNF08 (salvamento automático) | Condicionam a adoção pela instituição: idioma, proteção de dados, execução segura e limite de consumo |
| Desejável | RF02, RF03, RF13 a RF16 | Agregam valor, mas podem ser entregues em versão posterior |
| Desejável (não funcional) | RNF02, RNF03, RNF04, RNF08 (acesso offline), RNF09, RNF10 | Aprimoram a experiência e a manutenção; contraste e navegação por teclado já foram considerados no protótipo |

### 5.4 Rastreabilidade dos requisitos essenciais

| Requisito | Caso de uso | Tela do protótipo |
|---|---|---|
| RF01 | UC01 Autenticar-se | 01 Login |
| RF04 | UC02 Estudar módulo | 02 Início, 03 Módulo |
| RF05 | UC03 Resolver desafio | 04 Plano |
| RF06 | UC04 Escrever especificação | 04 Plano |
| RF07 | UC05 Executar código com IA | 05 Código e tutor |
| RF08 | UC06 Solicitar dica ao tutor | 05 Código e tutor |
| RF09 | UC07 Enviar entrega e receber feedback | 06 Resultado |
| RF10 | UC08 Registrar diário de decisões | 07 Diário |
| RF11 | UC09 Gerenciar turma, UC10 Atribuir desafio | 08 Turmas, 09 Atribuir |
| RF12 | UC11 Acompanhar painel da turma | 10 Painel |
| RF17 | UC12 Definir cota de uso | 11 Uso da IA |

## 6. Modelagem do sistema

### 6.1 Diagrama de casos de uso

![Diagrama de casos de uso do AgentLab](../img/modelagem/casos-de-uso.png)

Os atores são Estudante, Professor e Monitor, além do Serviço de IA (tutor e modelo de linguagem), ator secundário acionado por UC05 e UC06. O UC03 inclui (include) o UC04 e o UC05, pois a resolução de um desafio exige plano e execução, e o UC06 estende (extend) o UC03, por ser opcional. Foram modelados apenas os casos de uso associados a requisitos essenciais.

### 6.2 Descrição dos principais casos de uso

| UC03 Resolver desafio | |
|---|---|
| Ator | Estudante; ator secundário: Serviço de IA |
| Objetivo | Construir a solução de um desafio atribuído, do plano ao envio |
| Pré-condições | Estudante autenticado e matriculado; desafio atribuído à turma com prazo em aberto |
| Fluxo principal | (1) O estudante seleciona o desafio. (2) O sistema exibe cenário, enunciado e critérios. (3) O estudante redige o plano (UC04). (4) O sistema libera o ambiente de execução. (5) O estudante implementa e executa o código com o modelo (UC05). (6) O estudante envia a entrega (UC07). |
| Fluxos alternativos | 3a. Sem plano enviado, o sistema bloqueia o acesso ao ambiente e informa a pendência. 5a. Com a cota individual esgotada, o ambiente permanece sem acesso ao modelo. 5b. O estudante pode solicitar dica (UC06). 6a. Após o prazo, a entrega é registrada como atrasada ou recusada, conforme configuração do professor. O rascunho é salvo automaticamente em qualquer etapa. |
| Pós-condições | Entrega registrada com plano e código, vinculada à atribuição |
| Requisitos | RF05, RF06, RF07, RF09, RNF06 |

| UC06 Solicitar dica ao tutor | |
|---|---|
| Ator | Estudante; ator secundário: Serviço de IA |
| Objetivo | Obter orientação sem receber a solução pronta |
| Pré-condições | Plano enviado, desafio em resolução e cota individual disponível |
| Fluxo principal | (1) O estudante descreve a dúvida e solicita a dica. (2) O sistema define o nível da dica (1, pergunta; 2, pista; 3, indicação) conforme as dicas já solicitadas. (3) O Serviço de IA recebe a pergunta, o contexto do desafio e a instrução de não revelar a solução. (4) O sistema exibe a resposta, registra a interação e desconta o consumo da cota. |
| Fluxos alternativos | 1a. Se o estudante solicita o código pronto, o tutor recusa e responde com uma pergunta orientadora. 2a. Esgotado o nível 3, o sistema sugere consultar o monitor ou o professor. 3a. Se o Serviço de IA não responde, o sistema informa a falha e não desconta a cota. 4a. Com a cota esgotada, a pergunta não é enviada. |
| Pós-condições | Interação registrada com nível, pergunta, resposta e consumo |
| Requisitos | RF08, RF17, RNF02, RNF07 |

| UC10 Atribuir desafio | |
|---|---|
| Ator | Professor |
| Objetivo | Disponibilizar um desafio a uma turma, com prazo |
| Pré-condições | Professor autenticado, com ao menos uma turma, e catálogo de desafios disponível |
| Fluxo principal | (1) O professor seleciona a turma. (2) O sistema lista os desafios do catálogo. (3) O professor escolhe o desafio. (4) O professor define o prazo e o nível máximo de dica; o sistema exibe resumo com o número de estudantes que serão avisados. (5) O professor confirma. (6) O sistema registra a atribuição, notifica os estudantes e exibe o desafio em sua tela inicial. |
| Fluxos alternativos | 4a. Prazo no passado: o sistema recusa e solicita outra data. 5a. Desafio já atribuído à turma: o sistema oferece alterar o prazo da atribuição existente. 5b. O professor pode cancelar antes de confirmar. |
| Pós-condições | Atribuição vinculando turma, desafio e prazo, visível aos estudantes |
| Requisitos | RF05, RF11 |

| UC11 Acompanhar painel da turma | |
|---|---|
| Atores | Professor e Monitor |
| Objetivo | Identificar estudantes que necessitam de apoio e conceitos com maior índice de erro |
| Pré-condições | Usuário autenticado, com papel de professor ou monitor na turma, e atribuição existente |
| Fluxo principal | (1) O usuário seleciona a turma. (2) O sistema exibe entregas finalizadas, progresso médio e número de estudantes que precisam de ajuda. (3) O sistema apresenta os conceitos com mais erros, calculados a partir dos critérios não atendidos. (4) O usuário consulta a lista de estudantes que precisam de ajuda, com o motivo de cada um. |
| Fluxos alternativos | 2a. Sem entregas, o sistema exibe o progresso nos módulos e informa que os dados de entrega estão pendentes. 4a. O monitor acessa o painel somente para leitura, sem atribuir desafios, exportar dados ou alterar cotas. |
| Pós-condições | Nenhuma alteração de dados |
| Requisitos | RF12, RNF05 |

Os demais casos de uso estão resumidos a seguir.

| Caso de uso | Ator | Descrição | Requisito |
|---|---|---|---|
| UC01 Autenticar-se | Estudante, professor, monitor | Entrada por perfil, com registro do consentimento LGPD | RF01 |
| UC02 Estudar módulo | Estudante | Leitura de módulo curto com glossário e registro de progresso | RF04 |
| UC04 Escrever especificação | Estudante | Redação do plano antes do código, condição para liberar o ambiente (incluído no UC03) | RF06 |
| UC05 Executar código com IA | Estudante, Serviço de IA | Execução isolada com acesso controlado a modelos (incluído no UC03) | RF07 |
| UC07 Enviar entrega e receber feedback | Estudante | Envio da solução e retorno com nota, testes e critérios de uso responsável | RF09 |
| UC08 Registrar diário de decisões | Estudante | Registro de aceite, adaptação ou descarte de cada sugestão da IA, com justificativa; condição para finalizar a entrega | RF10 |
| UC09 Gerenciar turma | Professor | Criação de turmas com nome, disciplina, semestre e turno | RF11 |
| UC12 Definir cota de uso | Professor | Definição do teto da turma e do limite por estudante, com bloqueio do salvamento se a soma dos limites exceder o teto | RF17 |

### 6.3 Modelo entidade-relacionamento

![Modelo entidade-relacionamento do AgentLab](../img/modelagem/der.png)

O modelo possui quinze entidades. Usuários vinculam-se a turmas por MATRICULA, e o professor, por TURMA.professor_id. Trilhas contêm módulos e desafios, e cada desafio possui critérios. A ATRIBUICAO associa turma e desafio com prazo, e cada atribuição recebe entregas, que se relacionam aos critérios (RESULTADO_CRITERIO), às dicas do tutor e ao diário. A turma possui uma COTA por período, e o consumo é registrado em USO_MODELO.

| Entidade | Atributos principais | Finalidade |
|---|---|---|
| USUARIO | id, nome, email, senha_hash, perfil, consentimento_lgpd_em | Pessoa que acessa o sistema |
| TURMA | id, nome, disciplina, semestre, professor_id | Grupo de estudantes de uma disciplina |
| MATRICULA | usuario_id, turma_id, papel | Vínculo de estudante ou monitor com a turma |
| TRILHA | id, titulo, descricao, ordem | Sequência temática de aprendizagem |
| MODULO | id, trilha_id, titulo, conteudo, duracao_min, ordem | Unidade curta de conteúdo |
| PROGRESSO_MODULO | usuario_id, modulo_id, status, atualizado_em | Situação do estudante em cada módulo |
| DESAFIO | id, trilha_id, titulo, cenario, enunciado, nivel_bloom | Problema prático de uma trilha |
| CRITERIO | id, desafio_id, descricao, tipo, peso | Item de avaliação: teste ou uso crítico da IA |
| ATRIBUICAO | id, turma_id, desafio_id, prazo | Disponibilização de um desafio a uma turma |
| ENTREGA | id, atribuicao_id, estudante_id, especificacao, codigo, status, enviada_em | Solução de um estudante a uma atribuição |
| RESULTADO_CRITERIO | entrega_id, criterio_id, atendido, comentario | Resultado de cada critério em uma entrega |
| INTERACAO_TUTOR | id, entrega_id, nivel_dica, pergunta, resposta, tokens, criada_em | Registro de cada dica solicitada |
| REGISTRO_DIARIO | id, entrega_id, sugestao_ia, decisao, justificativa | Entrada do diário de decisões |
| COTA | id, turma_id, limite_tokens_turma, limite_por_estudante, periodo | Teto da turma e limite individual (RF17) |
| USO_MODELO | id, usuario_id, turma_id, tokens, data | Consumo de modelos por usuário e turma |

## 7. Design e prototipação

### 7.1 Decisões de design

O protótipo é de alta fidelidade e navegável. Os componentes de interface derivam da biblioteca aberta Untitled UI React, utilizada com a anatomia original e com adaptação apenas dos tokens visuais, e o tom da interação toma como referência o aplicativo Headspace: fundo areia, cor principal laranja-pêssego, formas arredondadas, linguagem simples ("plano", "uso da IA") e uma única ação principal por tela. Cada tela do desafio indica a etapa em curso (Plano, Código, Resultado e Diário), e as etapas seguintes permanecem bloqueadas até a conclusão da anterior. Toda a interface está em português, com glossário para termos técnicos (RNF01), e foram observados contraste e navegação por teclado, conforme a WCAG 2.1 (W3C, 2018). Há também modo escuro.

### 7.2 Fluxos de interação

Fluxo do estudante:

1. Login com escolha de perfil e consentimento LGPD (tela 01).
2. Consulta à tela inicial, com módulo em andamento, desafio com prazo e uso da IA (tela 02).
3. Leitura do módulo, com glossário (tela 03).
4. Redação e envio do plano do desafio (tela 04).
5. Execução do código e consulta ao tutor (tela 05).
6. Consulta ao resultado e envio da entrega (tela 06).
7. Registro do diário e finalização da entrega (tela 07).

Fluxo do professor:

1. Login com perfil de professor (tela 01).
2. Criação e consulta de turmas (tela 08).
3. Atribuição de desafio com prazo (tela 09).
4. Consulta ao painel da turma (tela 10).
5. Definição do teto e dos limites de uso da IA (tela 11).

### 7.3 Telas

![Tela 01: login (UC01)](../img/telas/01-login.png)

Perfil, credenciais e consentimento LGPD, com ilustração acolhedora.

![Tela 02: início do estudante (UC02)](../img/telas/02-inicio.png)

Módulo em andamento, desafio com prazo e etapas, sequência semanal e uso da IA no mês.

![Tela 03: módulo (UC02)](../img/telas/03-modulo.png)

Leitura em uma coluna, com glossário ao passar o cursor e índice com progresso.

![Tela 04: plano do desafio, passo 1 de 4 (UC03, UC04)](../img/telas/04-especificacao.png)

Cenário do desafio e plano em quatro perguntas; as etapas seguintes permanecem bloqueadas.

![Tela 05: código e tutor, passo 2 de 4 (UC05, UC06)](../img/telas/05-ambiente-tutor.png)

Editor, resultado da execução e tutor com dicas em três níveis, que recusa fornecer o código pronto.

![Tela 05 em modo escuro](../img/telas/05-ambiente-tutor-dark.png)

Mesma tela no modo escuro.

![Tela 06: resultado, passo 3 de 4 (UC07)](../img/telas/06-resultado.png)

Nota preliminar, orientações de melhoria e, em blocos recolhíveis, testes e critérios de uso responsável.

![Tela 07: diário de decisões, passo 4 de 4 (UC08)](../img/telas/07-diario.png)

Registro de aceite, adaptação ou descarte de cada sugestão da IA, com justificativa.

![Tela 08: turmas (UC09)](../img/telas/08-turmas.png)

Turmas do professor e janela de criação de turma, com cota padrão.

![Tela 09: atribuir desafio (UC10)](../img/telas/09-atribuir.png)

Escolha da turma, do desafio e do prazo, com resumo fixo.

![Tela 10: painel da turma (UC11)](../img/telas/10-painel.png)

Indicadores da turma, estudantes que precisam de ajuda e conceitos com mais erros.

![Tela 11: uso da IA (UC12)](../img/telas/11-cota.png)

Consumo do mês e definição do teto da turma e do limite por estudante, com verificação da soma.

### 7.4 Limitações do protótipo

O protótipo é navegável e de alta fidelidade, mas não é um sistema funcional. Os itens a seguir são simulados com dados pré-definidos:

- **Tutor de IA:** as dicas e as recusas de fornecer código são respostas escritas previamente. Nenhum modelo de linguagem é chamado.
- **Execução de código:** o resultado exibido no console é fixo.
- **Correção automática:** a nota, os testes e os critérios de uso responsável da IA são valores definidos antecipadamente.
- **Dados:** usuários, turmas, painel e consumo de IA são fictícios, e o progresso fica salvo apenas no navegador.
- **Fluxos alternativos:** situações como cota esgotada e entrega atrasada, descritas na seção 6, não aparecem nas telas.

O objetivo do protótipo é demonstrar o fluxo de interação e a organização da informação, não a qualidade das respostas da IA. A integração com um modelo de linguagem real é um dos próximos passos do projeto.

## 8. Referências

ANDERSON, L. W.; KRATHWOHL, D. R. (ed.). **A taxonomy for learning, teaching, and assessing**: a revision of Bloom's taxonomy of educational objectives. New York: Longman, 2001.

AUSUBEL, D. P.; NOVAK, J. D.; HANESIAN, H. **Psicologia educacional**. Rio de Janeiro: Interamericana, 1980.

BRASIL. Ministério da Educação. **Base Nacional Comum Curricular**. Brasília: MEC, 2018.

BRASIL. Conselho Nacional de Educação. Câmara de Educação Básica. **Resolução CNE/CEB nº 1, de 4 de outubro de 2022**. Institui normas sobre Computação na Educação Básica, complemento à BNCC. Brasília: CNE, 2022.

BRASIL. **Lei nº 13.709, de 14 de agosto de 2018**. Lei Geral de Proteção de Dados Pessoais (LGPD). Diário Oficial da União, Brasília, 15 ago. 2018. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm. Acesso em: 22 out. 2026.

CETIC.BR. **Pesquisa sobre o uso das tecnologias de informação e comunicação nas escolas brasileiras**: TIC Educação 2024. São Paulo: Comitê Gestor da Internet no Brasil, 2025. Disponível em: https://www.cetic.br/media/docs/publicacoes/2/pt/20251027173400/tic_educacao_2024_livro_eletronico.pdf. Acesso em: 22 out. 2026.

DEEPLEARNING.AI. **Building agentic RAG with LlamaIndex**. Short course. [s.d.]. Disponível em: https://www.deeplearning.ai/courses/building-agentic-rag-with-llamaindex. Acesso em: 22 out. 2026.

HATTIE, J.; TIMPERLEY, H. The power of feedback. **Review of Educational Research**, v. 77, n. 1, p. 81-112, 2007. DOI: 10.3102/003465430298487.

HUGGING FACE. **AI Agents Course**. [s.d.]. Disponível em: https://huggingface.co/learn/agents-course/unit0/introduction. Acesso em: 22 out. 2026.

LIU, R. et al. Teaching CS50 with AI: leveraging generative artificial intelligence in computer science education. In: ACM TECHNICAL SYMPOSIUM ON COMPUTER SCIENCE EDUCATION, 55., 2024, Portland. **Proceedings** [...]. New York: ACM, 2024. p. 750-756. DOI: 10.1145/3626252.3630938.

MIAO, F.; SHIOHIRA, K. **AI competency framework for students**. Paris: UNESCO, 2024.

MICROSOFT. **Generative AI for beginners**: 21 lessons. [s.d.]. Disponível em: https://github.com/microsoft/generative-ai-for-beginners. Acesso em: 22 out. 2026.

PAPERT, S. **Mindstorms**: children, computers, and powerful ideas. New York: Basic Books, 1980.

VYGOTSKY, L. S. **A formação social da mente**. 7. ed. São Paulo: Martins Fontes, 2007.

W3C. WORLD WIDE WEB CONSORTIUM. **Web Content Accessibility Guidelines (WCAG) 2.1**. W3C Recommendation, 5 jun. 2018. Disponível em: https://www.w3.org/TR/WCAG21/. Acesso em: 22 out. 2026.

WOOD, D.; BRUNER, J. S.; ROSS, G. The role of tutoring in problem solving. **Journal of Child Psychology and Psychiatry**, v. 17, n. 2, p. 89-100, 1976. DOI: 10.1111/j.1469-7610.1976.tb00381.x.

WORLD ECONOMIC FORUM. **Future of Jobs Report 2025**. Geneva: WEF, 2025. Comunicado de lançamento disponível em: https://weforum.org/press/2025/01/future-of-jobs-report-2025-78-million-new-job-opportunities-by-2030-but-urgent-upskilling-needed-to-prepare-workforces/. Acesso em: 22 out. 2026.
