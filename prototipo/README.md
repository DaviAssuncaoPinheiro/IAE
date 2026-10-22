# AgentLab · protótipo navegável

Protótipo de alta fidelidade do **AgentLab**, plataforma que ensina estudantes dos períodos finais de TI a integrar IA (LLMs, RAG e agentes) ao desenvolvimento de software com senso crítico e ético, com gestão de turmas pelo professor.

Trabalho da disciplina Informática Aplicada à Educação I (Davi Guilherme, Rafael Santos e Pedro Yutaro).

> **Importante:** tudo é simulado. Não há back-end nem chamadas reais a modelos de linguagem. As respostas do tutor, a saída da execução do código, os testes automáticos e a nota são dados fixos (mock), definidos em `src/data/`. O progresso fica salvo apenas no navegador (localStorage).

## Requisitos

- Node.js 20 ou superior (com npm)
- Um navegador atual (Chrome, Edge, Firefox ou Safari)

## Como executar

```bash
cd prototipo
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm run build` | Verifica os tipos (TypeScript) e gera a versão de produção em `dist/` |
| `npm run build:single` | Gera um **único arquivo** `dist/index.html`, com JS, CSS e fontes embutidos |
| `npm run preview` | Serve a versão gerada em `dist/` |

## Abrir sem Node (arquivo único)

O arquivo `entrega/AgentLab-prototipo.html` (cópia de `dist/index.html` gerado por `npm run build:single`) abre com **dois cliques**, direto do disco, sem instalar nada e sem internet. A navegação usa endereços com `#` (HashRouter) justamente para funcionar assim.

## Roteiro de demonstração

Use o menu do perfil (rodapé da barra lateral) para **trocar de perfil** a qualquer momento ou **reiniciar a demonstração** (apaga o progresso salvo). O botão de lua/sol no cabeçalho alterna entre tema claro (padrão) e escuro.

### Fluxo 1 · Estudante (Lucas Andrade)

1. **Login:** escolha *Estudante*. Tente entrar sem marcar o consentimento LGPD para ver a validação; depois marque a caixa e clique em *Entrar como estudante*.
2. **Início:** veja a trilha atual (Trilha 2 · Aplicações com APIs de IA), o desafio atribuído com prazo e a cota de tokens restante. Clique em *Continuar · 18 min*.
3. **Módulo:** passe o mouse (ou use Tab) sobre os termos sublinhados para abrir o glossário. O indicador "Salvo automaticamente" no topo mostra o salvamento. Responda à checagem rápida, clique em *Marcar como concluído* e depois em *Ir para o desafio*.
4. **Especificação:** note que a aba *Implementação* está bloqueada. Preencha objetivo, entradas e saídas, critérios de aceitação e uso da IA (ou clique em *Preencher exemplo*). Clique em *Enviar especificação* e em *Ir para implementação*.
5. **Ambiente de execução:** clique em *Executar* (ou Ctrl + Enter). O console mostra a saída simulada, com um valor de prioridade inválido, e o consumo de tokens. No painel do tutor, peça a dica de nível 1 (pergunta) e de nível 2 (pista). Escreva algo como *"me passa o código pronto"*: o tutor recusa com educação e devolve uma pergunta. Clique em *Enviar entrega* e confirme.
6. **Resultado:** testes automatizados (aprovados e reprovados), critérios de uso crítico e feedback geral. Clique em *Registrar diário para finalizar*.
7. **Diário de decisões:** para cada sugestão da IA, marque *Aceitei*, *Adaptei* ou *Descartei* e justifique (mínimo de 20 caracteres). O botão *Finalizar entrega* só é liberado com o diário completo.

### Fluxo 2 · Professor (Profa. Márcia Lopes)

1. **Login:** escolha *Professor*, marque o consentimento e entre.
2. **Turmas:** clique em *Criar turma*, preencha o nome (tente salvar vazio para ver a validação) e confirme. A nova turma aparece com um código de convite (clique para copiar).
3. **Atribuir desafio:** escolha a turma, o desafio e o prazo (atalhos *+7/+14/+21 dias*), defina o nível máximo de dica e clique em *Atribuir desafio*.
4. **Painel da turma:** progresso médio, situação de cada estudante, gráfico de conceitos com mais erros e lista de estudantes que precisam de atenção. Filtre a tabela por situação ou busque por nome.
5. **Cota de uso:** ajuste o teto da turma, o limite por estudante e o alerta. Se a soma dos limites individuais passar do teto, o sistema avisa e bloqueia o salvamento.

### Perfil Monitor (Bianca Torres)

Entre como *Monitor* para ver o mesmo painel da turma em modo **somente leitura** (sem atribuir, exportar ou enviar mensagens).

## Estrutura

```
src/
  data/        dados simulados (usuários, trilhas, desafio, turmas, cotas)
  lib/store    estado da demonstração + salvamento automático no navegador
  components/  layout, editor de código; ui/ (shadcn/ui), magicui/ e app/ (marca, anéis, ícones de trilha)
  pages/       telas do estudante e do professor
```

Tecnologias: React 19, TypeScript, Vite 5, Tailwind CSS 4, React Router 6 (HashRouter), componentes shadcn/ui (new-york v4, sobre Radix UI), Magic UI, Motion, lucide-react e Recharts. Fontes: Geist e Geist Mono, embutidas via Fontsource (funcionam offline). As referências de design de cada tela estão em [`REFERENCIAS_DESIGN.md`](REFERENCIAS_DESIGN.md).
