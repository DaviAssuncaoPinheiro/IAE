# AgentLab: documentação parcial do projeto (AP1)

Disciplina: Informática Aplicada à Educação I
Equipe: Davi Guilherme, Rafael Santos e Pedro Yutaro
Produto: AgentLab, plataforma web para ensinar a integração crítica e ética de IA ao desenvolvimento de software

Este documento consolida e revisa as fichas das Etapas I e II. Nas Etapas anteriores a plataforma aparecia como "AgenteLab"; adotamos agora o nome AgentLab em todos os artefatos. As mudanças de conteúdo em relação às fichas estão indicadas nos pontos em que ocorrem.

## 1. Introdução e problema/necessidade educacional

### 1.1 Problema identificado

Os cursos técnicos e superiores de TI ainda formam o estudante, sobretudo, na sintaxe das linguagens e na modelagem de sistemas. Esses fundamentos continuam necessários, mas o trabalho de quem desenvolve software mudou depressa: assistentes de código, modelos de linguagem acessados por API e agentes que executam tarefas com ferramentas já fazem parte da rotina de muitas equipes. O estudante chega ao primeiro estágio sabendo programar e, em geral, sem critério para decidir quando uma sugestão de IA ajuda, quando atrapalha e como verificar o que ela devolveu.

A necessidade educacional que a equipe identificou, portanto, é a de um percurso estruturado, com prática e retorno, que ensine estudantes da fase final a integrar IA ao desenvolvimento de software de forma crítica e ética. Hoje esse aprendizado acontece de maneira solta e autodidata, e o professor tem pouco material pronto para levá-lo à sala de aula.

### 1.2 Contexto em que ocorre

O problema aparece em cursos técnicos e de graduação em áreas de TI, nas disciplinas de programação, engenharia de software e projeto integrador. Ele é mais agudo na metade final do curso, quando o estudante começa a estagiar, prepara o trabalho de conclusão e se aproxima dos processos seletivos. Segundo a ficha da Etapa I, o desalinhamento é relatado de forma quase unânime por colegas dentro e fora da computação, e um dos autores o vive como estudante de TI. Trata-se de uma percepção da equipe, e não de uma pesquisa feita por nós.

A rigidez curricular agrava o quadro. Alterar a ementa de um curso leva tempo, enquanto as ferramentas de IA mudam em meses. Cabe ao professor decidir, por conta própria, o quanto desse conteúdo cabe nas disciplinas que já existem, muitas vezes sem ter tido formação em IA aplicada.

### 1.3 Público-alvo

O público-alvo são estudantes da metade final de cursos técnicos e de graduação em TI que já dominam os fundamentos de programação, modelagem de dados e consumo de APIs REST. Os professores dessas disciplinas e os monitores que apoiam as turmas são usuários diretos, porque conduzem e acompanham o uso da plataforma.

### 1.4 Justificativa e relevância

A formação de um profissional que usa IA sem entender seus limites tem custo para todos os lados. O estudante perde competitividade, a empresa recebe júnior que precisa ser treinado do zero nesse ponto e a instituição vê o curso se afastar do que o mercado pede. A Etapa I chamou essa consequência de formação de "analfabetos tecnológicos". Preferimos descrevê-la de modo mais concreto: o egresso que aceita a saída de um modelo sem testá-la, não sabe escrever o que quer construir antes de pedir código e não consegue justificar suas escolhas diante de um revisor.

A relevância também é social e ética. O Marco de Competências em IA para Estudantes da UNESCO (MIAO; SHIOHIRA, 2024) organiza a formação em quatro dimensões: mentalidade centrada no ser humano, ética da IA, técnicas e aplicações de IA e projeto de sistemas de IA. A proposta do AgentLab parte dessa estrutura, porque saber usar a ferramenta sem refletir sobre seus riscos é uma formação incompleta.

### 1.5 Evidências e indícios

As evidências a seguir foram revisadas em relação à Etapa I. Dois pontos mudaram. Primeiro, a ficha citava um percentual de escolas com oferta de formação em programação para professores atribuído ao Cetic.br. A equipe não conseguiu confirmar esse número em fonte primária e, por isso, ele foi retirado. Segundo, a maior parte dos dados públicos que localizamos trata da educação básica e do mercado de trabalho em geral, e não especificamente do ensino técnico e superior de TI. Tratamos esses dados como indícios, e a lacuna de dados sobre o nosso recorte está registrada como limitação.

O Fórum Econômico Mundial, no Future of Jobs Report 2025, projeta para 2030 a criação de 170 milhões de novos postos de trabalho e a extinção de 92 milhões, com saldo líquido de 78 milhões, e estima que quase 40% das competências exigidas no trabalho devem mudar até lá (WORLD ECONOMIC FORUM, 2025). O relatório se baseia em uma pesquisa com empregadores, de modo que reflete a expectativa das empresas, mas ela indica a direção do mercado que o egresso de TI encontrará.

A pesquisa TIC Educação 2024, do Cetic.br, mostra que sete em cada dez estudantes do ensino médio usuários de internet já recorrem a IA generativa em pesquisas escolares e que apenas cerca de um terço relata ter recebido orientação da escola sobre como usá-la (CETIC.BR, 2025). Os dados se referem a estudantes mais jovens do que o nosso público, mas sugerem que o uso ocorre antes da orientação, hábito que tende a chegar assim ao ensino técnico e superior.

No plano curricular, a Base Nacional Comum Curricular e o complemento sobre Computação, instituído pela Resolução CNE/CEB nº 1/2022, preveem o desenvolvimento do pensamento computacional e de competências digitais na educação básica (BRASIL, 2018; BRASIL, 2022). A exigência existe no papel, e a Etapa I apontou que a prática pedagógica nem sempre a concretiza. Essa segunda parte do argumento vem da percepção da equipe e de leituras sobre pensamento computacional, e não de um dado que tenhamos conseguido confirmar, motivo pelo qual a plataforma oferece roteiros de aula prontos em vez de pressupor que o professor já domine o assunto.

### 1.6 Soluções existentes e limitações

A ficha da Etapa I mencionava, de forma genérica, cursos de extensão e projetos extracurriculares isolados. Nesta versão, comparamos o AgentLab a iniciativas que qualquer pessoa pode consultar.

O CS50.ai, conjunto de ferramentas de IA do curso CS50 de Harvard, inclui um assistente que age como tutor e conduz o aluno até a resposta em vez de entregá-la (LIU et al., 2024). É a referência mais próxima da nossa ideia de tutor com dicas graduais. Porém, foi concebido para um curso introdutório de computação e para ensinar programação, e não para ensinar a construir aplicações com modelos de linguagem.

O curso gratuito de agentes da Hugging Face cobre fundamentos de agentes, frameworks, agentes com recuperação de informação e um projeto final, e exige conhecimento básico de Python e de modelos de linguagem (HUGGING FACE, [s.d.]). Os cursos curtos da DeepLearning.AI, como o de RAG agêntico com LlamaIndex, ensinam técnicas específicas em poucas dezenas de minutos (DEEPLEARNING.AI, [s.d.]). O repositório Generative AI for Beginners, da Microsoft, reúne 21 lições sobre como construir aplicações de IA generativa (MICROSOFT, [s.d.]). Os três são bons materiais técnicos, mas, até onde conseguimos verificar nas páginas de cada um, são pensados para o estudo individual: não oferecem gestão de turma, atribuição de atividades com prazo nem painel para o professor, e não pedem que o estudante justifique o uso que fez da IA.

O quadro geral é o seguinte. Há bom conteúdo técnico disponível, e há um tutor que não entrega a resposta, mas não encontramos um ambiente que combine, para o ensino técnico e superior de TI, uma trilha progressiva em português, a escrita de especificação antes do código, um tutor com dicas graduais, avaliação do uso crítico da IA e acompanhamento do professor. A proposta do AgentLab ocupa essa combinação.

## 2. Usuários, stakeholders e contexto de uso

### 2.1 Usuários principais

O estudante é o usuário central. Cursa a metade final de um curso de TI, programa sem dificuldade, mas usa IA de forma intuitiva e não sabe avaliar o resultado. Estuda em sessões curtas, geralmente à noite, porque trabalha ou estagia. Seus objetivos são ganhar segurança para usar IA no trabalho e ter algo concreto para mostrar em processos seletivos. As dificuldades são a falta de um percurso organizado, o custo das APIs, o inglês técnico apenas intermediário e o tempo escasso.

O professor é o mediador. Domina a disciplina que leciona, mas muitas vezes não teve formação em IA aplicada, e quer atualizar as aulas sem reescrever a ementa. Precisa de desafios prontos, de controle de prazos e de uma forma de saber quem está com dificuldade e em quais conceitos a turma erra mais.

O monitor é um estudante mais avançado que ajuda a turma. Precisa enxergar o progresso dos colegas para saber a quem apoiar.

### 2.2 Demais stakeholders

A instituição de ensino fornece os laboratórios e, no modelo que propomos, a cota de acesso aos modelos de linguagem. Seu interesse é manter os cursos alinhados ao mercado e controlar o custo. A coordenação de curso decide se a plataforma entra nas disciplinas e se preocupa com a aderência às diretrizes curriculares, com a carga dos professores e com indicadores de aprendizagem da turma.

Os familiares aparecem na Etapa I como atores indiretos. No público do ensino técnico e na graduação inicial, muitos estudantes dependem financeiramente da família, que espera que o curso leve a um emprego. Não interagem com o sistema, e por isso não há funcionalidade voltada a eles, mas a empregabilidade é o motivo pelo qual o investimento familiar se justifica.

O mercado, representado por empresas e recrutadores, recebe os egressos. Seu interesse está em profissionais que saibam usar IA com critério, e o portfólio de projetos previsto para versões futuras dá a eles evidência concreta de competência.

### 2.3 Contexto de uso

O estudante utiliza a plataforma em dois momentos. Em sala, nos laboratórios, resolve os desafios atribuídos pelo professor, em geral em duplas ou pequenos grupos. Fora da sala, avança na trilha no próprio ritmo, em computadores de configuração média ou no celular, que serve sobretudo para a leitura dos módulos. O professor usa a plataforma tanto no planejamento, ao escolher desafios e definir prazos, quanto depois das aulas, ao consultar o painel. A conexão pode ser instável em alguns laboratórios e residências, circunstância que orienta o salvamento automático do progresso.

### 2.4 Personas

As personas abaixo são fictícias. Foram construídas a partir da experiência da própria equipe como estudantes de TI e das características descritas na Etapa I, e não de entrevistas formais.

| Campo | Lucas Andrade |
|---|---|
| Perfil | 22 anos, 6º período de Análise e Desenvolvimento de Sistemas, estagiário em uma software house |
| Papel | Estudante |
| Contexto | Estuda à noite, em sessões curtas, depois do expediente |
| Conhecimentos | Programa bem e já consome APIs REST |
| Uso atual de IA | Usa o ChatGPT "no improviso" |
| Dificuldade | Não sabe justificar quando a IA ajuda e quando atrapalha |
| Objetivos | Aprender a integrar modelos de linguagem em sistemas e conseguir explicar suas decisões ao time |
| Necessidades | Módulos curtos, prática com problemas parecidos com os do estágio, retorno claro e conteúdo em português |

| Campo | Profa. Márcia Lopes |
|---|---|
| Perfil | 41 anos, leciona Engenharia de Software e Projeto Integrador |
| Papel | Professora |
| Contexto | Prepara aulas em horários apertados e trabalha com ementas já aprovadas |
| Conhecimentos | Domina a disciplina, sem formação em IA aplicada |
| Dificuldade | Quer incluir o tema nas aulas, mas não tem material estruturado nem tempo para criá-lo |
| Objetivos | Atualizar as aulas sem reescrever a ementa e saber como a turma está evoluindo |
| Necessidades | Desafios prontos para atribuir com prazo, painel simples de progresso e controle do consumo de IA |

| Campo | Bianca Torres |
|---|---|
| Perfil | 8º período, monitora da disciplina |
| Papel | Monitora |
| Contexto | Ajuda a turma em horários de plantão e nos laboratórios |
| Conhecimentos | Conhece a disciplina e a rotina dos colegas |
| Dificuldade | Não sabe qual colega está travado até que ele peça ajuda |
| Objetivos | Apoiar quem mais precisa e aprender a mediar o uso de IA |
| Necessidades | Acesso ao painel da turma para identificar quem está atrasado e em qual conceito |

### 2.5 Cenários de uso

Cenário 1, estudo de Lucas. Numa terça à noite, Lucas abre o AgentLab no notebook, depois de um dia de estágio. Faz o login, aceita o termo de consentimento e vê na tela inicial que o desafio de triagem de chamados vence na sexta. Lê um módulo de quinze minutos sobre chamadas a modelos de linguagem, que lhe lembra uma requisição REST comum, e consulta o glossário para um termo que não conhecia. Em seguida abre o desafio e é impedido de escrever código antes de redigir a especificação. Descreve as categorias, as prioridades e o formato JSON esperado. Só então o ambiente de execução é liberado.

Cenário 2, a dúvida durante o desafio. No ambiente de execução, Lucas faz o modelo classificar os chamados e a saída vem com campos inventados. Ele pede ajuda ao tutor, que não entrega o código, mas pergunta se a resposta do modelo está sendo validada contra um esquema. Como ainda não entendeu, pede uma segunda dica, mais direta, e o contador de cota mostra quanto do seu limite foi usado. Ele corrige o código, envia a entrega e vê o resultado: dois testes falharam, entre eles o que rejeita prioridades fora da lista, e o critério de revisão humana para respostas de baixa confiança ficou como parcial. Por fim, registra no diário de decisões que adaptou uma sugestão do tutor e explica o motivo.

Cenário 3, a visão da professora. Márcia cria a turma de Projeto Integrador, atribui o desafio de triagem com prazo de sexta e define a cota de uso da turma e o limite de cada estudante. Na quinta, abre o painel e vê que quatro estudantes precisam de atenção, entre eles um que ainda não começou, e que a validação da saída do modelo é o conceito com mais erros. Decide dedicar dez minutos da aula seguinte a esse tema. Bianca, que também consulta o painel, mas só para leitura, procura esses quatro colegas para saber se há algum bloqueio.

## 3. Fundamentação e proposta educacional

A proposta se apoia no construtivismo e, em particular, no construcionismo de Seymour Papert (1980), para quem o aluno aprende com mais solidez ao construir um artefato que tenha sentido para ele. Por isso cada trilha termina em um projeto que funciona, e não em uma prova de múltipla escolha. O desafio da triagem de chamados é um exemplo: o estudante entrega um classificador que ele mesmo construiu e testou.

A aprendizagem significativa de David Ausubel (AUSUBEL; NOVAK; HANESIAN, 1980) justifica a ordem das trilhas. O público já sabe programar e consumir APIs, e esse conhecimento serve de ancoragem para conceitos novos. Uma chamada a um modelo de linguagem é apresentada como extensão de algo que o estudante já faz, o que reduz a sensação de começar do zero.

O tutor foi pensado a partir da zona de desenvolvimento proximal de Vygotsky (2007) e da noção de andaimento, descrita por Wood, Bruner e Ross (1976). As dicas são graduais, em três níveis, e a ideia é que o apoio sirva para o estudante avançar, e não para substituir seu raciocínio. O CS50.ai segue uma linha parecida ao conduzir o aluno até a resposta (LIU et al., 2024), o que nos dá uma referência de que a estratégia é viável em escala.

Entre as metodologias ativas, a principal é a aprendizagem baseada em projetos, já que os desafios partem de situações reais e exigem decisões de projeto. A plataforma admite também a sala de aula invertida: o professor indica os módulos para estudo prévio e reserva a aula para prática e discussão. O diário de decisões trabalha a metacognição, pois obriga o estudante a refletir sobre o caminho que o levou ao resultado, e o feedback por critério se apoia em Hattie e Timperley (2007), segundo os quais o efeito do feedback depende do modo como ele é dado, e não apenas de existir.

Os objetivos de cada módulo e desafio foram classificados pela Taxonomia de Bloom revisada (ANDERSON; KRATHWOHL, 2001), que vai de lembrar e compreender até avaliar e criar. Os desafios têm um nível associado, registrado no modelo de dados, e concentram-se em aplicar, avaliar e criar. Os conteúdos tomam como referência o Marco de Competências em IA para Estudantes da UNESCO (MIAO; SHIOHIRA, 2024). Do lado das tecnologias educacionais, a solução reúne a organização de turmas e conteúdos própria de ambientes virtuais de aprendizagem e o acompanhamento individual característico de sistemas tutores inteligentes.

## 4. Descrição da solução

### 4.1 Objetivo

O AgentLab pretende apoiar estudantes da fase final de cursos técnicos e superiores de TI no desenvolvimento das competências necessárias para integrar ferramentas de IA ao desenvolvimento de software de forma crítica e ética, por meio de prática orientada em problemas próximos da realidade profissional. Também busca oferecer aos professores condições de trabalhar o tema dentro das disciplinas existentes. A intenção não é ensinar uma ferramenta específica, e sim fazer com que o estudante entenda como modelos de linguagem e agentes funcionam, saiba quando usá-los e consiga justificar o que decidiu.

### 4.2 Descrição geral e forma de utilização

O AgentLab é uma plataforma web organizada em cinco trilhas progressivas: fundamentos de modelos de linguagem, aplicações com APIs de IA, recuperação de informação (RAG), agentes e ferramentas, e avaliação e testes de respostas de IA. Um módulo transversal trata de ética, segurança e uso crítico. Cada trilha reúne módulos de 15 a 20 minutos e desafios inspirados em situações de trabalho.

O ciclo de um desafio tem cinco passos. O estudante lê o enunciado e escreve a especificação; só depois o ambiente de execução é liberado; durante a implementação, ele pode pedir dicas graduais ao tutor; ao enviar, a entrega é avaliada por testes e por critérios de uso crítico; por último, ele registra no diário de decisões o que aceitou, adaptou ou descartou das sugestões da IA. O professor cria turmas, atribui desafios com prazo, acompanha o painel e define a cota de uso dos modelos.

### 4.3 Contribuição esperada

Esperamos transformar um aprendizado hoje disperso em um percurso com prática, retorno e acompanhamento. Para o estudante, isso significa ganhar critério e um projeto concreto. Para o professor, significa receber desafios prontos e dados sobre a turma, o que permite atualizar a formação sem esperar a revisão formal do currículo. Para a instituição, o controle da cota torna o custo previsível.

### 4.4 Das necessidades às funcionalidades

As necessidades levantadas na Etapa II se desdobram nas funcionalidades da primeira versão da seguinte forma. A necessidade de um percurso organizado é atendida pelas trilhas e módulos. A de praticar com problemas reais, pelos desafios com especificação e ambiente de execução. O retorno sobre o que foi construído vem da correção automática com feedback por critério. A orientação para o uso crítico e ético da IA fica a cargo do tutor com dicas graduais e do diário de decisões. O vínculo com as disciplinas e o acompanhamento docente aparecem na gestão de turmas, na atribuição de desafios e no painel. Estudar com pouco tempo é viabilizado por módulos curtos e salvamento automático; o custo das APIs, pelo controle de cota; e a barreira do inglês, pelo conteúdo em português com glossário. A necessidade de demonstrar experiência em processos seletivos será atendida pelo portfólio exportável, que ficou como funcionalidade desejável para versões futuras.

## 5. Requisitos funcionais e não funcionais

### 5.1 Requisitos funcionais

| ID | Requisito | Ator | Prioridade |
|---|---|---|---|
| RF01 | Cadastro e autenticação de usuários com perfis de estudante, professor e monitor | Estudante, professor, monitor | Essencial |
| RF02 | Diagnóstico inicial dos conhecimentos prévios do estudante | Estudante | Desejável |
| RF03 | Recomendação de trilha a partir do diagnóstico | Estudante | Desejável |
| RF04 | Trilhas compostas por módulos curtos com conteúdo e exercícios | Estudante | Essencial |
| RF05 | Desafios práticos baseados em cenários reais de desenvolvimento de software | Estudante, professor | Essencial |
| RF06 | Exigir que o estudante escreva e envie uma especificação antes de implementar | Estudante | Essencial |
| RF07 | Ambiente de execução de código com acesso controlado a modelos de linguagem | Estudante | Essencial |
| RF08 | Tutor com IA que oriente por perguntas e dicas graduais, sem fornecer a solução completa | Estudante | Essencial |
| RF09 | Avaliação automática das entregas por testes e critérios definidos, com feedback ao estudante | Estudante, professor | Essencial |
| RF10 | Diário de decisões sobre o uso da IA em cada desafio | Estudante, professor | Essencial |
| RF11 | Criação de turmas e atribuição de desafios com prazo | Professor | Essencial |
| RF12 | Painel com o progresso dos estudantes e as dificuldades mais frequentes da turma | Professor, monitor | Essencial |
| RF13 | Comentários de professor e monitores nas entregas | Professor, monitor | Desejável |
| RF14 | Fórum de dúvidas por turma | Estudante, monitor, professor | Desejável |
| RF15 | Portfólio dos projetos concluídos, com exportação para o GitHub | Estudante | Desejável |
| RF16 | Roteiros de aula alinhados às trilhas | Professor | Desejável |
| RF17 | Definição e acompanhamento da cota de uso de modelos de linguagem: a turma tem um teto, e cada estudante recebe um limite individual dentro desse teto | Professor | Essencial |

Na Etapa II, o RF17 falava apenas em cota por turma, enquanto o RNF07 falava em limite por estudante. Resolvemos a inconsistência com uma regra única, adotada no RF17 e no RNF07 e refletida nas entidades COTA e USO_MODELO: o professor define um teto de tokens para a turma e, dentro dele, um limite por estudante. Assim, um aluno não consome sozinho a cota de todos, e a instituição mantém o custo sob controle.

### 5.2 Requisitos não funcionais

| ID | Requisito | Justificativa | Prioridade |
|---|---|---|---|
| RNF01 | Interface e conteúdo em português, com glossário para termos técnicos em inglês | Parte do público tem inglês técnico apenas intermediário | Essencial |
| RNF02 | Páginas carregam em até 3 segundos em conexão de 10 Mbps, e o tutor responde em até 10 segundos | Esperas longas atrapalham sessões curtas de estudo | Desejável |
| RNF03 | Funcionamento nos principais navegadores e em notebooks de configuração média, com leitura adaptada ao celular | Equipamentos variados entre os estudantes | Desejável |
| RNF04 | Interface conforme a WCAG 2.1, nível AA (W3C, 2018) | Garantir uso por pessoas com deficiência visual ou motora | Desejável |
| RNF05 | Tratamento de dados pessoais e de desempenho conforme a LGPD, Lei nº 13.709/2018, com resultado de cada aluno visível apenas a ele e aos docentes da turma | Exigência legal para sistemas com dados de estudantes | Essencial |
| RNF06 | Código dos estudantes executado em ambiente isolado, com chaves de API nunca expostas | Proteger a plataforma e os créditos da instituição | Essencial |
| RNF07 | Consumo de modelos de linguagem limitado por estudante, dentro do teto da turma definido no RF17, com prioridade para modelos abertos ou de baixo custo | O custo das APIs é uma restrição para a adoção | Essencial |
| RNF08 | Progresso salvo automaticamente; módulos de leitura acessíveis sem conexão | Internet instável em alguns laboratórios e residências | Desejável (salvamento automático essencial; acesso offline é opcional) |
| RNF09 | Disponibilidade mínima de 99% no período letivo | Falhas em véspera de entrega prejudicam a turma | Desejável |
| RNF10 | Trilhas, módulos e desafios cadastráveis e atualizáveis sem alterar o código | O conteúdo precisa acompanhar a evolução rápida da IA | Desejável |

O RNF08 reúne duas ideias de pesos diferentes. O salvamento automático do progresso é simples e faz parte da primeira versão. O acesso offline aos módulos de leitura é desejável, e só será implementado se houver tempo, pois exige armazenamento local e sincronização.

### 5.3 Priorização

O critério foi o da Etapa II. É essencial o que a proposta principal exige para existir: sem desafios, tutor, avaliação e acompanhamento do professor, o AgentLab seria só um site de conteúdo. É desejável o que agrega valor, mas pode ficar para uma versão posterior.

| Grupo | Itens | Justificativa |
|---|---|---|
| Essencial | RF01, RF04, RF05, RF06, RF07, RF08, RF09, RF10, RF11, RF12, RF17 | Formam o ciclo completo do estudante e o acompanhamento do professor, além do controle de custo |
| Essencial (não funcional) | RNF01, RNF05, RNF06, RNF07 | Idioma, proteção de dados, execução segura e limite de consumo condicionam a adoção pela instituição |
| Desejável | RF02, RF03 | Na primeira versão todos começam pela mesma trilha, e o professor pode indicar o caminho |
| Desejável | RF13, RF14 | O feedback automático cobre a primeira versão, e a turma já usa outros canais de conversa |
| Desejável | RF15, RF16 | Agregam valor, mas não afetam o aprendizado em si e podem ser produzidos aos poucos |
| Desejável (não funcional) | RNF02, RNF03, RNF04, RNF08 (offline), RNF09, RNF10 | Melhoram a experiência e a manutenção. Contraste e navegação por teclado já foram considerados no protótipo, e a adequação completa à WCAG virá depois |

A Etapa II não classificou todos os requisitos não funcionais. Os de idioma (RNF01) e de limite por estudante (RNF07) foram classificados por nós como essenciais, por decorrerem do RF17 e do público do projeto. Os demais não classificados foram considerados desejáveis.

### 5.4 Rastreabilidade dos requisitos essenciais

| Requisito essencial | Caso de uso | Tela do protótipo |
|---|---|---|
| RF01 | UC01 Autenticar-se | 01 Login |
| RF04 | UC02 Estudar módulo | 02 Início, 03 Módulo |
| RF05 | UC03 Resolver desafio | 04 Especificação |
| RF06 | UC04 Escrever especificação | 04 Especificação |
| RF07 | UC05 Executar código com IA | 05 Ambiente e tutor |
| RF08 | UC06 Solicitar dica ao tutor | 05 Ambiente e tutor |
| RF09 | UC07 Enviar entrega e receber feedback | 06 Resultado |
| RF10 | UC08 Registrar diário de decisões | 07 Diário |
| RF11 | UC09 Gerenciar turma, UC10 Atribuir desafio | 08 Turmas, 09 Atribuir (e prazos na tela 02) |
| RF12 | UC11 Acompanhar painel da turma | 10 Painel |
| RF17 | UC12 Definir cota de uso | 11 Cota (e contador na tela 05) |

## 6. Modelagem do sistema

### 6.1 Diagrama de casos de uso

![Diagrama de casos de uso do AgentLab](../img/modelagem/casos-de-uso.png)

Os atores são Estudante, Professor e Monitor. O Serviço de IA (tutor e modelo de linguagem) é um ator secundário, acionado pelos casos de uso UC05 e UC06. Modelamos apenas os casos de uso ligados aos requisitos essenciais. O UC03 inclui (include) o UC04 e o UC05, porque não se resolve um desafio sem especificar e executar. O UC06 estende (extend) o UC03, já que a dica é opcional e acionada pelo estudante quando ele precisa.

### 6.2 Descrição dos principais casos de uso

#### UC03 Resolver desafio

- Ator principal: Estudante. Ator secundário: Serviço de IA (por meio do UC05).
- Objetivo: construir uma solução para um desafio atribuído, passando por especificação, implementação e envio.
- Pré-condições: o estudante está autenticado, é matriculado em uma turma e o desafio foi atribuído a ela (UC10) com prazo em aberto.
- Fluxo principal:
  1. O estudante seleciona um desafio na tela inicial.
  2. O sistema exibe cenário, enunciado e critérios de avaliação.
  3. O estudante escreve a especificação (UC04).
  4. O sistema libera o ambiente de execução.
  5. O estudante implementa e executa o código, consultando o modelo de linguagem (UC05).
  6. O estudante envia a entrega (UC07).
- Fluxos alternativos:
  - 3a. Se o estudante tenta acessar o ambiente sem enviar a especificação, o sistema bloqueia o acesso e indica o que falta.
  - 5a. Se a cota individual se esgota, o sistema avisa e mantém o ambiente disponível sem acesso ao modelo.
  - 5b. Se o estudante precisa de ajuda, pode solicitar uma dica ao tutor (UC06).
  - 6a. Se o prazo terminou, o sistema registra a entrega como atrasada ou a recusa, conforme a configuração do professor.
  - Em qualquer ponto, o sistema salva o rascunho automaticamente, e o estudante pode sair e retomar depois.
- Pós-condições: a entrega fica registrada com especificação e código, vinculada à atribuição, e a avaliação é iniciada.
- Requisitos relacionados: RF05, RF06, RF07, RF09, RNF06.

#### UC06 Solicitar dica ao tutor

- Ator principal: Estudante. Ator secundário: Serviço de IA.
- Objetivo: receber orientação sobre o desafio sem obter a solução pronta.
- Pré-condições: o estudante está resolvendo um desafio (UC03) com a especificação já enviada e ainda tem cota individual disponível.
- Fluxo principal:
  1. O estudante escreve a dúvida e pede uma dica.
  2. O sistema determina o nível da dica: 1 (pergunta), 2 (pista) ou 3 (indicação concreta), conforme as dicas já pedidas naquela entrega.
  3. O sistema envia ao Serviço de IA a pergunta, o contexto do desafio e a instrução de não revelar a solução completa.
  4. O Serviço de IA responde com uma pergunta orientadora ou uma dica.
  5. O sistema exibe a resposta, registra a interação e desconta os tokens usados da cota.
- Fluxos alternativos:
  - 2a. Se o estudante já usou o nível 3, o sistema informa que não há dica mais detalhada e sugere procurar o monitor ou o professor.
  - 4a. Se o Serviço de IA não responde dentro do prazo, o sistema avisa e não desconta a cota.
  - 1a. Se o estudante pede o código pronto, o tutor recusa, explica que a decisão faz parte do aprendizado e devolve uma pergunta que o leva a pensar na verificação necessária.
  - 5a. Se a cota estiver esgotada, o sistema informa e não envia a pergunta.
- Pós-condições: uma interação do tutor fica registrada, com nível, pergunta, resposta e tokens, e o consumo é atualizado.
- Requisitos relacionados: RF08, RF17, RNF02, RNF07.

#### UC07 Enviar entrega e receber feedback

- Ator principal: Estudante.
- Objetivo: submeter a solução e receber retorno sobre o que foi construído.
- Pré-condições: o estudante tem uma especificação enviada e código preparado para o desafio.
- Fluxo principal:
  1. O estudante confirma o envio.
  2. O sistema registra a entrega com data e hora.
  3. O sistema executa os testes automáticos em ambiente isolado.
  4. O sistema avalia os critérios de uso crítico definidos para o desafio.
  5. O sistema exibe o resultado: uma nota preliminar, os testes aprovados e reprovados, os critérios de uso crítico (atendido, parcial ou não atendido) e um comentário por critério.
  6. O sistema convida o estudante a registrar o diário de decisões (UC08), etapa necessária para finalizar a entrega.
- Fluxos alternativos:
  - 1a. Se a especificação estiver vazia, o sistema impede o envio.
  - 3a. Se o código falhar ao executar, o sistema mostra o erro e conta a entrega como não aprovada nos testes, sem encerrar o fluxo.
  - 3b. Se o ambiente de testes estiver indisponível, o sistema mantém a entrega como pendente e informa o estudante.
  - 5a. O estudante pode corrigir o código e reenviar, desde que o prazo permita.
- Pós-condições: a entrega e o resultado por critério ficam registrados e visíveis ao estudante e aos docentes da turma. A entrega só passa ao status finalizada depois do diário completo.
- Requisitos relacionados: RF09, RNF05, RNF06.

#### UC10 Atribuir desafio

- Ator principal: Professor.
- Objetivo: disponibilizar um desafio a uma turma, com prazo.
- Pré-condições: o professor está autenticado, possui ao menos uma turma e o banco de desafios contém desafios disponíveis.
- Fluxo principal:
  1. O professor escolhe a turma.
  2. O sistema lista os desafios com trilha, nível de Bloom e tempo estimado.
  3. O professor seleciona um desafio.
  4. O professor define o prazo de entrega e o nível máximo de dica do tutor; o sistema mostra um resumo com o número de estudantes que serão avisados.
  5. O professor confirma a atribuição.
  6. O sistema registra a atribuição, avisa os estudantes e passa a exibir o desafio na tela inicial deles.
- Fluxos alternativos:
  - 4a. Se a data de prazo estiver no passado, o sistema recusa e pede outra.
  - 5a. Se o desafio já consta entre as atribuições ativas da turma, o sistema avisa e oferece alterar o prazo da atribuição existente.
  - 5b. O professor pode cancelar antes de confirmar, sem efeito sobre a turma.
- Pós-condições: existe uma atribuição vinculando turma, desafio e prazo, visível na tela inicial dos estudantes.
- Requisitos relacionados: RF05, RF11.

#### UC11 Acompanhar painel da turma

- Atores: Professor e Monitor.
- Objetivo: identificar quem precisa de apoio e quais conceitos a turma domina menos.
- Pré-condições: o usuário está autenticado, tem papel de professor ou monitor na turma e existem atribuições na turma.
- Fluxo principal:
  1. O usuário seleciona a turma.
  2. O sistema exibe indicadores da turma (progresso médio, entregas finalizadas, estudantes que precisam de atenção e cota usada) e a situação de cada estudante no desafio.
  3. O sistema apresenta os conceitos com mais erros, calculados a partir dos critérios não atendidos.
  4. O usuário filtra a tabela por situação ou busca um estudante pelo nome.
  5. O usuário consulta a lista de estudantes que precisam de atenção, com o motivo (inatividade, cota quase esgotada ou dependência do tutor).
- Fluxos alternativos:
  - 2a. Se ainda não há entregas, o sistema mostra o progresso nos módulos e uma mensagem informando que os dados de entrega estão pendentes.
  - 5a. O monitor vê o mesmo painel em modo somente leitura, sem atribuir desafios, exportar dados ou alterar cotas, ações restritas ao professor.
- Pós-condições: nenhuma alteração de dados; apenas consulta.
- Requisitos relacionados: RF12, RNF05.

#### UC12 Definir cota de uso

- Ator principal: Professor.
- Objetivo: controlar o consumo de modelos de linguagem da turma e de cada estudante.
- Pré-condições: o professor está autenticado e é responsável pela turma.
- Fluxo principal:
  1. O professor seleciona a turma e abre a tela de cota.
  2. O sistema mostra o consumo do mês, a projeção até o fim do período, o uso diário da turma, o teto da turma e o limite individual.
  3. O professor informa o novo teto mensal da turma, em tokens.
  4. O professor informa o limite por estudante e o percentual em que o aviso de consumo é emitido; o sistema calcula na hora a soma dos limites.
  5. O professor confirma em Salvar limites.
  6. O sistema salva a cota e aplica os limites a partir desse momento. Ao criar uma turma (UC09), a cota padrão é de 1.500.000 tokens por mês e 50.000 por estudante.
- Fluxos alternativos:
  - 4a. Se o limite por estudante, multiplicado pelo número de matriculados, ultrapassar o teto da turma, o sistema avisa e impede o salvamento até que os valores sejam corrigidos.
  - 5a. Se o novo limite for menor que o consumo já feito por um estudante, o sistema mantém o histórico e bloqueia novas chamadas ao modelo para ele (regra prevista, não demonstrada no protótipo).
  - 5b. O professor pode sair sem salvar, e as alterações são descartadas.
- Pós-condições: a cota da turma e o limite individual ficam atualizados, e as próximas chamadas ao modelo seguem os novos valores.
- Requisitos relacionados: RF17, RNF07.

#### Demais casos de uso

- UC01 Autenticar-se (estudante, professor, monitor): entrada com perfil e registro do consentimento LGPD. RF01.
- UC02 Estudar módulo (estudante): leitura de módulo curto com glossário e marcação de progresso. RF04.
- UC04 Escrever especificação (estudante): redação do que será construído antes do código, condição para liberar o ambiente. RF06. Incluído no UC03.
- UC05 Executar código com IA (estudante e Serviço de IA): execução isolada com acesso controlado a modelos. RF07. Incluído no UC03.
- UC08 Registrar diário de decisões (estudante): para cada sugestão da IA, registrar se aceitou, adaptou ou descartou e por quê, com justificativa mínima de 20 caracteres. Só com o diário completo a entrega pode ser finalizada. RF10.
- UC09 Gerenciar turma (professor): criar turma, com nome, disciplina, semestre e turno, e consultar as turmas existentes. RF11.

### 6.3 Modelo entidade-relacionamento

![Modelo entidade-relacionamento do AgentLab](../img/modelagem/der.png)

O modelo tem quinze entidades. O núcleo de pessoas e turmas é formado por USUARIO, TURMA e MATRICULA. O conteúdo, por TRILHA, MODULO e DESAFIO, com CRITERIO descrevendo como o desafio é avaliado. O trabalho do estudante aparece em ATRIBUICAO, ENTREGA e RESULTADO_CRITERIO, e o uso da IA em INTERACAO_TUTOR, REGISTRO_DIARIO, COTA e USO_MODELO.

Os relacionamentos principais são os seguintes. Um professor (USUARIO) é responsável por várias turmas, e usuários se vinculam a turmas por MATRICULA, em relação muitos-para-muitos com um papel. Uma trilha tem vários módulos e vários desafios, e cada desafio tem vários critérios. A ATRIBUICAO liga turma e desafio com um prazo, e cada atribuição recebe várias entregas, uma por estudante. A entrega se relaciona com os critérios pela tabela RESULTADO_CRITERIO e tem várias interações do tutor e vários registros no diário. A turma tem uma cota por período, e cada consumo de modelo é registrado em USO_MODELO por usuário e turma.

#### Dicionário de dados

| Entidade | Atributos | Descrição |
|---|---|---|
| USUARIO | id (PK), nome, email, senha_hash, perfil (estudante, professor, monitor), consentimento_lgpd_em | Pessoa que acessa o sistema. A senha é guardada apenas em forma de hash, e a data do consentimento comprova o aceite da LGPD |
| TURMA | id (PK), nome, disciplina, semestre, professor_id (FK para USUARIO) | Grupo de estudantes de uma disciplina em um semestre, sob um professor responsável |
| MATRICULA | usuario_id (FK), turma_id (FK), papel (estudante ou monitor); PK composta | Vínculo de um usuário com uma turma, indicando seu papel nela. O professor se liga à turma pelo campo professor_id |
| TRILHA | id (PK), titulo, descricao, ordem | Sequência temática de aprendizagem, como "Aplicações com APIs de IA" |
| MODULO | id (PK), trilha_id (FK), titulo, conteudo, duracao_min, ordem | Unidade curta de conteúdo pertencente a uma trilha |
| PROGRESSO_MODULO | usuario_id (FK), modulo_id (FK), status, atualizado_em | Situação de cada estudante em cada módulo (não iniciado, em andamento ou concluído) |
| DESAFIO | id (PK), trilha_id (FK), titulo, cenario, enunciado, nivel_bloom | Problema prático de uma trilha, com nível da taxonomia de Bloom |
| CRITERIO | id (PK), desafio_id (FK), descricao, tipo (teste ou uso_critico), peso | Item de avaliação de um desafio, que pode ser um teste automático ou um critério de uso crítico da IA |
| ATRIBUICAO | id (PK), turma_id (FK), desafio_id (FK), prazo | Disponibilização de um desafio a uma turma, com prazo |
| ENTREGA | id (PK), atribuicao_id (FK), estudante_id (FK), especificacao, codigo, status (rascunho, enviada ou finalizada), enviada_em | Solução de um estudante para uma atribuição |
| RESULTADO_CRITERIO | entrega_id (FK), criterio_id (FK), atendido, comentario | Resultado de cada critério em uma entrega, com comentário de feedback |
| INTERACAO_TUTOR | id (PK), entrega_id (FK), nivel_dica (1 a 3), pergunta, resposta, tokens, criada_em | Registro de cada dica pedida ao tutor durante uma entrega |
| REGISTRO_DIARIO | id (PK), entrega_id (FK), sugestao_ia, decisao (aceitou, adaptou ou descartou), justificativa | Entrada do diário de decisões sobre uma sugestão da IA |
| COTA | id (PK), turma_id (FK), limite_tokens_turma, limite_por_estudante, periodo | Teto mensal de uso da turma e limite individual, conforme a regra do RF17. Há uma cota por turma e por período |
| USO_MODELO | id (PK), usuario_id (FK), turma_id (FK), tokens, data | Consumo de modelos de linguagem por usuário e turma, usado para conferir os limites da COTA |

## 7. Design e prototipação

### 7.1 Decisões de design

O protótipo foi pensado como uma sequência de telas navegáveis que reproduz os dois fluxos principais. Em vez de inventar padrões de interface, a equipe partiu de uma biblioteca de componentes aberta, o Untitled UI React (licença MIT), copiada sem alterar a anatomia dos componentes. Dela vêm os botões, campos de formulário, grupos de botões, indicadores de progresso, modais, abas, tabelas, a barra de navegação lateral e o menu do usuário. O que mudou foram só os tokens visuais: cor, raio dos botões, fonte e sombra. Os ícones são do pacote Untitled UI Icons, e o modo escuro usa os tokens semânticos da própria biblioteca. Como a plataforma é voltada a quem estuda cansado, depois do trabalho, a equipe tomou o aplicativo de meditação Headspace como referência de tom, e não apenas de visual.

Do Headspace aplicamos cinco princípios. O primeiro é dar calor antes da informação: fundo areia, superfícies brancas suaves e laranja-pêssego como cor principal, com apoio em verde-sálvia, azul suave e amarelo-manteiga, sempre com contraste suficiente para leitura. O segundo são as formas macias, com cartões de cantos arredondados, botões em pílula e sombras quase invisíveis. O terceiro é fazer uma coisa de cada vez: cada tela diz onde a pessoa está, como em "Passo 2 de 4: rode e melhore seu código", e tem uma única ação principal em laranja. O quarto é a linguagem gentil e simples: "plano" no lugar de "especificação", "uso da IA" no lugar de "tokens" e "uso responsável da IA" no lugar de "critérios de uso crítico", com mensagens de sucesso calorosas. O quinto são personagens calmos, ilustrações suaves que aparecem só no login, nas boas-vindas e no sucesso. Detalhes secundários, como regras do desafio, testes e lista de trilhas, ficam recolhidos em blocos de "ver detalhes", para não competir com a ação principal. A tipografia é amigável, com Nunito nos títulos e DM Sans no texto, em corpo de 16 pixels.

O fluxo do desafio tem quatro etapas visíveis em todas as telas do estudante: Plano, Código, Resultado e Diário. As etapas seguintes ficam bloqueadas até que a anterior termine. Há também um modo escuro, ativado por um botão na barra lateral, pensado para quem estuda à noite. A troca de perfil, o reinício da demonstração e a saída ficam no menu do usuário, no rodapé da barra lateral. A equipe não conseguiu usar o catálogo do Mobbin, que exige plano pago, e por isso as referências são a biblioteca aberta e o aplicativo citado.

Quanto à acessibilidade, o protótipo busca contraste suficiente entre texto e fundo, tamanhos de fonte legíveis, rótulos visíveis nos campos e elementos que possam ser alcançados pelo teclado. Esses cuidados seguem a WCAG 2.1 (W3C, 2018): o texto escuro sobre fundo areia e o botão laranja com texto branco foram escolhidos para atender o contraste do nível AA. Os componentes da biblioteca trazem suporte a teclado, mas a conformidade completa no nível AA depende de testes com tecnologia assistiva, e por isso o RNF04 ficou como desejável. O modo escuro também ajuda quem tem sensibilidade à luz.

Toda a interface e o conteúdo estão em português do Brasil. Os termos técnicos que costumam aparecer em inglês, como token, prompt e embedding, têm explicação em um glossário acessível no módulo (RNF01). Adotamos linguagem simples nas mensagens, indicando sempre o que o usuário pode fazer a seguir, especialmente em estados de bloqueio, como a tela de desafio antes de a especificação ser enviada.

O protótipo é de alta fidelidade e navegável. O conteúdo é fictício. As trilhas, módulos e o desafio "Triagem automática de chamados de suporte" (trilha 2) foram escritos para a demonstração. A inteligência artificial e a correção automática são simuladas: as respostas do tutor, a execução do código e os resultados dos testes são dados pré-definidos, e nenhum modelo de linguagem real é chamado. O propósito é mostrar o fluxo de interação e a organização da informação, e não a qualidade da IA. Alguns fluxos alternativos descritos na seção 6, como cota esgotada ou entrega atrasada, não são demonstrados nas telas. O progresso fica salvo apenas no navegador.

### 7.2 Fluxo do estudante

1. O estudante faz login, escolhe o perfil e aceita o termo de consentimento da LGPD (tela 01).
2. Na tela inicial, vê a trilha atual, o progresso, a cota de IA restante e os desafios com prazo (tela 02).
3. Abre um módulo curto e consulta o glossário (tela 03).
4. Seleciona o desafio de triagem de chamados, lê o enunciado e escreve a especificação; o ambiente fica bloqueado até o envio (tela 04).
5. No ambiente de execução, roda o código, pede dicas ao tutor e acompanha o consumo da cota. Se pedir o código pronto, o tutor recusa e devolve uma pergunta (tela 05).
6. Envia a entrega e vê a nota preliminar, os testes, os critérios de uso crítico e o feedback (tela 06).
7. Registra no diário de decisões o que aceitou, adaptou ou descartou e só então finaliza a entrega (tela 07).

### 7.3 Fluxo do professor

1. O professor faz login com o perfil de professor (tela 01).
2. Em Turmas, consulta as turmas existentes e cria uma nova (tela 08).
3. Atribui um desafio à turma, definindo o prazo e o nível máximo de dica (tela 09).
4. Acompanha o painel da turma, com o progresso por aluno e os conceitos com mais erros (tela 10).
5. Define o teto de cota da turma e o limite de cada estudante (tela 11).

O monitor entra com o seu perfil e vê o mesmo painel, mas só para leitura.

### 7.4 Telas

#### Tela 01: Login

![Tela de login](../img/telas/01-login.png)

A tela é dividida em duas partes. À esquerda, o formulário acolhe a pessoa com "Que bom ter você aqui" e pede a escolha do perfil entre estudante, professor e monitor, com e-mail e senha de demonstração já preenchidos. À direita, uma ilustração suave com personagens calmos acompanha a frase "Use IA no seu código sabendo por quê". O consentimento para o uso pedagógico dos dados, conforme a LGPD, é uma caixa de seleção obrigatória com o texto do termo explicado em linguagem simples, e o usuário pode revogá-lo depois (RNF05). A ação principal é Entrar. Atende ao UC01 e é o ponto de entrada dos dois fluxos.

#### Tela 02: Início do estudante

![Tela inicial do estudante](../img/telas/02-inicio.png)

Abre com a saudação do dia e um cartão "Continue de onde parou", com o módulo atual, o progresso na trilha (3 de 6 módulos) e a ação principal, Continuar módulo. Abaixo, o desafio com prazo mostra as quatro etapas (Plano, Código, Resultado e Diário) e um cartão de sequência de estudo da semana. As trilhas e os outros desafios ficam recolhidos em blocos de "ver detalhes", e a barra lateral mostra quanto do uso da IA no mês já foi gasto. Isso permite ao estudante decidir o que fazer em uma sessão curta. Atende ao UC02, no fluxo do estudante.

#### Tela 03: Módulo

![Tela de módulo](../img/telas/03-modulo.png)

Apresenta um módulo curto de leitura, de 18 minutos, em uma única coluna, com um índice discreto ao lado que marca a seção atual e o progresso, salvo a cada seção. Os termos técnicos sublinhados mostram o significado em uma janelinha ao passar o mouse. O código de exemplo aparece em bloco escuro, e a ação principal ao final é marcar o módulo como concluído e seguir para o desafio. Corresponde ao UC02 e aos requisitos RF04 e RNF01.

#### Tela 04: Especificação do desafio

![Tela de especificação](../img/telas/04-especificacao.png)

Mostra o título "Passo 1 de 4: escreva seu plano" e a faixa com as quatro etapas, das quais só o Plano está liberado. À esquerda, o cartão do desafio resume o cenário e o que o estudante vai construir; as regras e os exemplos de chamados ficam recolhidos. À direita, o plano é feito em quatro perguntas simples: que problema resolver e para quem, o que entra e o que sai, como saber se funcionou e como a IA entra na solução. A ação principal é Enviar plano. Atende aos casos de uso UC03 e UC04 e é a tela que materializa o desenvolvimento guiado por especificação.

#### Tela 05: Ambiente de execução e tutor

![Tela de ambiente e tutor](../img/telas/05-ambiente-tutor.png)

Mostra "Passo 2 de 4: rode e melhore seu código". Reúne o editor de código, o resultado da execução em um bloco escuro e o painel do tutor. O tutor explica em linguagem simples os três níveis de dica: pergunta, que faz pensar, pista, que mostra onde, e indicação, que aponta o trecho. Quando o estudante pede o código pronto, o tutor recusa e devolve uma pergunta. O rodapé informa o uso da IA no mês, sem mostrar contagens técnicas. A ação principal é Executar, e Enviar entrega fica ao lado. A Figura 8 mostra a mesma tela no modo escuro. Atende aos UC05 e UC06; as respostas do modelo e do tutor são simuladas.

![Tela 05 em modo escuro](../img/telas/05-ambiente-tutor-dark.png)

#### Tela 06: Resultado

![Tela de resultado](../img/telas/06-resultado.png)

Mostra "Passo 3 de 4: veja como foi". No alto, um anel com a nota preliminar (7,4) e uma mensagem calorosa que diz o que já está bom e qual é o ponto fraco. Abaixo, o cartão "O que melhorar agora" lista três ações práticas, e os testes automáticos (4 de 6 passaram) e o uso responsável da IA (3 de 4 atendidos) ficam recolhidos em "ver detalhes". A ação principal é Escrever diário. Atende ao UC07. A correção é simulada com resultados pré-definidos, e a tela avisa que, na plataforma, a professora revisa e pode ajustar a nota.

#### Tela 07: Diário de decisões

![Tela do diário de decisões](../img/telas/07-diario.png)

Mostra "Passo 4 de 4: registre suas decisões". Cada sugestão da IA, vinda do modelo ou do tutor, aparece em um cartão próprio, em que o estudante escolhe entre aceitei, adaptei e descartei e explica o motivo. Um cartão lateral com um anel mostra quantas sugestões já foram registradas e só libera a ação principal, Finalizar entrega, quando todas estão prontas. A tela cumpre a função metacognitiva da proposta e atende ao UC08.

#### Tela 08: Turmas

![Tela de turmas do professor](../img/telas/08-turmas.png)

Mostra, ao fundo desfocado, os cartões das turmas do professor com nome, número de estudantes, progresso e código de convite, e abre a janela de criação de turma, com nome, disciplina, semestre e turno. A ação principal da tela é Criar turma. É o ponto de partida do fluxo do professor e atende ao UC09.

#### Tela 09: Atribuir desafio

![Tela de atribuição de desafio](../img/telas/09-atribuir.png)

Organiza a atribuição em duas perguntas numa coluna, "Para qual turma?" e "Qual desafio?", e mostra à direita um resumo fixo com o número de estudantes que serão avisados, o prazo, o nível máximo de dica e a exigência do diário. A ação principal é Atribuir desafio. Atende ao UC10.

#### Tela 10: Painel da turma

![Tela do painel da turma](../img/telas/10-painel.png)

Apresenta, para a turma Engenharia de Software, Turma A, três números grandes (entregas finalizadas, progresso médio e quantos estudantes precisam de ajuda), a lista "Quem precisa de ajuda", com o motivo e um botão de mensagem para cada pessoa, e o bloco "Onde a turma mais erra", com os conceitos mais errados e uma sugestão do que retomar na próxima aula. A ação principal é Atribuir desafio. O monitor vê o mesmo painel em modo somente leitura. Atende ao UC11.

#### Tela 11: Cota de uso

![Tela de cota de uso](../img/telas/11-cota.png)

Mostra o uso da IA no mês em porcentagem do limite da turma, um aviso com a projeção até o fim do mês e o gráfico do uso por dia. À direita, o professor ajusta o limite da turma, o limite por estudante e o percentual de aviso, e um cálculo na tela confere se a soma dos limites (28 × 50.000 = 1.400.000) cabe no limite da turma. O botão Salvar limites, que é a ação principal, só fica ativo com os valores corretos. A tela implementa a regra do RF17 e do RNF07 e atende ao UC12.

## 8. Referências

ANDERSON, L. W.; KRATHWOHL, D. R. (ed.). **A taxonomy for learning, teaching, and assessing**: a revision of Bloom's taxonomy of educational objectives. New York: Longman, 2001.

AUSUBEL, D. P.; NOVAK, J. D.; HANESIAN, H. **Psicologia educacional**. Rio de Janeiro: Interamericana, 1980.

BRASIL. Ministério da Educação. **Base Nacional Comum Curricular**. Brasília: MEC, 2018.

BRASIL. Conselho Nacional de Educação. Câmara de Educação Básica. **Resolução CNE/CEB nº 1, de 4 de outubro de 2022**. Institui normas sobre Computação na Educação Básica, complemento à BNCC. Brasília: CNE, 2022.

BRASIL. **Lei nº 13.709, de 14 de agosto de 2018**. Lei Geral de Proteção de Dados Pessoais (LGPD). Diário Oficial da União, Brasília, 15 ago. 2018. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm. Acesso em: 22 out. 2026.

CETIC.BR. **Pesquisa sobre o uso das tecnologias de informação e comunicação nas escolas brasileiras: TIC Educação 2024**. São Paulo: Comitê Gestor da Internet no Brasil, 2025. Disponível em: https://www.cetic.br/media/docs/publicacoes/2/pt/20251027173400/tic_educacao_2024_livro_eletronico.pdf. Acesso em: 22 out. 2026.

DEEPLEARNING.AI. **Building agentic RAG with LlamaIndex**. Short course. Disponível em: https://www.deeplearning.ai/courses/building-agentic-rag-with-llamaindex. Acesso em: 22 out. 2026.

HATTIE, J.; TIMPERLEY, H. The power of feedback. **Review of Educational Research**, v. 77, n. 1, p. 81-112, 2007. DOI: 10.3102/003465430298487.

HUGGING FACE. **AI Agents Course**. Disponível em: https://huggingface.co/learn/agents-course/unit0/introduction. Acesso em: 22 out. 2026.

LIU, R. et al. Teaching CS50 with AI: leveraging generative artificial intelligence in computer science education. In: ACM TECHNICAL SYMPOSIUM ON COMPUTER SCIENCE EDUCATION, 55., 2024, Portland. **Proceedings** [...]. New York: ACM, 2024. p. 750-756. DOI: 10.1145/3626252.3630938.

MIAO, F.; SHIOHIRA, K. **AI competency framework for students**. Paris: UNESCO, 2024. ISBN 978-92-3-100709-5.

MICROSOFT. **Generative AI for beginners**: 21 lessons. Disponível em: https://github.com/microsoft/generative-ai-for-beginners. Acesso em: 22 out. 2026.

PAPERT, S. **Mindstorms**: children, computers, and powerful ideas. New York: Basic Books, 1980.

VYGOTSKY, L. S. **A formação social da mente**. 7. ed. São Paulo: Martins Fontes, 2007.

W3C. WORLD WIDE WEB CONSORTIUM. **Web Content Accessibility Guidelines (WCAG) 2.1**. W3C Recommendation, 5 jun. 2018. Disponível em: https://www.w3.org/TR/WCAG21/. Acesso em: 22 out. 2026.

WOOD, D.; BRUNER, J. S.; ROSS, G. The role of tutoring in problem solving. **Journal of Child Psychology and Psychiatry**, v. 17, n. 2, p. 89-100, 1976. DOI: 10.1111/j.1469-7610.1976.tb00381.x.

WORLD ECONOMIC FORUM. **Future of Jobs Report 2025**. Geneva: WEF, 2025. Comunicado de lançamento disponível em: https://weforum.org/press/2025/01/future-of-jobs-report-2025-78-million-new-job-opportunities-by-2030-but-urgent-upskilling-needed-to-prepare-workforces/. Acesso em: 22 out. 2026.
