# Projeto Final de Soluções Mobile

# Cadê Meu Dinheiro?

Aplicativo mobile de controle financeiro pessoal desenvolvido como projeto final da disciplina de **Soluções Mobile**.

## Índice

- [Introdução](#introdução)
- [Integrantes](#integrantes)
- [Sobre o Projeto](#sobre-o-projeto)
- [Problema Identificado](#problema-identificado)
- [Solução Proposta](#solução-proposta)
- [Funcionalidades](#funcionalidades)
- [Tecnologias Previstas](#tecnologias-previstas)
- [Objetivo](#objetivo)
- [Modelo do Banco](#modelo-do-banco).
- [Status do Projeto](#status-do-projeto)

---

## Introdução

Este repositório contém o desenvolvimento do projeto final da disciplina de **Soluções Mobile**, cujo objetivo é criar uma aplicação mobile capaz de solucionar um problema real por meio da integração entre front-end, back-end e banco de dados.

O projeto será desenvolvido em equipe, aplicando conceitos de engenharia de software, engenharia de requisitos e metodologias ágeis, como Scrum, com foco na entrega de um **MVP (Produto Mínimo Viável)**.

## Integrantes

| Integrante | GitHub |
|---|---|
| Pedro Bellarmino Cardoso | [@pedrobellarminocardoso](https://github.com/pedrobellarminocardoso) |
| Leonardo da Cruz Ramos | [@Leogames](https://github.com/leoleojogos) |
| Lara da Rosa Reck | [@laraareck](https://github.com/laraareck) |
| Deivyd Charles Souza de Negreiros | [@DeivydCharles](https://github.com/DeivydCharles) |


## Sobre o Projeto

O **Cadê Meu Dinheiro?** é um aplicativo mobile de controle financeiro pessoal desenvolvido com foco em estudantes que desejam organizar suas finanças, acompanhar seus gastos e entender melhor como utilizam o dinheiro ao longo do mês.

### Problema Identificado

Muitos estudantes enfrentam dificuldades para administrar o próprio dinheiro, especialmente devido a pequenas despesas recorrentes que, quando acumuladas, podem comprometer o orçamento mensal. A falta de organização e de acompanhamento dos gastos dificulta o planejamento financeiro.

### Solução Proposta

O aplicativo oferecerá uma interface simples e intuitiva para registrar receitas e despesas, categorizar movimentações financeiras e definir limites de gastos. Dessa forma, os usuários poderão acompanhar sua situação financeira e tomar decisões mais conscientes.

## Funcionalidades

- **Registro financeiro:** cadastro de receitas e despesas com valor, categoria, descrição e data, extrato mensal e exclusão de lançamentos com janela de confirmação.
- **Categorias:** organização dos gastos por tipo, com categorias de despesa e de receita, ícones e cores, e tela com o ranking dos gastos do mês por categoria.
- **Orçamento mensal:** definição e acompanhamento de limites financeiros, com limite geral do mês e limite por categoria, ambos editáveis.
- **Alertas:** notificações sobre limites de gastos (perto do limite, limite estourado e entrada de receita), com filtro entre todas e não lidas, marcar como lidas e indicador de não lidas no sino.
- **Gráficos:** visualização das receitas e despesas em gráfico de rosca por categoria e na comparação mensal dos relatórios.
- **Filtros e relatórios:** análise das movimentações por período e categoria, com tela de filtro (tipo, várias categorias e período personalizado), prévia do resultado em tempo real, busca por texto e relatórios mensais.
- **Autenticação:** telas de login e cadastro com validação de nome, e-mail e senha (a verificação real de contas ainda não está conectada).
- **Modo escuro:** tema escuro com destaques em roxo, ativado na tela de Configurações e salvo no aparelho.
- **Configurações:** tela acessada pela engrenagem na tela inicial, ao lado do sino, com opções de receber notificações e de ativar o modo escuro.
- **Privacidade:** botão para ocultar saldo e valores na tela.
- **Dados no aparelho:** lançamentos, limites e preferências ficam salvos localmente e continuam disponíveis ao reabrir o app.

## Tecnologias Usadas

- **Mobile:** React Native com Expo (SDK 54), React 19 e TypeScript.
- **Navegação:** React Navigation (stack e abas inferiores).
- **Front-end:** interfaces e experiência do usuário feitas com componentes React Native, ícones Feather (`@expo/vector-icons`), fonte Inter (`@expo-google-fonts/inter`) e gráficos com `react-native-svg`.
- **Armazenamento local:** AsyncStorage (`@react-native-async-storage/async-storage`) para guardar preferências e dados no aparelho.
- **Back-end:** API para processamento e gerenciamento das informações.
- **Banco de dados:** PostgreSQL, com o modelo na pasta `bancoprototipo/`.
- **Versionamento:** Git e GitHub.
- **Metodologia ágil:** Scrum.

## Objetivo

Desenvolver um MVP funcional que ofereça os recursos essenciais para o controle financeiro pessoal, priorizando a usabilidade, a segurança dos dados e a integração entre as diferentes tecnologias utilizadas.

 ## Modelo do Banco

<img width="1160" height="881" alt="Modelo Físico (1)" src="https://github.com/user-attachments/assets/a395a743-e022-44dd-ab50-f67f6c61a76e" />

## Status do Projeto

**Concluído e pronto para a implementação.**

O MVP do **Cadê Meu Dinheiro?** está finalizado e funcional, com front-end, back-end e banco de dados integrados. O aplicativo permite registrar receitas e despesas, organizar por categorias, definir e acompanhar limites do orçamento mensal, receber alertas, visualizar gráficos e relatórios, filtrar o extrato, usar o modo escuro e acessar com login e cadastro de usuários.
