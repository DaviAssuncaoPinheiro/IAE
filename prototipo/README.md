# AgentLab · protótipo navegável

**No ar:** https://agentlab-omega.vercel.app

Protótipo de alta fidelidade do **AgentLab**, plataforma que ensina estudantes dos períodos finais de TI a integrar IA (LLMs, RAG e agentes) ao desenvolvimento de software com senso crítico e ético, com gestão de turmas pelo professor.

Trabalho da disciplina Informática Aplicada à Educação I (Davi Guilherme, Rafael Santos e Pedro Yutaro).

> **Como funciona:** o estudante faz 4 aulas curtas com atividades interativas e depois o desafio, **sem escrever código**: no passo 2 ele monta o assistente ligando blocos (papel, tarefa, formato, valores permitidos, exemplos, mascarar dados, validar, revisão humana) e testa com 8 chamados. A correção é real: o simulador em `src/lib/simulador.ts` reproduz falhas típicas de modelos e `src/lib/avaliacao.ts` aplica 7 critérios. Opcional: com `GEMINI_API_KEY` no servidor, aparece o seletor "IA de verdade" (função `api/testar.ts`, que usa o **Gemini** do Google). O progresso fica salvo no navegador (localStorage); turmas e painel do professor usam dados de demonstração.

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
| `npm test` | Testa o simulador e a correção (critérios) |

## Publicar (Vercel)

Importe o repositório na Vercel com **Root Directory = `prototipo`** (o `vercel.json` já configura). Opcional: variável `GEMINI_API_KEY` (chave do Google AI Studio) para liberar o modo "Usar Gemini (IA real)"; `GEMINI_MODEL` troca o modelo (padrão `gemini-3.5-flash-lite`). Sem a chave, tudo funciona com o simulador.

## Abrir sem Node (arquivo único)

O arquivo `entrega/AgentLab-prototipo.html` (cópia de `dist/index.html` gerado por `npm run build:single`) abre com **dois cliques**, direto do disco, sem instalar nada e sem internet. A navegação usa endereços com `#` (HashRouter) justamente para funcionar assim.

## Roteiro de demonstração

Use o menu do perfil (rodapé da barra lateral) para **trocar de perfil** a qualquer momento ou **reiniciar a demonstração** (apaga o progresso salvo). O botão de lua/sol, também no rodapé da barra lateral, alterna entre tema claro (padrão) e escuro.

### Fluxo 1 · Estudante (Lucas Andrade)

1. **Login:** escolha *Estudante*, digite usuário **admin** e senha **admin**, marque o consentimento LGPD e entre.

   | Perfil | Usuário | Senha |
   |---|---|---|
   | Qualquer um (escolha o cartão) | `admin` | `admin` |
   | Estudante | `aluno` | `admin` |
   | Professor | `professor` | `admin` |
   | Monitor | `monitor` | `admin` |
2. **Início / Aulas:** 4 aulas curtas (Como a IA escreve · Prompt é especificação · Não confie, verifique · IA responsável). Cada aula tem leitura em uma coluna, glossário nas palavras sublinhadas, atividades (tokens, temperatura, montador de prompt, caça aos erros, dados pessoais, quem decide) e uma checagem rápida.
3. **Desafio · Passo 1 · Plano:** responda às 4 perguntas (ou *Preencher exemplo*) e envie. A montagem só abre depois do plano.
4. **Passo 2 · Montar:** ligue/desligue os blocos e clique em *Testar*. Veja chamado por chamado o que aconteceu e quais dos 7 critérios passaram. Peça dicas ao tutor (pergunta → pista → indicação). Peça "a configuração pronta": o tutor recusa. Chegue a 7 de 7 e clique em *Enviar entrega*.
5. **Passo 3 · Resultado:** nota calculada de verdade, o que melhorar e detalhes por critério e por chamado. Dá para voltar e reenviar.
6. **Passo 4 · Diário:** as sugestões vêm do que aconteceu no seu teste e das dicas que você pediu. Marque *Aceitei*, *Adaptei* ou *Descartei* e justifique para finalizar.

### Fluxo 2 · Professor (Profa. Márcia Lopes)

1. **Login:** escolha *Professor* (ou digite usuário **professor**), senha **admin**, marque o consentimento e entre.
2. **Turmas:** clique em *Criar turma*, preencha o nome (tente salvar vazio para ver a validação) e confirme. A nova turma aparece com um código de convite (clique para copiar).
3. **Atribuir desafio:** escolha a turma, o desafio e o prazo (atalhos *+7/+14/+21 dias*), defina o nível máximo de dica e clique em *Atribuir desafio*.
4. **Painel da turma:** três números da turma, quem precisa de ajuda, onde a turma mais erra e a lista de estudantes. Filtre a lista por situação ou busque por nome.
5. **Uso da IA:** ajuste o limite da turma, o limite por estudante e o aviso. Se a soma dos limites individuais passar do limite da turma, o sistema avisa e bloqueia o salvamento.

### Perfil Monitor (Bianca Torres)

Entre como *Monitor* (usuário **monitor**, senha **admin**) para ver o mesmo painel da turma em modo **somente leitura** (sem atribuir, exportar ou enviar mensagens).

## Estrutura

```
src/
  data/        aulas, chamados da missão, desafio, turmas e cotas
  lib/         simulador, avaliação (7 critérios), montagem do prompt, diário, estado
  lib/store    estado da demonstração + salvamento automático no navegador
  components/  layout e editor; base/, application/, foundations/ e shared-assets/ (Untitled UI); app/ (marca, ilustrações, cabeçalho de página)
  pages/       telas do estudante e do professor
```

Tecnologias: React 19, TypeScript, Vite 5, Tailwind CSS 4, React Router 6 (HashRouter), componentes do Untitled UI React (sobre React Aria), ícones @untitledui/icons, Motion e Recharts. Fontes: Nunito, DM Sans e JetBrains Mono, embutidas via Fontsource (funcionam offline). As referências de design de cada tela estão em [`REFERENCIAS_DESIGN.md`](REFERENCIAS_DESIGN.md).
