# Plano por módulos

Ordem de execução. Cada módulo só começa quando os anteriores de que depende estão prontos.

## Visão geral

| Ordem | Módulo | Depende de | Fase |
|---|---|---|---|
| M0 | Ajuste do escopo e da modelagem | Nada | 1 |
| M1 | Fundação: servidor, banco e login | M0 | 1 |
| M2 | Motor de IA e cota | M1 | 1 |
| M3 | Especificação que vira teste | M1 | 1 |
| M4 | Oficina de agentes | M2, M3 | 1 |
| M5 | Execução com rastro | M4 | 1 |
| M6 | Banca de testes e nota | M5 | 1 |
| M7 | Tutor socrático real | M2, M5 | 1 |
| M8 | Diário e portfólio | M6 | 2 |
| M9 | Professor: turmas, painel e mapa de competências | M6 | 2 |
| M10 | Aula pronta e trilha do professor | M9 | 2 |
| M11 | Conteúdo: trilhas, módulos e 3 desafios | M4 | 2 |

Fase 1 entrega um desafio completo com IA real, do problema à nota. Fase 2 completa o lado do professor e o conteúdo.

## M0 Ajuste do escopo e da modelagem

| Item | Conteúdo |
|---|---|
| Objetivo | Alinhar documentação e diagramas à proposta de oficina de agentes |
| Entregas | 1. Requisitos RF18 a RF23 incluídos e RF16 promovido a Essencial. 2. Casos de uso UC13 a UC17 no diagrama. 3. Entidades AGENTE, CASO_TESTE, EXECUCAO, COMPETENCIA, DESAFIO_COMPETENCIA, ROTEIRO_AULA e FERRAMENTA no DER. 4. Tabela de rastreabilidade ficha, requisito, caso de uso e tela. |
| Pronto quando | Cada exigência F1 a F9 da ficha aponta para pelo menos um requisito e uma tela |

## M1 Fundação

| Item | Conteúdo |
|---|---|
| Objetivo | Tirar o protótipo do navegador e ter dados reais |
| Entregas | 1. Banco Postgres com o DER atualizado. 2. Login real com perfis estudante, professor e monitor. 3. Registro do consentimento LGPD. 4. Regras de acesso: estudante vê só o próprio resultado, professor vê a turma, monitor só lê. 5. Salvamento automático no servidor. 6. Front atual ligado à API. |
| Sugestão técnica | Supabase (Postgres, Auth e funções no servidor) com o front React atual |
| Pronto quando | Dois navegadores diferentes veem os mesmos dados da mesma turma |

## M2 Motor de IA e cota

| Item | Conteúdo |
|---|---|
| Objetivo | Toda chamada a modelo passa por um único ponto seguro |
| Entregas | 1. Proxy no servidor com a chave do provedor guardada fora do front. 2. Contagem de tokens e custo por chamada. 3. Bloqueio quando o limite do estudante ou o teto da turma acaba. 4. Registro em USO_MODELO. 5. Tela de cota do professor ligada a dados reais. |
| Pronto quando | Um estudante sem cota recebe bloqueio e o professor vê o consumo atualizado |

## M3 Especificação que vira teste

| Item | Conteúdo |
|---|---|
| Objetivo | Desenvolvimento guiado por especificação de verdade |
| Entregas | 1. Formulário estruturado: objetivo, entradas, saídas, regras, etapas, critérios de aceite, riscos. 2. Campo Etapas para decompor o problema em passos. 3. Cada critério de aceite vira um caso de teste com entrada e resultado esperado. 4. Lista de testes gerados visível ao estudante. 5. Montagem bloqueada até a especificação ser enviada. |
| Pronto quando | Mudar um critério muda o teste correspondente na lista |

## M4 Oficina de agentes

| Item | Conteúdo |
|---|---|
| Objetivo | O estudante cria e customiza o próprio agente |
| Entregas | 1. Quadro com blocos ligáveis: Instruções, Modelo, Ferramentas, Conhecimento, Memória, Proteções, Etapas. 2. Painel lateral de configuração de cada bloco. 3. Catálogo de ferramentas simuladas por empresa fictícia. 4. Validação do agente antes de rodar. 5. Versões do agente salvas em AGENTE. 6. Modo código opcional exibindo o agente equivalente em Python. |
| Pronto quando | O estudante monta um agente do zero e ele roda sem tocar em código |

## M5 Execução com rastro

| Item | Conteúdo |
|---|---|
| Objetivo | Mostrar como o agente funciona por dentro |
| Entregas | 1. Motor que executa a configuração do agente com chamada de ferramentas. 2. Linha do tempo de passos: entrada, decisão, ferramenta chamada, resultado, saída. 3. Tokens, tempo e custo por passo. 4. Destaque do passo onde algo deu errado. 5. Registro em EXECUCAO. |
| Pronto quando | O estudante aponta na linha do tempo em qual passo o agente errou |

## M6 Banca de testes e nota

| Item | Conteúdo |
|---|---|
| Objetivo | Avaliação real por critério |
| Entregas | 1. Execução em lote dos testes de aceite, ocultos e adversariais. 2. Checagens exatas: formato, valores permitidos, dados pessoais. 3. Juiz por IA com rubrica para o que não é exato. 4. Quatro notas: Funciona, Seguro, Ético, Custo. 5. Retorno por critério ao estudante. 6. Gravação em RESULTADO_CRITERIO. |
| Pronto quando | Um agente sem proteção de dados reprova no teste de CPF |

## M7 Tutor socrático real

| Item | Conteúdo |
|---|---|
| Objetivo | Tutor com modelo real que orienta sem dar resposta |
| Entregas | 1. Instrução fixa de não revelar solução. 2. Contexto do desafio, da especificação, do agente e do último rastro. 3. Níveis de dica 1, 2 e 3 com limite definido pelo professor. 4. Recusa de pedido de solução pronta. 5. Registro em INTERACAO_TUTOR com consumo da cota. |
| Pronto quando | Pedir o código pronto gera uma pergunta orientadora e não a solução |

## M8 Diário e portfólio

| Item | Conteúdo |
|---|---|
| Objetivo | Reflexão crítica e prova de competência para o mercado |
| Entregas | 1. Diário preenchido a partir das sugestões reais do tutor. 2. Entrega só fecha com diário completo. 3. Cartão do agente com especificação, blocos, notas e decisões. 4. Exportação para repositório GitHub com README. |
| Pronto quando | O estudante compartilha um link público do agente com as notas |

## M9 Professor: turmas, painel e mapa de competências

| Item | Conteúdo |
|---|---|
| Objetivo | Acompanhamento com dados reais |
| Entregas | 1. Turmas, convite e atribuição com prazo ligados ao banco. 2. Painel com quem precisa de ajuda e onde a turma mais erra. 3. Mapa de competências: estudantes por competência, com cores. 4. Comentários do professor e do monitor na entrega. 5. Monitor em modo somente leitura. |
| Pronto quando | O professor identifica em um clique a competência mais fraca da turma |

## M10 Aula pronta e trilha do professor

| Item | Conteúdo |
|---|---|
| Objetivo | Compensar a falta de formação docente |
| Entregas | 1. Roteiro de aula de 50 minutos por desafio: abertura, demonstração, prática, fechamento. 2. Perguntas de discussão e erros comuns. 3. Biblioteca de desafios filtrada por disciplina. 4. Modo docente: o professor faz o desafio antes da turma. |
| Pronto quando | Um professor sem formação em IA conduz uma aula só com o roteiro |

## M11 Conteúdo

| Item | Conteúdo |
|---|---|
| Objetivo | Conteúdo suficiente para um semestre piloto |
| Entregas | 1. Cinco trilhas e o módulo de ética com módulos de 15 a 20 minutos. 2. Três desafios completos: triagem de chamados, atendente da loja, assistente do manual interno. 3. Catálogo de testes adversariais. 4. Lista de competências ligada aos desafios. 5. Cadastro de conteúdo sem alterar código. |
| Pronto quando | Os três desafios rodam do problema ao portfólio |
