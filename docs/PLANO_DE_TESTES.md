# Plano de Testes

Os testes são feitos pelo menu de console do `Main`. Além deles, `TesteMensalidade` e `TesteRegras` (em `backend/src`) rodam com data fixa (01/12/2026) em vez do relógio do computador e passaram por completo.

## Matricular aluno (UC01)

| ID | Teste | Entrada | Resultado esperado | Resultado |
|---|---|---|---|---|
| T01 | Matrícula válida | Opção 1: Maria, CPF 123, 9999, Mensal | "Aluno matriculado com sucesso!" | Passou |
| T02 | CPF repetido | Opção 1 com o CPF 123 de novo | "CPF já cadastrado." | Passou |
| T03 | Campo vazio | Opção 1 com o nome em branco | "Preencha todos os campos." | Passou |
| T09 | Inativar aluno | Opção 10: CPF 456 | "Aluno Joao inativado." | Passou |
| T10 | Inativar de novo | Opção 10: CPF 456 | "Aluno já está inativo." | Passou |

## Montar treino (UC02)

| ID | Teste | Entrada | Resultado esperado | Resultado |
|---|---|---|---|---|
| T04 | Montar ficha | Opção 2: CPF 123, 1 exercício (Supino, 3, 12, Segunda) | "Ficha de treino montada com sucesso!" | Passou |
| T05 | Ver ficha | Opção 3: CPF 123 | Ficha com Supino, 3 séries, 12 repetições, Segunda | Passou |
| T11 | Dia da semana inválido | Opção 2: CPF 123, 1 exercício (Supino, 3, 10, Segundona) | "Dia da semana inválido (use de segunda a domingo)." | Passou |
| T12 | Dia com acento e "-feira" | Opção 2: CPF 123, 1 exercício (Supino, 3, 10, Terça-feira) | "Ficha de treino montada com sucesso!" | Passou |

## Registrar presença (UC04)

| ID | Teste | Entrada | Resultado esperado | Resultado |
|---|---|---|---|---|
| T06 | Registrar presença | Opção 4: CPF 123 (duas vezes) | "Presença registrada" nas duas vezes | Passou |
| T07 | Histórico | Opção 5: CPF 123 | Duas linhas com nome e data/hora | Passou |
| T08 | Aluno inexistente | Opção 4: CPF 999 | "Aluno nao encontrado." | Passou |
| T13 | Aviso de atraso | Aluno com mensalidade vencida e não paga, opção 4 | "ATENCAO: ... esta com mensalidade em atraso." e a presença é registrada | Passou |
| T14 | Aluno inativo | Opção 4 com aluno inativado | "Aluno inativo." | Passou |

## Controlar mensalidade (UC03)

Nos testes pelo menu o vencimento é digitado já vencido, porque o menu usa a data do computador.

| ID | Teste | Entrada | Resultado esperado | Resultado |
|---|---|---|---|---|
| T15 | Mensalidade na matrícula | Opção 1: Maria, CPF 123 | "Mensalidade 1 gerada para Maria." junto com a matrícula | Passou |
| T16 | Gerar mensalidade | Opção 7: CPF 123, vencimento 01/11/2026 | "Mensalidade 2 gerada para Maria." | Passou |
| T17 | Mensalidade duplicada no mês | Opção 7: CPF 123, vencimento 15/11/2026 | "Já existe mensalidade deste mês para Maria." | Passou |
| T18 | Atrasos em ordem | Opção 7 para o CPF 456 com vencimento 10/10/2026, depois opção 8 | Lista com id, nome, valor e dias de atraso, com Joao (mais antigo) antes de Maria | Passou |
| T19 | Registrar pagamento | Opção 9: ID 2, depois opção 8 | "Pagamento registrado para Maria!" e ela sai da lista de atrasos | Passou |
| T20 | Pagar de novo | Opção 9: ID 2 | "Mensalidade já está paga." | Passou |
| T21 | ID inexistente | Opção 9: ID 999 | "Mensalidade não encontrada." | Passou |
| T22 | Aluno inativo | Opção 7 com aluno inativado | "Aluno inativo." | Passou |
| T23 | Data inválida | Opção 7: CPF 123, vencimento 99/99/2026 | "Data invalida." | Passou |
| T24 | Aluno inexistente | Opção 7: CPF 000 | "Aluno nao encontrado." | Passou |
