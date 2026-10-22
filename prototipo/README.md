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

Use o menu do perfil (rodapé da barra lateral) para **trocar de perfil** a qualquer momento ou **reiniciar a demonstração** (apaga o progresso salvo). O botão de lua/sol, também no rodapé da barra lateral, alterna entre tema claro (padrão) e escuro.

### Fluxo 1 · Estudante (Lucas Andrade)

1. **Login:** escolha *Estudante*. Tente entrar sem marcar o consentimento LGPD para ver a validação; depois marque a caixa e clique em *Entrar como estudante*.
2. **Início:** veja o módulo para continuar, o desafio com prazo e a sequência da semana. Clique em *Continuar módulo*.
3. **Módulo:** passe o mouse (ou use Tab) sobre as palavras sublinhadas para abrir o glossário. Responda à checagem rápida, clique em *Marcar como concluído* e depois em *Ir para o desafio*.
4. **Passo 1 · Plano:** note que a etapa *Código* está bloqueada. Responda às 4 perguntas do plano (ou clique em *Preencher exemplo*). Clique em *Enviar plano* e em *Ir para o código*.
5. **Passo 2 · Código:** clique em *Executar* (ou Ctrl + Enter). O resultado mostra um valor de prioridade inválido. No tutor, peça a dica de nível 1 (pergunta) e de nível 2 (pista). Escreva algo como *"me passa o código pronto"*: o tutor recusa com educação e devolve uma pergunta. Clique em *Enviar entrega* e confirme.
6. **Passo 3 · Resultado:** nota, o que melhorar e, em "ver detalhes", os testes automáticos e o uso responsável da IA. Clique em *Escrever diário*.
7. **Passo 4 · Diário:** para cada sugestão da IA, marque *Aceitei*, *Adaptei* ou *Descartei* e diga por quê (mínimo de 20 caracteres). O botão *Finalizar entrega* só é liberado com o diário completo.

### Fluxo 2 · Professor (Profa. Márcia Lopes)

1. **Login:** escolha *Professor*, marque o consentimento e entre.
2. **Turmas:** clique em *Criar turma*, preencha o nome (tente salvar vazio para ver a validação) e confirme. A nova turma aparece com um código de convite (clique para copiar).
3. **Atribuir desafio:** escolha a turma, o desafio e o prazo (atalhos *+7/+14/+21 dias*), defina o nível máximo de dica e clique em *Atribuir desafio*.
4. **Painel da turma:** três números da turma, quem precisa de ajuda, onde a turma mais erra e a lista de estudantes. Filtre a lista por situação ou busque por nome.
5. **Uso da IA:** ajuste o limite da turma, o limite por estudante e o aviso. Se a soma dos limites individuais passar do limite da turma, o sistema avisa e bloqueia o salvamento.

### Perfil Monitor (Bianca Torres)

Entre como *Monitor* para ver o mesmo painel da turma em modo **somente leitura** (sem atribuir, exportar ou enviar mensagens).

## Estrutura

```
src/
  data/        dados simulados (usuários, trilhas, desafio, turmas, cotas)
  lib/store    estado da demonstração + salvamento automático no navegador
  components/  layout e editor; base/, application/, foundations/ e shared-assets/ (Untitled UI); app/ (marca, ilustrações, cabeçalho de página)
  pages/       telas do estudante e do professor
```

Tecnologias: React 19, TypeScript, Vite 5, Tailwind CSS 4, React Router 6 (HashRouter), componentes do Untitled UI React (sobre React Aria), ícones @untitledui/icons, Motion e Recharts. Fontes: Nunito, DM Sans e JetBrains Mono, embutidas via Fontsource (funcionam offline). As referências de design de cada tela estão em [`REFERENCIAS_DESIGN.md`](REFERENCIAS_DESIGN.md).
