# Avaliação heurística (Nielsen) · AgentLab

Revisão feita tela a tela sobre a versão publicada em **https://agentlab-omega.vercel.app**, seguindo as
referências de design (`REFERENCIAS_DESIGN.md`: Untitled UI + princípios do Headspace).
Escala de severidade usada para o que foi encontrado: 0 = sem problema · 1 = cosmético · 2 = menor · 3 = maior · 4 = catástrofe.

Telas avaliadas: Login · Início · Aulas · Aula (1 a 4, com atividades) · Plano · Montar · Resultado · Diário ·
Turmas · Atribuir desafio · Painel da turma · Uso da IA · Painel do monitor · versões de celular (390 px).

## Resumo

| # | Heurística | Situação | Problemas encontrados → corrigidos | Teste que comprova |
|---|---|---|---|---|
| 1 | Visibilidade do estado do sistema | ✅ Atende | 2 | CA-04, CA-06, CA-07 |
| 2 | Correspondência com o mundo real | ✅ Atende | 4 | revisão de texto |
| 3 | Controle e liberdade do usuário | ✅ Atende | 2 | CA-07, CA-08, CA-12 |
| 4 | Consistência e padrões | ✅ Atende | 4 | revisão visual |
| 5 | Prevenção de erros | ✅ Atende | 2 | CA-02, CA-04, CA-05, CA-07, CA-10, CA-16 |
| 6 | Reconhecer em vez de lembrar | ✅ Atende | 1 | revisão visual |
| 7 | Flexibilidade e eficiência de uso | ✅ Atende | 1 | revisão funcional |
| 8 | Estética e design minimalista | ✅ Atende | 5 | revisão visual |
| 9 | Ajudar a reconhecer, diagnosticar e corrigir erros | ✅ Atende | 2 | CA-06, CA-13, CA-16, CA-19 |
| 10 | Ajuda e documentação | ✅ Atende | 1 | revisão funcional |

---

## 1. Visibilidade do estado do sistema
O sistema sempre informa o que está acontecendo, com retorno rápido.

**Evidências**
- Barra lateral mostra "Salvo às 21:48" / "Salvando…" (salvamento automático).
- Aulas: barra "Nesta aula" com % lido e marcação de cada seção; lista "Todas as aulas" com concluídas.
- Desafio: indicador "Passo X de 4" e etapas Plano → Montar → Resultado → Diário com concluído/bloqueado.
- Montar: estado do teste ("Ainda não testou", "Rodando os 8 chamados…", "Teste 3 · simulador"), selo "X de 7 critérios" e situação de cada chamado.
- Diário: círculo "0/3" e lista do que falta para finalizar.
- Toasts confirmam ações (aula concluída, plano enviado, entrega enviada, turma criada).

**Corrigido nesta revisão**
- (sev. 3) Depois de mudar um bloco, o resultado antigo parecia atual. Agora aparece "Você mudou os blocos. Teste de novo" e o resultado fica esmaecido.
- (sev. 2) Toasts ficavam por cima de botões e "vazavam" para a tela seguinte. Agora ficam no canto e somem ao trocar de tela.

## 2. Correspondência entre o sistema e o mundo real
Linguagem do estudante, não do sistema.

**Evidências**
- "Plano" em vez de "Especificação", "Montar" em vez de "Implementação", "Uso da IA" em vez de "tokens", "Uso responsável da IA" em vez de "critérios de uso crítico".
- Cenário real (HelpDesk Nordeste, 1.200 chamados/dia) e analogias (autocompletar do celular, briefing de estagiário).
- Glossário em tooltip nas palavras técnicas (token, alucinação, temperatura, few-shot, JSON Schema, LGPD).

**Corrigido nesta revisão**
- (sev. 2) Área do professor ainda falava em "Código", "Trilha 2, módulo 4" e "especificação". Atualizado para "Montar", "Aula 3" e "plano".
- (sev. 2) Login e termo LGPD falavam em "seu código". Agora "suas escolhas" e "montagens".
- (sev. 2) Resultado do teste era um console com JSON cru. Virou lista com selos em português ("Automático", "Revisão humana", "Quebrou o sistema", "Classificou errado"); o JSON fica em "ver detalhes".
- (sev. 1) Conceitos "onde a turma mais erra" alinhados às aulas (ex.: "Validar a resposta antes de usar (aula 3)").

## 3. Controle e liberdade do usuário
Saídas claras para desfazer e voltar.

**Evidências**
- Todas as aulas são acessíveis a qualquer momento; o aluno pode rever aulas concluídas.
- Desafio: etapas já liberadas podem ser revisitadas pelo indicador de passos.
- Resultado com nota abaixo de 10: botão "Melhorar e reenviar".
- Modais com "Cancelar" / "Continuar montando"; fecham com Esc ou clique fora.

**Corrigido nesta revisão**
- (sev. 2) Não havia como voltar os blocos ao início. Novo botão "Restaurar" na montagem.
- (sev. 3) "Reiniciar demonstração" apagava tudo sem aviso. Agora pede confirmação ("Apagar e reiniciar").

## 4. Consistência e padrões
Mesmas palavras, cores e componentes para a mesma coisa.

**Evidências**
- Componentes do Untitled UI em todas as telas (botões em pílula, cartões de 20 px, badges, tooltips, modais).
- Uma única ação laranja por tela; ações secundárias em branco ou texto.
- O mesmo layout de leitura (coluna de 680 px + índice lateral) em todas as aulas.
- Os mesmos 7 critérios no plano, na montagem, no resultado e no painel do professor.

**Corrigido nesta revisão**
- (sev. 2) Contornos laranja de 2 px em cartões destacados (contra "nenhuma borda dura"). Trocados por fundo pêssego suave.
- (sev. 2) Barra lateral "terminava" no meio da página e deixava faixa vazia à esquerda. Agora o fundo ocupa a altura toda.
- (sev. 2) Colunas da direita mais curtas deixavam buracos (Atribuir, Diário, Uso da IA). Preenchidas com conteúdo útil ("O que a turma vai fazer", "Uma boa justificativa") e alturas igualadas.
- (sev. 1) Resultado separava "5 de 5" e "2 de 2" sem citar o total. Agora o resumo fala dos 7 critérios.

## 5. Prevenção de erros
Impedir o erro antes que ele aconteça.

**Evidências**
- Login exige o termo LGPD (CA-02).
- "Marcar como concluída" só depois da checagem rápida (CA-04).
- "Enviar plano" só com as 4 perguntas respondidas (CA-05).
- "Enviar entrega" desativado se os blocos mudaram desde o último teste (CA-07) e pede confirmação.
- Diário só finaliza com justificativas de pelo menos 20 caracteres (CA-10).
- Professor: nome de turma validado (CA-13), desafio "em breve" não pode ser escolhido e não atribui duas vezes (CA-14), limites de uso não deixam estourar a turma (CA-16).

**Corrigido nesta revisão**
- (sev. 3) Era possível enviar uma entrega com resultado desatualizado. Bloqueado.
- (sev. 2) Desafios futuros apareciam como escolhíveis na atribuição. Agora "Em breve" e desativados.

## 6. Reconhecer em vez de lembrar
Informação à vista quando é necessária.

**Evidências**
- Na montagem, cada bloco mostra em qual aula foi ensinado ("Aula 2 · …").
- Abas "Prompt montado" e "Seu plano" ao lado dos blocos, sem precisar voltar de tela.
- Tutor mostra sobre qual critério é a dica ("Dica sobre: …").
- Regras e exemplos do desafio abertos ao lado do plano.

**Corrigido nesta revisão**
- (sev. 1) Regras e exemplos ficavam fechados no plano. Agora abertos por padrão.

## 7. Flexibilidade e eficiência de uso
Atalhos para quem já sabe, sem atrapalhar quem está começando.

**Evidências**
- Atalho Ctrl + Enter para testar na montagem (indicado na ajuda "Como funciona").
- "Preencher exemplo" no plano; atalhos de prazo +7/+14/+21 dias na atribuição.
- Tema claro/escuro; navegação completa por teclado (componentes React Aria).
- Modo opcional "Usar Gemini (IA real)" quando há chave configurada.

**Corrigido nesta revisão**
- (sev. 1) O atalho existia mas não era informado. Agora aparece na ajuda da montagem.

## 8. Estética e design minimalista
Só o que ajuda a decidir.

**Evidências**
- Detalhes técnicos em acordeões ("Critérios técnicos", "Chamado por chamado", "ver detalhes" com JSON).
- Uma ideia por seção nas aulas; atividades curtas.
- Paleta e formas do Headspace, ilustrações só em boas-vindas, sucesso e estado vazio.

**Corrigido nesta revisão**
- (sev. 2) Console escuro com JSON truncado na montagem (cara de código) → lista clara.
- (sev. 2) Rodapé técnico ("Modo: simulador", contagem de testes) removido.
- (sev. 1) Dados mascarados em retângulo vermelho forte → tom pêssego suave.
- (sev. 1) Caixa "Resposta do modelo" com altura sobrando na aula 2 → altura ajustada.
- (sev. 1) Textos de dicas nos blocos quebravam mal ("Aula / 4.") → "Aula 4 · …" no início.

## 9. Ajudar a reconhecer, diagnosticar e corrigir erros
Mensagens em linguagem simples, dizendo o problema e o caminho.

**Evidências**
- Cada chamado mostra o motivo ("Valor fora da lista (urgentíssima) entrou no sistema sem ninguém perceber").
- Cada critério diz o que aconteceu e onde ("CPF ou telefone foram enviados ao modelo em #4822, #4826").
- Tutor com 3 níveis: pergunta → pista → indicação do bloco; nunca entrega a configuração pronta.
- Resultado: "O que melhorar agora" a partir dos critérios que falharam.
- Erros de rede/IA: "O serviço de IA está ocupado. Tente de novo em instantes ou use o simulador." (CA-19).

**Corrigido nesta revisão**
- (sev. 2) O diário pedia "Aceitei/Adaptei/Descartei" para uma pergunta do tutor. Agora só entram sugestões de fato (pistas e indicações).
- (sev. 1) Cabeçalho das sugestões do diário encurtado ("Dica nível 2").

## 10. Ajuda e documentação
Ajuda no lugar e na hora em que é necessária.

**Evidências**
- Glossário em tooltip em todas as aulas.
- Tutor disponível durante toda a montagem.
- "Uso responsável da IA" em destaque nas aulas.
- README com roteiro de demonstração; página de critérios de aceite; este documento.

**Corrigido nesta revisão**
- (sev. 2) A montagem não explicava o que fazer. Nova faixa "Como funciona" no topo dos blocos.

---

## Pendências conhecidas (fora do escopo desta entrega)

- Turmas, painel e cota do professor usam **dados de demonstração**; o progresso real fica no navegador de cada estudante.
  Para o professor ver a turma de verdade é preciso banco de dados (próximo passo: Supabase).
- O formato do campo de data e hora segue o idioma do navegador (em navegadores em inglês aparece "AM/PM").
