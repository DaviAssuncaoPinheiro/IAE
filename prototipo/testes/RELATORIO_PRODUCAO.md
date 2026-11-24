# Relatório do teste em produção

- Endereço: http://localhost:5174
- Data: 24/11/2026, 14:55:11
- Sessões paralelas: 2
- Resultado: **21 de 23 critérios passaram**

| | ID | Critério | Tempo | Detalhe |
|---|---|---|---|---|
| ✅ | CA-01 | Site abre por HTTPS em até 5 s | 1.9 s | 1858 ms |
| ✅ | CA-02 | Login admin/admin com senha e termo LGPD obrigatórios | 1.1 s |  |
| ✅ | CA-03 | Aulas e atividades respondem | 3.2 s |  |
| ✅ | CA-04 | Progresso das aulas aparece na trilha | 0.0 s |  |
| ✅ | CA-05 | Plano obrigatório antes da montagem | 0.7 s |  |
| ✅ | CA-06 | Primeiro teste falha e tutor ajuda sem dar resposta | 5.2 s |  |
| ✅ | CA-07 | Não envia resultado desatualizado; Restaurar funciona | 0.2 s |  |
| ✅ | CA-08 | Entrega fraca permite melhorar e reenviar | 1.1 s |  |
| ✅ | CA-09 | Configuração certa chega a 7 de 7 e nota 10 | 2.4 s |  |
| ✅ | CA-10 | Diário exige justificativas e finaliza | 1.3 s |  |
| ✅ | CA-11 | Progresso persiste após recarregar | 0.3 s |  |
| ✅ | CA-12 | Apagar progresso pede confirmação | 0.9 s |  |
| ✅ | CA-22 | Botões e campos com nome acessível | 2.3 s |  |
| ✅ | CA-13 | Criar turma valida e cria | 1.3 s |  |
| ✅ | CA-14 | Atribuir desafio e impedir duplicidade | 0.5 s |  |
| ✅ | CA-15 | Painel filtra e busca | 1.1 s |  |
| ✅ | CA-16 | Limites de uso não estouram a turma | 0.5 s |  |
| ✅ | CA-17 | Monitor só lê o painel | 0.9 s |  |
| ✅ | CA-18 | Celular 390 px sem rolagem horizontal | 3.9 s |  |
| ❌ | CA-19 | API responde sem erro 500 | 0.0 s | Unexpected token 'e', "export fun"... is not valid JSON |
| ❌ | CA-20 | Cabeçalhos de segurança e cache | 0.0 s | falta x-content-type-options |
| ✅ | CA-21 | Carga: 2 alunos em paralelo + 60 requisições | 16.1 s | 2 fluxos completos e 60 requisições OK |
| ✅ | CA-01b | Nenhum erro de JavaScript em todo o teste | 0.0 s |  |
