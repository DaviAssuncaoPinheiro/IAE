# Referências visuais e componentes

Engenharia reversa feita sobre as telas da apresentação AP1, da documentação AP1 e do código em `prototipo/src`.

## 1. Tokens

| Token | Valor claro | Valor escuro | Uso |
|---|---|---|---|
| Fundo da página | #FBF7F2 areia | #1A1512 | Fundo geral |
| Superfície | #FFFFFF | #221C18 | Cartões e painéis |
| Marca 500 | #F2772A | #F2772A | Destaques, ícones |
| Marca 600 | #C2540F | #C2540F | Botão principal, etapa ativa |
| Marca 50 | #FFF3EA | | Fundo de destaque suave |
| Apoio verde | sálvia | | Sucesso, professor, recusa segura do tutor |
| Apoio azul | azul suave | | Dica nível 1, monitor |
| Apoio amarelo | amarelo-manteiga | | Dica nível 2, aviso |
| Texto | marrom-grafite | areia clara | Corpo |
| Fonte de título | Nunito | | Títulos |
| Fonte de texto | DM Sans 16 px, altura 1,6 | | Corpo |
| Fonte de código | JetBrains Mono | | Editor, console, rastro |
| Raio de cartão | 20 px | | Cartões |
| Raio de botão | pílula | | Botões e etiquetas |
| Sombra | quente, quase invisível | | Cartões |

## 2. Estrutura de tela

| Região | Composição |
|---|---|
| Barra lateral | Marca e turma no topo, navegação com ícone e texto, cartão de uso da IA, indicador de salvamento, botão de tema, cartão do perfil no rodapé |
| Cabeçalho de página | Linha pequena laranja com o contexto, título com o passo atual, subtítulo de uma linha |
| Indicador de etapas | Pílulas em linha: concluída com check, ativa em laranja com número, bloqueada com cadeado |
| Área de trabalho | Duas colunas: área principal larga e painel lateral fixo |
| Ação principal | Um único botão laranja por tela |

## 3. Componentes extraídos

| Componente | Onde aparece | Anatomia | Base no código |
|---|---|---|---|
| Indicador de etapas | Desafio | Pílulas com estado concluída, ativa, bloqueada | `pages/estudante/DesafioLayout.tsx` |
| Painel escuro de código | Código | Abas de arquivo, ações à direita, numeração de linha, console abaixo, rodapé com métricas | `components/CodeEditor.tsx` |
| Console de execução | Código | Linhas por tipo: info, saída, aviso em amarelo, ok, erro | `data/desafio.ts` LinhaConsole |
| Painel do tutor | Código | Avatar, título, frase de regra, seletor de 3 níveis, balões coloridos por nível, selo Sem respostas prontas, botão de próxima dica, campo de mensagem | `pages/estudante/Ambiente.tsx` |
| Seletor de nível | Tutor | Três cartões pequenos: Pergunta, Pista, Indicação | `base/button-group` |
| Cartão de uso da IA | Barra lateral, Início | Título, frase com percentual, barra de progresso laranja | `base/progress-indicators` |
| Nota circular | Resultado | Círculo de progresso com número no centro | `progress-circles` |
| Bloco recolhível | Resultado, Plano | Título com seta, conteúdo escondido | `details` com visual Untitled UI |
| Cartão de decisão | Diário | Sugestão da IA, grupo Aceitei, Adaptei, Descartei, campo de justificativa | `base/button-group`, `base/textarea` |
| Número grande | Painel | Valor grande, rótulo, legenda curta | `pages/professor/Painel.tsx` |
| Lista de quem precisa de ajuda | Painel | Avatar, nome, motivo, botão de mensagem | `application/table` |
| Barra horizontal de erro | Painel | Conceito, percentual, barra | `pages/professor/Painel.tsx` |
| Gráfico de uso por dia | Cota | Colunas laranja, linha de limite | Recharts |
| Controle de limite | Cota | Campo numérico, slider, aviso de soma | `base/slider`, `base/input` |
| Janela modal | Turmas, envio | Ícone de destaque, título, campos, botões | `application/modals` |
| Ilustração calma | Login, sucesso, vazio | Formas orgânicas, rosto de olhos fechados | `components/app/illustrations.tsx` |

## 4. Componentes novos para os módulos

| Componente | Módulo | Anatomia | Derivado de |
|---|---|---|---|
| Quadro de blocos | M4 | Fundo pontilhado, blocos como cartões de 20 px com ícone, nome e estado; linhas ligando os blocos em ordem | Cartão atual e padrão de fundo `background-patterns/grid` |
| Painel do bloco | M4 | Painel lateral com o mesmo formato do tutor: título, frase de regra, campos | Painel do tutor |
| Paleta de blocos | M4 | Lista vertical de blocos disponíveis, arrastáveis | Navegação da barra lateral |
| Linha do tempo do rastro | M5 | Painel escuro igual ao de código; cada passo é uma linha com ícone de tipo, nome, duração, tokens; passo com erro em amarelo; clique abre entrada e saída | Painel escuro de código e console |
| Lista de testes gerados | M3 | Critério à esquerda, caso de teste à direita, etiqueta Aceite, Oculto ou Adversarial | Tabela e etiquetas |
| Placar da banca | M6 | Quatro notas circulares lado a lado: Funciona, Seguro, Ético, Custo | Nota circular |
| Resultado por teste | M6 | Linha com estado aprovado ou reprovado, motivo, link para o rastro | Lista de quem precisa de ajuda |
| Mapa de competências | M9 | Grade estudantes por competências, células com cor de intensidade da marca | Barra horizontal de erro |
| Cartão do agente | M8 | Nome, empresa, blocos usados como etiquetas, quatro notas, botão de exportar | Cartão de turma |
| Roteiro de aula | M10 | Linha do tempo vertical de 50 min com quatro momentos | Indicador de etapas na vertical |

## 5. Regras de interface

| Regra | Aplicação |
|---|---|
| Uma ação laranja por tela | Rodar, Rodar banca, Enviar, Publicar |
| Título diz onde a pessoa está | Passo 3 de 7 · Monte seu agente |
| Etapas seguintes bloqueadas | Montagem só abre após a especificação |
| Linguagem simples | Blocos, rastro, banca, uso da IA. Sem jargão no título |
| Código e rastro sempre no painel escuro | Mantém a leitura técnica separada |
| Cores dos níveis de dica repetidas na banca | Azul informação, amarelo aviso, verde aprovado, laranja ação |
