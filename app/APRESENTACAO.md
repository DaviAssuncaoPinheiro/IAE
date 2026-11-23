# Roteiro de apresentação (7 minutos + turma testando)

## 1. Problema (1 min)
- "Quem aqui já copiou uma resposta de IA sem conferir?"
- Cursos de IA ensinam truques de prompt. Quase nenhum ensina a **verificar** a saída antes de usar.
- Os erros caros estão aí: valor inventado que quebra um sistema, CPF enviado para fora, decisão crítica sem ninguém olhar.

## 2. Proposta (30 s)
AgentLab: 4 aulas de 8–10 min + 1 missão prática. O aluno **monta um assistente de IA sem código**, testa com 8 casos difíceis e corrige até a nota 10.

## 3. Demonstração ao vivo (4 min)
1. **Início** → digitar o nome → mostrar a trilha.
2. **Aula 1, atividade de temperatura**: gerar 10 respostas em 0,1 e em 0,9. Aparece "urgentíssima".
3. **Aula 2, montador**: ligar as peças uma a uma e mostrar a resposta melhorando.
4. **Missão → Laboratório**: testar com a configuração inicial (nota ~1,4). Mostrar:
   - #4824: o modelo **inventou um preço** (alucinação) e quebrou o sistema;
   - #4822: **CPF enviado** ao modelo;
   - #4827: chamado ilegível decidido sem ninguém olhar.
5. Pedir **dica nível 1** ao tutor: ele pergunta em vez de responder.
6. Ligar os blocos certos, temperatura 0 → **nota 10**. Mostrar a evolução.

## 4. Turma testa (QR code)
Abrir **Para professores → Projetar**. A turma entra pelo celular e faz a missão em duplas.

## 5. Fechamento (1 min)
- Mesmo padrão pedagógico da AP1: planejar antes de construir, tutor que não entrega a resposta, diário de decisões.
- Escopo reduzido de propósito: sem programação, foco em aprendizagem e senso crítico.
- Próximo passo: painel da turma para o professor e mais missões (RAG, agentes).

## Perguntas prováveis
- **A IA é de verdade?** O padrão é um simulador que reproduz falhas reais (todos veem os mesmos erros, custo zero). Com chave de API, o botão "IA de verdade" roda os mesmos chamados num modelo real.
- **Onde ficam os dados?** No navegador de cada aluno. Sem login, sem banco.
