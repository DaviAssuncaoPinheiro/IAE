# Critérios de aceite · AgentLab (produção)

Endereço de produção: **https://agentlab-omega.vercel.app**

O sistema só é considerado pronto para a turma usar quando **todos** os critérios abaixo passam no teste automatizado
`testes/producao.cjs`, rodado contra o endereço de produção, **3 vezes seguidas sem falha**.

Como rodar:

```bash
cd prototipo
node testes/producao.cjs https://agentlab-omega.vercel.app --paralelo 6
```

O relatório sai em `testes/RELATORIO_PRODUCAO.md`. Atrás de proxy corporativo, rode com
`NODE_USE_ENV_PROXY=1` (e `NODE_EXTRA_CA_CERTS=<certificado>` se o proxy usar certificado próprio).

## Estudante

| ID | Critério | Como é verificado |
|---|---|---|
| CA-01 | O site abre por HTTPS em até 5 s, sem erro de JavaScript no console. | Status 200, tempo de carga e escuta de `pageerror`/`console.error` em todo o fluxo. |
| CA-02 | Login com usuário `admin` e senha `admin` (ou `aluno`/`professor`/`monitor` com senha `admin`); sem senha certa ou sem aceitar o termo LGPD não entra. | Campos vazios e senha errada mostram erro; sem termo, aviso; com tudo certo, entra no perfil. |
| CA-03 | As 4 aulas abrem e cada atividade responde ao aluno. | Tokens (contagem muda), temperatura (10 respostas), montador (chega a "Perfeito"), caça aos erros (6 de 6), dados pessoais (4 de 4), quem decide (4 situações). |
| CA-04 | A aula só pode ser marcada como concluída depois da checagem rápida, e o progresso aparece na lista de aulas. | Botão desativado antes da resposta; depois, "Aula concluída"; lista mostra "4 de 4 aulas". |
| CA-05 | O plano só é enviado completo, e só depois a montagem abre. | "Enviar plano" desativado; "Preencher exemplo"; envio libera o passo Montar. |
| CA-06 | O primeiro teste mostra falhas reais e o tutor ajuda em 3 níveis, sem dar a resposta. | Teste inicial com no máximo 2 de 7 critérios; dicas nível 1, 2 e 3; pedido de "configuração pronta" recusado. |
| CA-07 | O aluno não consegue enviar um resultado desatualizado e pode voltar ao início. | Mudou um bloco: aviso "teste de novo" e "Enviar entrega" desativado; "Restaurar" volta os blocos. |
| CA-08 | Uma entrega fraca mostra o que melhorar e permite reenviar. | Envio com nota baixa, "Melhorar e reenviar" volta à montagem. |
| CA-09 | A configuração certa chega a 7 de 7 critérios e nota 10. | Liga os blocos certos, temperatura 0: "7 de 7 critérios", resultado "Excelente". |
| CA-10 | O diário só finaliza com todas as justificativas (mínimo 20 caracteres). | "Finalizar entrega" desativado até preencher tudo; depois, "Entrega finalizada". |
| CA-11 | O progresso não se perde ao recarregar a página. | Recarrega e confere a entrega finalizada. |
| CA-12 | Apagar o progresso pede confirmação e apaga de fato. | Menu do perfil → Reiniciar → confirmação → volta ao login sem progresso. |

## Professor e monitor

| ID | Critério | Como é verificado |
|---|---|---|
| CA-13 | Criar turma valida o nome e cria a turma. | Envio vazio mostra o erro; com nome, a turma aparece. |
| CA-14 | Atribuir desafio funciona e impede atribuir duas vezes. | Atribui; botão passa a "Já atribuído"; desafios futuros aparecem como "Em breve" e não podem ser escolhidos. |
| CA-15 | O painel filtra e busca estudantes. | Filtro "Concluído" e busca por nome reduzem a lista. |
| CA-16 | Os limites de uso da IA não deixam salvar valores que estouram a turma. | Valor alto: aviso e "Salvar" desativado; valor válido: salva. |
| CA-17 | O monitor só lê o painel. | Selo "Somente leitura", sem "Exportar", "Atribuir desafio" nem "Mensagem". |

## Produção, carga e qualidade

| ID | Critério | Como é verificado |
|---|---|---|
| CA-18 | Funciona no celular (390 px) sem rolagem horizontal nas telas principais. | Mede a largura do documento em início, aulas, aula, plano, montagem, resultado e diário. |
| CA-19 | A API responde corretamente, com ou sem chave do Gemini configurada. | `/api/status` devolve JSON; com chave, o Gemini devolve os 8 chamados em até 3 tentativas (picos de demanda do Google viram 503 com mensagem clara); sem chave, 503 "não configurado". Nunca erro 500. |
| CA-20 | Cabeçalhos de segurança presentes e arquivos com cache longo. | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`; `Cache-Control: immutable` nos assets. |
| CA-21 | Carga: várias pessoas fazendo o fluxo completo ao mesmo tempo. | N sessões paralelas (padrão 6) completam o fluxo do estudante sem erro; 60 requisições simultâneas ao site e à API sem falha. |
| CA-22 | Acessibilidade básica: todo botão e campo tem nome acessível. | Varredura das telas principais por botões, links e campos sem nome. |

## Fora do escopo desta versão (registrado com honestidade)

- **Turmas, painel e cota do professor usam dados de demonstração.** O progresso do estudante é real, mas fica no navegador
  dele. Para o professor ver os alunos de verdade é preciso um banco de dados (próximo passo sugerido: Supabase).
- **IA de verdade é opcional.** Sem `GEMINI_API_KEY` na Vercel, a montagem usa o simulador (mesmos critérios, custo zero).
