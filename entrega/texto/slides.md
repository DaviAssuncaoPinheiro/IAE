# AgentLab: roteiro de slides (AP1)

Equipe: Davi Guilherme, Rafael Santos e Pedro Yutaro. Tempo sugerido: cerca de 12 minutos de slides mais 3 a 4 minutos de demonstração. Imagens em `entrega/img/`.

## Slide 1. Capa
- AgentLab: aprender a integrar IA ao software com critério
- Informática Aplicada à Educação I
- Davi Guilherme, Rafael Santos e Pedro Yutaro

Imagem: 01-login.png (miniatura ao fundo, opcional)
Fala: Davi

## Slide 2. O problema
- Cursos de TI ensinam sintaxe e modelagem; o trabalho já inclui LLMs e agentes
- O egresso usa IA sem critério para avaliar o que recebe
- O aprendizado hoje é solto e autodidata
- Professor sem material pronto nem formação em IA aplicada

Imagem: nenhuma (texto e um ícone)
Fala: Pedro

## Slide 3. Evidências
- WEF 2025: 170 milhões de postos criados e 92 milhões extintos até 2030; quase 40% das competências mudam
- Cetic.br 2024: 7 em 10 alunos do ensino médio usam IA generativa em tarefas escolares; cerca de 1 em 3 recebeu orientação
- Limite: dados sobre ensino técnico e superior de TI são indiretos

Imagem: nenhuma (dois números em destaque)
Fala: Pedro

## Slide 4. Soluções existentes
- CS50.ai: tutor que guia sem entregar a resposta, mas para curso introdutório
- Hugging Face, DeepLearning.AI e Microsoft: bom conteúdo técnico para estudo individual
- Falta: especificação antes do código, uso crítico avaliado e acompanhamento do professor

Imagem: tabela comparativa simples (criar no slide)
Fala: Pedro

## Slide 5. Público-alvo e usuários
- Estudantes da fase final de cursos técnicos e superiores de TI
- Professor como mediador; monitor como apoio
- Instituição, coordenação e mercado como stakeholders
- Personas: Lucas (estudante), Profa. Márcia, Bianca (monitora)

Imagem: nenhuma (três cartões de persona)
Fala: Rafael

## Slide 6. Objetivo e proposta
- Desenvolver competências para integrar IA ao software de forma crítica e ética
- Cinco trilhas e um módulo de ética, com desafios reais
- Especificação, execução, tutor, avaliação e diário de decisões
- Painel e cota para o professor

Imagem: 02-inicio.png
Fala: Davi

## Slide 7. Fundamentação educacional
- Construcionismo (Papert) e aprendizagem baseada em projetos
- Aprendizagem significativa (Ausubel): parte do que o aluno já sabe
- Andaimento e ZDP (Vygotsky; Wood, Bruner e Ross): dicas graduais
- Feedback formativo (Hattie e Timperley) e Bloom revisada; UNESCO 2024 como referência

Imagem: 05-ambiente-tutor.png
Fala: Rafael

## Slide 8. Principais requisitos
- Essenciais: RF01, RF04 a RF12 e RF17
- Especificação antes do código (RF06) e tutor sem solução pronta (RF08)
- Cota: teto da turma e limite por estudante (RF17 e RNF07)
- Não funcionais: português, LGPD, execução isolada; offline é desejável

Imagem: tabela de rastreabilidade (documentacao.md, seção 5.4)
Fala: Davi

## Slide 9. Modelagem: casos de uso
- Atores: Estudante, Professor, Monitor e Serviço de IA
- UC03 inclui UC04 e UC05; UC06 estende UC03
- Cobrem só os requisitos essenciais

Imagem: casos-de-uso.png
Fala: Rafael

## Slide 10. Modelagem: DER
- 15 entidades em quatro blocos: pessoas, conteúdo, trabalho do estudante e uso da IA
- ENTREGA liga atribuição, critérios, dicas do tutor e diário
- COTA e USO_MODELO sustentam a regra de limites

Imagem: der.png
Fala: Pedro

## Slide 11. Decisões de design
- Português, glossário e linguagem simples
- Cuidados de acessibilidade segundo a WCAG 2.1
- Bloqueio da implementação até a especificação ser enviada
- IA e correção simuladas no protótipo

Imagem: 04-especificacao.png
Fala: Davi

## Slide 12. Demonstração do protótipo
- Fluxo do estudante: login, módulo, especificação, tutor, resultado, diário
- Fluxo do professor: turma, atribuição, painel, cota

Imagem: 11 telas em sequência (ver roteiro abaixo)
Fala: Davi (estudante) e Rafael (professor), com Pedro conduzindo os cliques

## Slide 13. Próximos passos e encerramento
- Diagnóstico inicial, comentários, fórum, portfólio e roteiros de aula
- Integração real com modelos e correção automática
- Validar com um professor e uma turma
- Perguntas

Imagem: 10-painel.png
Fala: Pedro

## Divisão de falas
Davi: slides 1, 6, 8, 11 e abertura da demonstração. Rafael: slides 5, 7, 9 e fluxo do professor. Pedro: slides 2, 3, 4, 10 e 13. Cada integrante deve saber responder sobre qualquer slide (ver perguntas.md).

## Roteiro de demonstração (3 a 4 minutos)

Preparação: protótipo aberto na tela 01, janela em tela cheia, sem abas extras. Avisar que IA e correção são simuladas.

1. (0:00) Davi, tela 01. Entrar como estudante, aceitar o consentimento LGPD. Dizer que o perfil muda o que a pessoa vê.
2. (0:20) Tela 02. Mostrar trilha, progresso e o desafio com prazo. Abrir o módulo (tela 03) e o glossário, em poucos segundos.
3. (0:50) Tela 04. Abrir o desafio de triagem de chamados. Mostrar o bloqueio da implementação e escrever a especificação resumida. Enviar.
4. (1:20) Tela 05. Rodar o código, pedir a dica de nível 1 e mostrar que é uma pergunta. Digitar "me passa o código pronto" e mostrar a recusa do tutor. Apontar o contador de cota (tokens restantes de 50.000).
5. (1:50) Telas 06 e 07. Mostrar a nota preliminar, os testes e os critérios de uso crítico. No diário, registrar uma decisão com justificativa e mostrar que só então a entrega pode ser finalizada.
6. (2:20) Rafael, tela 01 como professor, depois tela 08. Abrir Criar turma e mostrar a cota padrão informada na janela.
7. (2:40) Tela 09. Escolher a turma (Projeto Integrador II), o desafio e o prazo e atribuir.
8. (3:00) Tela 10. Mostrar o painel da Turma A: situação por aluno, conceito com mais erros (validação da saída do modelo) e quem precisa de atenção. Dizer o que o professor faria com isso.
9. (3:30) Tela 11. Mostrar o teto da turma, o limite por estudante e a conferência da soma. Se houver tempo, entrar como monitor e mostrar o painel só para leitura. Encerrar dizendo que esses fluxos cobrem os requisitos essenciais.

Plano B: se o protótipo falhar, usar as imagens 01 a 11 em sequência, contando o mesmo percurso.
