# AgentLab · Fase 1

Plataforma em que o estudante de TI especifica, monta, testa e defende o próprio agente de IA, diante de um caso real de empresa. O professor cria turmas, atribui desafios, acompanha o painel e controla o uso da IA.

Trabalho da disciplina Informática Aplicada à Educação I (Davi Guilherme, Rafael Santos e Pedro Yutaro).

O modelo de linguagem é simulado. O motor é determinístico e reage à configuração dos blocos do agente; as regras estão em [`server/REGRAS_MOTOR.md`](server/REGRAS_MOTOR.md). Login, banco de dados, cota, testes, banca, tutor e painel são reais.

## Requisitos

| Item | Versão |
|---|---|
| Node.js | 22.18 ou superior |
| Navegador | Chrome, Edge, Firefox ou Safari atuais |

## Como rodar

```bash
cd prototipo
npm install
npm run dev
```

Abra http://localhost:5173. O servidor da API sobe junto na porta 3333 e cria o banco em `server/dados/agentlab.db` na primeira vez.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor da API e telas juntos, com recarga automática |
| `npm run server` | Só o servidor da API (porta 3333) |
| `npm test` | Testes do motor, da cota e das regras de acesso |
| `npm run build` | Verifica os tipos e gera as telas em `dist/` |
| `npm start` | Gera `dist/` e serve tudo pela porta 3333 |

## Usuários de demonstração

Senha de todos: `agentlab`.

| Perfil | E-mail |
|---|---|
| Estudante | lucas.andrade@aluno.agentlab.edu.br |
| Professor | marcia.lopes@agentlab.edu.br |
| Monitor | bianca.torres@aluno.agentlab.edu.br |

No menu do perfil, "Ver como" troca de perfil e "Reiniciar demonstração" recria o banco.

## Roteiro do estudante

| Passo | Tela | O que fazer |
|---|---|---|
| 1 | Problema | Ler o caso da HelpDesk Nordeste, as regras, ferramentas e documentos |
| 2 | Especificação | Escrever objetivo, entradas, saídas, regras, etapas e critérios. Cada critério vira caso de teste |
| 3 | Montagem | Montar o agente com blocos e configurar cada um |
| 4 | Execução | Rodar um caso e ver o rastro passo a passo, com tokens e custo |
| 5 | Banca | Rodar todos os testes: Funciona, Seguro, Ético e Custo |
| 6 | Diário | Dizer o que aceitou, adaptou ou descartou da IA e finalizar |

O tutor fica no botão Tutor das etapas 2 a 5. Ele responde com pergunta, pista e indicação, e recusa entregar a solução.

O agente inicial roda, mas tira nota baixa de propósito. Para chegar perto de 10: saída em JSON com 2 exemplos, temperatura 0, bloco Proteções com tudo ligado e revisão humana, Conhecimento com os dois documentos e a ferramenta Consultar cliente. Para subir a nota de Custo, corte o que não muda o resultado: com temperatura 0 os exemplos deixam de ser necessários, e o modelo leve acerta os casos difíceis quando o bloco Etapas está presente.

## Roteiro do professor e do monitor

| Tela | O que fazer |
|---|---|
| Turmas | Criar turma e copiar o código de convite |
| Atribuir desafio | Escolher turma, desafio, prazo e nível máximo de dica |
| Painel da turma | Ver entregas, médias da banca, quem precisa de ajuda e onde a turma erra |
| Uso da IA | Ajustar o teto da turma e o limite por estudante |

O monitor vê apenas o painel, sem alterar nada.

## Estrutura

| Pasta | Conteúdo |
|---|---|
| `shared/contrato.ts` | Tipos e rotas da API, usados pelo servidor e pelas telas |
| `server/` | API em Node (http, sqlite e crypto nativos, sem dependências) |
| `server/motor/` | Motor simulado: execução, validação, testes, banca e tutor |
| `src/pages/` | Telas do estudante e do professor |
| `src/components/agente/` | Oficina de agentes, rastro e banca |
| `src/components/desafio/` | Tutor e textos do desafio |

Tecnologias: React 19, TypeScript, Vite, Tailwind CSS 4, componentes Untitled UI e Node 22. A modelagem da Fase 1 está em [`../docs/continuacao/06-modelagem-fase1.md`](../docs/continuacao/06-modelagem-fase1.md).
