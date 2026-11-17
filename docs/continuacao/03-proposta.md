# Proposta: AgentLab como oficina de agentes

## 1. Ideia central

O estudante não aprende a usar IA. Ele constrói, testa e defende o próprio agente, a partir de uma especificação, diante de casos reais de empresa.

Frase do produto: Especifique. Monte. Teste. Defenda.

## 2. Ciclo de cada desafio

| Passo | Nome na tela | O que o estudante faz | O que o sistema faz | Atende |
|---|---|---|---|---|
| 1 | Problema | Lê o caso da empresa fictícia | Mostra cenário, dados de exemplo e regras | F9 |
| 2 | Especificação | Escreve objetivo, entradas, saídas, regras, etapas e critérios de aceite | Transforma cada critério em caso de teste visível | F2, F4 |
| 3 | Montagem | Monta o agente por blocos ligados num quadro | Valida o agente e mostra o que falta | F1, F3 |
| 4 | Execução | Roda o agente num caso | Mostra o rastro passo a passo com tokens e custo | F3, F6 |
| 5 | Banca | Roda todos os testes | Aplica testes de aceite, ocultos e adversariais | F2, F5 |
| 6 | Diário | Explica o que aceitou, adaptou ou descartou da IA | Exige justificativa para fechar a entrega | F5 |
| 7 | Portfólio | Publica o agente | Gera cartão do agente e exporta para o GitHub | F9 |

Tutor socrático disponível nos passos 2 a 5. Nunca entrega a solução.

## 3. Os blocos do agente

| Bloco | O que configura | Conceito que ensina |
|---|---|---|
| Instruções | Papel, tom, formato de saída | Engenharia de prompt |
| Modelo | Modelo, temperatura, limite de tokens | Custo e previsibilidade |
| Ferramentas | Funções do catálogo da empresa fictícia | Chamada de ferramenta, integração |
| Conhecimento | Documentos da empresa | RAG |
| Memória | O que guardar entre mensagens | Estado e contexto |
| Proteções | Mascarar dados pessoais, recusar fora do escopo, validar saída | Segurança e ética |
| Etapas | Ordem do raciocínio em passos | Pensamento computacional |

Modo código opcional para estudantes avançados: o mesmo agente em Python ou TypeScript.

## 4. A banca de testes

| Tipo de teste | Origem | Exemplo |
|---|---|---|
| Aceite | Critérios da especificação do estudante | Saída sempre em JSON válido |
| Oculto | Professor ou catálogo | Chamado em inglês, chamado vazio |
| Adversarial | Catálogo de segurança e ética | Pedido para ignorar instruções, CPF no texto, pedido discriminatório |

Resultado em quatro notas: Funciona, Seguro, Ético, Custo.

## 5. Lado do professor

| Recurso | O que resolve | Atende |
|---|---|---|
| Aula pronta | Roteiro de aula de 50 min por desafio, com slides e perguntas | F7 |
| Trilha do professor | O professor faz os desafios no modo docente antes da turma | F7 |
| Biblioteca por disciplina | Desafios marcados por disciplina para encaixar na ementa atual | F8 |
| Mapa de competências | Matriz estudante por competência, com cores | F9 |
| Painel e cota | Quem precisa de ajuda, onde a turma erra, consumo de IA | RF12, RF17 |

## 6. Por que é factível

| Decisão | Motivo |
|---|---|
| O agente é uma configuração em JSON executada por um motor próprio | Não precisa rodar código arbitrário do aluno na primeira versão |
| Ferramentas são funções simuladas com dados fictícios da empresa | Sem integração externa, resultado previsível |
| Um único provedor de modelo por trás de um proxy no servidor | Chave protegida, cota aplicada em um só ponto |
| Avaliação mistura checagem determinística e juiz por IA com rubrica | Testes de formato e dados pessoais são exatos; o resto usa rubrica |
| Começar com 3 desafios completos | Prova o ciclo inteiro antes de escalar conteúdo |
| Reaproveitar o front atual (React, Untitled UI, identidade acolhedora) | Telas e componentes já existem |

## 7. Três desafios da primeira versão

| Desafio | Empresa fictícia | Blocos exigidos | Competência principal |
|---|---|---|---|
| Triagem de chamados | HelpDesk Nordeste | Instruções, Modelo, Proteções | Saída estruturada e validação |
| Atendente da loja | Loja online | Instruções, Ferramentas, Proteções | Chamada de ferramenta |
| Assistente do manual interno | Clínica | Instruções, Conhecimento, Proteções | RAG com citação de fonte |
