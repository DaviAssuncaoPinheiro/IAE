# Diagnóstico do sistema atual

Base analisada: ficha da Etapa I, documentação AP1, apresentação AP1, diagrama de casos de uso, DER e código do protótipo em `prototipo/`.

## 1. O que o sistema faz hoje

| Parte | Situação |
|---|---|
| Login com perfil e LGPD | Pronto, simulado |
| Trilhas e módulo de leitura com glossário | Pronto, conteúdo fixo |
| Desafio em 4 passos: plano, código, resultado, diário | Pronto, um único desafio (triagem de chamados) |
| Execução do código | Saída fixa. Nada roda de verdade |
| Tutor com 3 níveis de dica | Respostas fixas. Nenhum modelo é chamado |
| Nota e testes | Valores fixos |
| Turmas, atribuição, painel, cota | Telas prontas, dados fixos, salvos só no navegador |
| Back-end, banco, autenticação real | Não existe |

## 2. Por que o sistema parece pouco claro

| Causa | Efeito |
|---|---|
| O centro do produto é um editor de código com uma chamada ao modelo | Parece um curso de Python com IA, não uma plataforma de agentes |
| O estudante nunca cria um agente | A ficha pede criar, integrar e customizar o próprio agente (F3). Não acontece |
| O plano tem 4 perguntas soltas que não viram nada | Não é desenvolvimento guiado por especificação (F2). A especificação não gera teste nem orienta a montagem |
| Não há como ver o que o modelo fez por dentro | O estudante não entende o funcionamento (F3) |
| Ética aparece só no diário e num módulo de leitura | Ética não é testada na prática (F5) |
| Pensamento computacional não aparece em nenhuma tela | F4 não é atendido |
| O professor só administra turma e cota | A falta de formação docente (F7) não é tratada |
| Não há ligação com competências do mercado | F9 fica só no discurso |
| Tudo é simulado | Não dá para provar que o aluno aprende |

## 3. Cobertura da ficha

| Código | Exigência | Hoje | Falta |
|---|---|---|---|
| F1 | Integrar IA ao software | Parcial | Chamada real a modelo e integração com ferramentas |
| F2 | Desenvolvimento guiado por especificação | Fraco | Especificação estruturada que gera casos de teste |
| F3 | Criar, integrar e customizar o próprio agente | Ausente | Oficina de montagem do agente |
| F4 | Pensamento computacional | Ausente | Decomposição do problema em etapas que viram blocos do agente |
| F5 | Ética e senso crítico | Fraco | Casos de teste de segurança, privacidade e viés que reprovam o agente |
| F6 | Além do uso instrumental | Parcial | Ver o rastro interno de cada execução |
| F7 | Formação docente | Ausente | Trilha do professor e aula pronta |
| F8 | Encaixe no currículo rígido | Parcial | Desafios mapeados por disciplina, plugáveis na ementa |
| F9 | Prática do mercado | Parcial | Mapa de competências e portfólio exportável |

## 4. Requisitos da documentação ainda não cumpridos

| Requisito | Situação |
|---|---|
| RF01 Autenticação real | Simulado |
| RF07 Execução com acesso controlado a modelos | Simulado |
| RF08 Tutor com IA | Simulado |
| RF09 Avaliação automática | Simulado |
| RF12 Painel com dados reais | Simulado |
| RF15 Portfólio | Não feito |
| RF16 Roteiros de aula | Não feito |
| RF17 Cota aplicada de verdade | Só tela |
| RNF05 LGPD no servidor | Não feito |
| RNF06 Execução isolada sem expor chave | Não feito |
| RNF07 Limite de consumo aplicado | Não feito |
| RNF08 Salvamento automático no servidor | Só no navegador |

## 5. Mudanças necessárias na modelagem

Requisitos novos:

| ID | Requisito | Prioridade |
|---|---|---|
| RF18 | Montar o próprio agente por blocos: instruções, modelo, ferramentas, conhecimento, memória e proteções | Essencial |
| RF19 | Mostrar o rastro de cada execução: passos, chamadas de ferramenta, tokens e custo | Essencial |
| RF20 | Gerar casos de teste a partir dos critérios da especificação | Essencial |
| RF21 | Testar o agente com casos de segurança, privacidade e viés | Essencial |
| RF22 | Mapa de competências por estudante e por turma | Essencial |
| RF23 | Trilha de formação do professor | Desejável |
| RF16 | Roteiros de aula: sobe de Desejável para Essencial | Essencial |

Entidades novas no DER:

| Entidade | Atributos principais | Finalidade |
|---|---|---|
| AGENTE | id, entrega_id, versao, configuracao_json, criado_em | Agente montado pelo estudante |
| CASO_TESTE | id, desafio_id, criterio_id, tipo [aceite, oculto, adversarial], entrada, esperado | Teste gerado da especificação ou definido pelo professor |
| EXECUCAO | id, agente_id, caso_teste_id, rastro_json, tokens, custo, aprovado, criada_em | Cada rodada do agente |
| COMPETENCIA | id, nome, descricao | Competência do mercado |
| DESAFIO_COMPETENCIA | desafio_id, competencia_id, peso | Quais competências o desafio treina |
| ROTEIRO_AULA | id, desafio_id, disciplina, duracao_min, conteudo | Aula pronta para o professor |
| FERRAMENTA | id, nome, descricao, esquema_json | Ferramenta que o agente pode usar |

Casos de uso novos: UC13 Montar agente, UC14 Ver rastro da execução, UC15 Rodar banca de testes, UC16 Consultar mapa de competências, UC17 Usar aula pronta.
