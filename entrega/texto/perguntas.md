# Perguntas prováveis do professor (AP1)

Cada integrante deve conseguir responder a qualquer uma delas com as próprias palavras. As respostas abaixo são curtas de propósito; consulte a documentação para o detalhe.

**1. Qual é o problema que o AgentLab quer resolver?**
Os cursos de TI ensinam sintaxe e modelagem, mas o mercado já usa modelos de linguagem e agentes. O estudante chega ao estágio usando IA sem critério, e o professor não tem material pronto para ensinar isso.

**2. Quem são os usuários e quem são os demais stakeholders?**
Os usuários são o estudante, o professor e o monitor. Entre os stakeholders estão a instituição, que paga a cota de uso, a coordenação, os familiares e o mercado que recebe os egressos.

**3. Que evidências sustentam o problema?**
O relatório Future of Jobs 2025, do WEF, aponta mudança de quase 40% nas competências até 2030. A pesquisa TIC Educação 2024 mostra que 7 em 10 alunos do ensino médio já usam IA generativa e só cerca de um terço recebeu orientação. Reconhecemos que os dados sobre o ensino técnico e superior de TI são indiretos.

**4. Por que o percentual de escolas da Etapa I foi retirado?**
Não conseguimos confirmar o número em fonte primária. Preferimos retirá-lo a manter um dado que não saberíamos comprovar.

**5. Qual a diferença entre o AgentLab e o CS50.ai ou cursos como os da Hugging Face?**
O CS50.ai é um tutor para curso introdutório de programação, e os cursos online são voltados ao estudo individual. O AgentLab junta trilha em português, especificação antes do código, tutor com dicas graduais, avaliação do uso crítico e painel para o professor.

**6. Qual teoria da aprendizagem fundamenta a proposta e como ela aparece na plataforma?**
O construcionismo de Papert: cada trilha termina em um artefato que funciona. Também usamos Ausubel, partindo do que o aluno já sabe, e Vygotsky com Wood, Bruner e Ross, no tutor com dicas graduais.

**7. Por que o estudante escreve a especificação antes do código?**
Para trabalhar o desenvolvimento guiado por especificação e evitar que ele peça código à IA sem saber o que quer. O ambiente de execução só é liberado depois do envio da especificação (RF06).

**8. Como o tutor evita dar a resposta pronta?**
Ele responde com perguntas e dicas em três níveis, cada vez mais detalhadas, e é instruído a não revelar a solução completa (RF08). No protótipo, essas respostas são simuladas.

**9. Quais requisitos são essenciais e por quê?**
RF01, RF04 a RF12 e RF17, porque formam o ciclo completo do estudante e o acompanhamento do professor. Também são essenciais RNF01, RNF05, RNF06 e RNF07, ligados a idioma, LGPD, execução segura e limite de consumo.

**10. Como foi resolvida a diferença entre RF17 e RNF07?**
Adotamos uma regra única: a turma tem um teto de tokens e cada estudante tem um limite individual dentro desse teto. Isso aparece na entidade COTA, que guarda os dois limites.

**11. O acesso offline é obrigatório?**
Não. No RNF08, o salvamento automático do progresso faz parte da primeira versão, mas o acesso offline aos módulos é desejável e só entra se houver tempo.

**12. Explique o caso de uso UC03 e suas relações com outros casos de uso.**
No UC03, o estudante resolve um desafio. Ele inclui o UC04, escrever a especificação, e o UC05, executar código com IA. O UC06, pedir dica ao tutor, estende o UC03, porque é opcional.

**13. Para que serve a entidade ENTREGA e com o que ela se relaciona?**
Ela guarda a solução do estudante para uma atribuição, com especificação, código e status. Liga-se a ATRIBUICAO e ao estudante, a RESULTADO_CRITERIO, a INTERACAO_TUTOR e a REGISTRO_DIARIO.

**14. Por que o protótipo simula a IA e a correção?**
O objetivo da AP1 é mostrar telas e fluxos de interação, e não construir o sistema completo. As respostas e os resultados são pré-definidos, e a integração real fica para as próximas etapas.

**15. Como a equipe usou IA no projeto e como garantiu que entende o resultado?**
Usamos IA generativa como apoio para organizar e revisar textos e artefatos. Todo o conteúdo foi lido e ajustado pela equipe, e cada integrante deve saber explicar as decisões, requisitos, modelos e telas apresentados.
