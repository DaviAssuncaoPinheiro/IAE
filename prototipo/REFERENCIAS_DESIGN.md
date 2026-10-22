# Referências de design · AgentLab

## Plano por tela (fica · sai · ação principal)

1. **Login:** fica perfil, e-mail, senha e consentimento; sai a vitrine de código; entra uma ilustração acolhedora. Ação: **Entrar**.
2. **Início:** fica "continue de onde parou" (módulo 4), o desafio com prazo e a sequência da semana; as 6 trilhas vão para um acordeão. Ação: **Continuar módulo**.
3. **Módulo:** fica a leitura em uma coluna e o glossário em tooltip; saem a coluna de glossário e os chips. Ação: **Marcar como concluído** (depois, Ir para o desafio).
4. **Plano (passo 1 de 4):** fica o desafio resumido e as 4 perguntas do plano; regras e exemplos vão para acordeão; sai "Bloom". Ação: **Enviar plano**.
5. **Código (passo 2 de 4):** ficam editor, resultado e tutor; o tutor explica os 3 níveis de dica em linguagem simples; saem "sandbox", "rede bloqueada" e contagens de tokens. Ação: **Executar**.
6. **Resultado (passo 3 de 4):** ficam nota, mensagem calorosa e "o que melhorar"; testes e uso responsável vão para acordeão. Ação: **Escrever diário**.
7. **Diário (passo 4 de 4):** fica uma sugestão por cartão (decisão + justificativa) e o progresso; sucesso com ilustração. Ação: **Finalizar entrega**.
8. **Turmas:** ficam cartões simples (nome, estudantes, progresso, convite). Ação: **Criar turma**.
9. **Atribuir:** ficam 3 passos numa coluna e um resumo fixo; saem metadados de catálogo. Ação: **Atribuir desafio**.
10. **Painel:** ficam 3 números grandes, "quem precisa de ajuda", onde a turma mais erra e a lista de estudantes. Ação: **Atribuir desafio** (monitor só lê).
11. **Uso da IA (cota):** ficam o uso do mês, o gráfico e os limites. Ação: **Salvar limites**.

## Base: Untitled UI React (MIT)

Repositório `untitleduico/react`, commit `1d410cb` (09/10/2026). Os componentes foram copiados sem mudar a anatomia; só os tokens mudaram (cor, raio dos botões, fonte e sombra).

| Origem no Untitled UI | Uso no AgentLab |
|---|---|
| `styles/theme.css` (tokens semânticos) | base de cores, textos, bordas e modo escuro (`.dark-mode`) |
| `base/buttons` (Button, ButtonUtility) | ação principal laranja em pílula, ações secundárias |
| `base/input`, `base/textarea`, `base/checkbox`, `base/radio-buttons`, `base/toggle`, `base/slider`, `base/select` | formulários (login, plano, diário, turma, limites) |
| `base/button-group` | Aceitei / Adaptei / Descartei, turno, nível de dica |
| `base/badges`, `base/avatar`, `base/tooltip`, `base/dropdown` | situação, pessoas, glossário, menu do perfil |
| `base/progress-indicators` (barra e círculo) | progresso da trilha, nota, diário, uso da IA |
| `application/app-navigation` (NavList, NavItem, MobileHeader) | barra lateral e menu no celular |
| `application/modals`, `application/tabs`, `application/table` | criar turma, termo LGPD, envio; filtro e lista de estudantes |
| `application/charts/charts-base` | tooltip do gráfico de uso por dia |
| `foundations/featured-icon` | ícones de destaque nos modais e no aviso de uso responsável |

Ícones: `@untitledui/icons`. O "acordeão" (ver detalhes) usa `details/summary` com o visual do Untitled UI, que não tem acordeão na versão aberta.

## Princípios do Headspace aplicados

- **Calor antes de informação:** fundo areia (#FBF7F2), superfícies brancas suaves, laranja-pêssego como cor principal e apoio em verde-sálvia, azul suave e amarelo-manteiga. Texto em marrom-grafite, com contraste AA (botão laranja: 4,6:1 com branco).
- **Formas macias:** cartões com cantos de 20 px, botões em pílula, sombras quentes quase invisíveis e nenhuma borda dura.
- **Uma coisa de cada vez:** cada tela tem um título que diz onde a pessoa está ("Passo 2 de 4 · Rode e melhore seu código") e uma única ação laranja.
- **Linguagem gentil e simples:** "Plano" no lugar de "Especificação", "uso da IA" no lugar de "tokens", "Uso responsável da IA" no lugar de "critérios de uso crítico"; mensagens de sucesso calorosas.
- **Personagens calmos:** ilustrações orgânicas em SVG com rostos de olhos fechados e sorriso (feitas com a paleta), só no login, nas boas-vindas, no sucesso e no estado vazio.
- **Tipografia amigável:** títulos em Nunito (arredondada) e texto em DM Sans, com corpo de 16 px.

Mobbin não foi usado: a conta conectada não tem plano pago.
