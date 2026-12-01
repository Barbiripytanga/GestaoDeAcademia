# Gestão de Academia
Trabalho da disciplina **Estrutura de Dados** · Turma STADSCAS3NA-2603 · **Grupo 6**


Sistema para gerenciar uma academia: matrícula de alunos, fichas de treino, controle de mensalidades e registro de presença.

## Integrantes
- Barbara de Oliveira Silva
- Camily Quintino Ramos
- Davi Teixeira da Silva
- Julia Beatriz Xavier Ferreira
- Kauane Mineiro Coimbra

## Atores
- **Aluno:** consulta o perfil, a ficha de treino e o financeiro
- **Instrutor:** monta a ficha de treino
- **Recepção:** matricula, controla mensalidades e registra presença

## Funcionalidades (casos de uso)
- Matricular aluno
- Montar treino
- Controlar mensalidade
- Registrar presença

## Estruturas de dados utilizadas
- **Lista encadeada:** alunos e exercícios da ficha de treino
- **Fila:** registro de presenças (entra pelo fim, sai pelo início)
- **Ordenação:** mensalidades em atraso, da mais antiga para a mais recente (insertion sort próprio sobre lista encadeada)

## Tecnologias
- Back-end: Java puro, sem frameworks
- Front-end: HTML, CSS e JavaScript
- Protótipo: Figma (link e prints na seção Protótipo)

## Estrutura de pastas
```
backend/    código Java (model, estrutura, service e Main)
frontend/   telas em HTML, CSS e JS
docs/       histórias de usuário e casos de uso, plano de testes e protótipo
```

## Como executar
1. Abrir o projeto no IntelliJ IDEA (JDK 17).
2. Executar a classe `Main` em `backend/src`.
3. Usar o menu no console (matricular, ficha de treino, presença, mensalidades e inativar aluno).
4. Testes com data fixa: executar `TesteMensalidade` e `TesteRegras` em `backend/src`.

## Ligação entre front e back
O front é estático: abra `frontend/index.html` no navegador. O back-end roda pelo console, com demonstração na apresentação.

## Documentação
- [Histórias de usuário e casos de uso](docs/historias-e-casos-de-uso.pdf)
- [Plano de testes](docs/PLANO_DE_TESTES.md)

## Entrega
02/12/2026

## Protótipo (Figma)
https://www.figma.com/design/WSVWusqhqaf1qd5dXNAQZg/gest%C3%A3o-de-academia?node-id=0-1

![Login](docs/figma/00-login.png)
![Perfil do aluno](docs/figma/01-perfil-do-aluno.png)
![Ficha de treino](docs/figma/02-ficha-de-treino.png)
![Financeiro](docs/figma/03-financeiro.png)
