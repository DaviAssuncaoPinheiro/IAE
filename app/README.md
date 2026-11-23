# AgentLab v2 · aulas interativas de IA com senso crítico

Versão de produção do AgentLab, com escopo reduzido e foco em aprendizagem.
O protótipo da AP1 continua intacto em [`../prototipo`](../prototipo).

**Proposta:** quase todo curso de IA ensina truques de prompt; quase nenhum ensina a **verificar** o que a IA entrega.
O AgentLab ensina isso na prática, **sem exigir programação**.

## O que tem

| Parte | Conteúdo | Tempo |
|---|---|---|
| Aula 1 · Como a IA escreve | tokens (atividade), alucinação, temperatura (atividade) | 8 min |
| Aula 2 · Prompt é especificação | papel, tarefa, regras, formato, exemplos (montador interativo) | 10 min |
| Aula 3 · Não confie, verifique | contrato JSON, validação (caça aos erros), casos de teste | 10 min |
| Aula 4 · IA responsável | dados pessoais (atividade), revisão humana (atividade), autoria | 8 min |
| Missão · Triagem de chamados | Plano → Laboratório (blocos liga/desliga, 8 chamados, 7 critérios, tutor com 3 níveis de dica) → Diário → Certificado | 15 min |
| Para professores | QR code para a turma (com modo projetor), roteiro de 50 min, objetivos (Bloom), perguntas de discussão | — |

Mesmo padrão pedagógico do protótipo (planejar antes de construir, tutor que não entrega a resposta, diário de decisões),
mas o estudante **monta o assistente ligando blocos** em vez de escrever Python.

## Como a "IA" funciona

- **Simulador (padrão):** modelo determinístico em `src/lib/simulador.ts` que reproduz falhas reais (inventar valores,
  responder fora do formato, conversar em vez de classificar, confundir categorias, variar com temperatura alta).
  Custo zero, igual para toda a turma, sem depender da rede.
- **IA de verdade (opcional):** se `ANTHROPIC_API_KEY` estiver configurada no servidor, aparece o seletor
  "IA de verdade" no laboratório. A função `api/testar.ts` monta o prompt **no servidor** a partir dos blocos e envia
  os 8 chamados fixos ao modelo (padrão `claude-opus-5-5`, configurável por `ANTHROPIC_MODEL`). O cliente nunca envia
  texto livre, então o endpoint não serve como "IA grátis". Há limite por IP (`LIMITE_POR_IP`, padrão 12 testes / 10 min)
  e cache por configuração.
- A mesma função `avaliar()` (`src/lib/avaliacao.ts`) corrige o simulador e a IA real.

## Rodar localmente

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # testes do simulador e da avaliação
npm run build      # gera dist/
```

## Publicar (Vercel)

1. Importe o repositório na Vercel e defina **Root Directory = `app`** (framework Vite é detectado; `vercel.json` já configura).
2. Opcional: em *Settings → Environment Variables*, adicione `ANTHROPIC_API_KEY` para liberar o modo IA de verdade.
3. Deploy. A turma acessa pelo link ou pelo QR code da página **Para professores**.

Sem a chave, tudo funciona com o simulador.

## Privacidade

Sem login e sem banco de dados. Nome e progresso ficam no `localStorage` do navegador de cada estudante
(botão **Recomeçar** apaga). No modo real, só a configuração dos blocos sai do navegador.

## Estrutura

```
api/              funções serverless (status, testar com IA real)
src/conteudo/     aulas e chamados da missão (dados)
src/lib/          montagem do prompt, simulador, avaliação, estado
src/componentes/  UI base, atividades interativas, etapas da missão
src/paginas/      Início, Aula, Missão (Plano, Laboratório, Diário, Certificado), Professor
```
