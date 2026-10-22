# Referências de design · AgentLab

Este documento lista, para cada tela, a referência de produto usada e os componentes de biblioteca usados no redesenho visual.

**Sobre o Mobbin:** a busca no Mobbin não pôde ser usada porque a conta conectada não tem plano pago. Por isso as referências abaixo são produtos públicos e os blocos oficiais do shadcn/ui, que já seguem esses padrões. Não há links do Mobbin.

## Bibliotecas (código copiado, não inventado)

| Origem | Versão / caminho | O que foi usado |
|---|---|---|
| **shadcn/ui** (new-york v4) | tag `shadcn@3.5.0`, `apps/v4/registry/new-york-v4/ui/*` | alert, avatar, badge, breadcrumb, button, card, chart, checkbox, dialog, dropdown-menu, field, input, kbd, label, progress, radio-group, select, separator, sheet, sidebar, skeleton, slider, sonner, switch, table, tabs, textarea, toggle-group, tooltip |
| **shadcn/ui blocks** | `blocks/dashboard-01`, `blocks/login-02`/`login-04`, `blocks/sidebar-07` | layout com barra lateral *inset* recolhível, menu do usuário no rodapé (NavUser), cartões de KPI com gradiente (SectionCards), tela de login dividida |
| **Magic UI** | `magicuidesign/magicui`, `apps/www/registry/magicui/*` | border-beam (módulo atual e vitrine do login), number-ticker (indicadores), animated-gradient-text (título do login), dot-pattern (fundo do login) |
| Radix UI | primitivos `@radix-ui/react-*` | base acessível dos componentes acima |
| Motion | `motion` 12 | transições de página, entrada escalonada e microinterações |
| Recharts | 2.15, via `chart` do shadcn | gráficos de conceitos e de uso diário |
| Tipografia | Geist e Geist Mono (Vercel, OFL) | interface e código |
| Paleta do editor | GitHub Dark (Primer) | realce de sintaxe e console |

## Tela por tela

| Tela | Referência principal | Componentes |
|---|---|---|
| 01 Login | Vercel / Linear (login dividido com vitrine do produto) · bloco `login-02` | Field (cartões de escolha), RadioGroup, Input, Checkbox, Dialog, Button; Magic UI dot-pattern, animated-gradient-text, border-beam |
| 02 Início do estudante | Brilliant (trilha em caminho vertical), Duolingo (sequência de dias), Codecademy (continuar de onde parou) | Card, Progress, Badge, anel de progresso, iconografia por trilha; Magic UI border-beam, number-ticker |
| 03 Módulo | Brilliant (leitura guiada) e documentação da Stripe (sumário lateral e glossário) | Tooltip (glossário), Alert, RadioGroup, Card, Badge |
| 04 Especificação | stepper de onboarding da Vercel / Linear | etapas do desafio com Tooltip, Card, Textarea, Input, Separator |
| 05 Ambiente + tutor | Replit / GitHub Codespaces (editor e console escuros); GitHub Copilot Chat / Cursor (painel de chat) | Button, Kbd, Tooltip, Dialog, Badge; editor com paleta GitHub Dark; escada de dicas em três cores |
| 06 Resultado | GitHub Actions (lista de checks) e resumo de deploy da Vercel | Card, Badge, anel de nota, number-ticker |
| 07 Diário | formulário de revisão do GitHub Pull Request | ToggleGroup, Textarea, Badge, Card |
| 08 Turmas | grade de projetos da Vercel e de times do Linear | Card, Dialog, Select, ToggleGroup, Field, Tooltip |
| 09 Atribuir desafio | checkout da Stripe (formulário + resumo fixo) | Field (cartões de escolha), RadioGroup, ToggleGroup, Switch, Input |
| 10 Painel da turma | bloco `dashboard-01` (Linear / PostHog) | SectionCards, Chart (barras horizontais), Tabs, Table, Avatar, Input |
| 11 Cota de uso | páginas de uso da Vercel e da OpenAI | Chart (barras + linha de referência), Slider, Input, Alert, Avatar |

Tema claro por padrão e tema escuro pelo botão no cabeçalho. Exemplos: `05-ambiente-tutor-dark.png` e `10-painel-dark.png`.
