# Raia Front

[![ci](https://github.com/raia-app/raia_front/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/raia-app/raia_front/actions/workflows/ci.yml)

Front do Raia, app para registrar treinos de natação em piscina. SPA
em HTML, CSS e JavaScript, sem framework. A API está em
[raia_api](https://github.com/raia-app/raia_api).

## Como rodar

O front não precisa de instalação: é só abrir o `index.html` no
navegador.

1. Ligue a API, seguindo o README do
   [raia_api](https://github.com/raia-app/raia_api). As telas buscam e
   salvam os treinos nela.

2. Baixe o código e entre na pasta do projeto:

   ```
   git clone https://github.com/raia-app/raia_front.git
   cd raia_front
   ```

3. Abra o app no navegador:

   ```
   start index.html
   ```

   No macOS, o comando é `open index.html`; no Linux,
   `xdg-open index.html`. Também dá para abrir o arquivo com dois
   cliques.

Com a API desligada, as telas mostram "Não foi possível carregar seus
treinos." e o botão "Tentar de novo".

## Experimente

Um roteiro com valores prontos, para fazer com a API ligada e o banco
vazio. Cada passo diz o que preencher, o que deve aparecer e qual rota
da API ele chama.

| Passo | O que preencher ou clicar | O que deve aparecer | Rota |
| --- | --- | --- | --- |
| 1 | Abrir o `index.html` | O Início, com "Seu fio começa aqui." | `GET /health` e `GET /workouts` |
| 2 | Em Registrar treino, no modo Total (rápido): piscina de 25 m, distância 1500, tempo 28:00, Crawl e Moderado. A data de hoje já vem preenchida. Clicar em Salvar treino | No Início, em Treinos recentes: "Piscina 25 m · 1.500 m", com "28:00 · 1:52 /100 m" | `POST /workouts` |
| 3 | Em Registrar treino, no modo Por séries: Crawl com 400 e tempo 7:30; Adicionar série; Costas com 200, sem tempo; esforço Leve. Salvar | "Piscina 25 m · 600 m", com "7:30 · 1:53 /100 m": o ritmo usa só a série com tempo. As métricas mostram 2 treinos e 2,1 km | `POST /workouts` |
| 4 | Abrir o Calendário | O dia de hoje na cor de Moderado, o esforço mais alto do dia, e os dois treinos no painel | `GET /workouts` |
| 5 | No treino de 1.500 m, clicar em Editar | O formulário preenchido, com 1500 e 28:00 | `GET /workouts/{workout_id}` |
| 6 | Trocar a distância para 2000 e salvar | O Calendário de novo, no mesmo dia, com "Piscina 25 m · 2.000 m · 28:00" | `PUT /workouts/{workout_id}` |
| 7 | No treino de 600 m, clicar em Excluir e confirmar | Só o treino de 2.000 m no dia | `DELETE /workouts/{workout_id}` |
| 8 | Em Registrar treino, digitar a distância 1510 | O aviso "1.510 m não fecha com piscina de 25 m.", que deixa salvar mesmo assim | — |
| 9 | Desligar a API e recarregar a página | O aviso "Não foi possível carregar seus treinos." e o botão "Tentar de novo" | `GET /health`, sem resposta |

Para começar com o banco vazio, siga o README do
[raia_api](https://github.com/raia-app/raia_api).

## Testes e lint

O ESLint confere os scripts a cada pull request, no GitHub Actions.
As regras estão em `eslint.config.mjs`.

Esta versão não tem testes automatizados. O roteiro da seção
Experimente serve para conferir o app à mão.

## Arquitetura

Os scripts ficam em `js/`, em quatro camadas. A navegação chama as
telas; as telas usam o apoio e o acesso à API; e o apoio e o acesso à
API não dependem das telas nem da navegação.

| Camada | Arquivos | Papel |
| --- | --- | --- |
| Navegação | `app.js`, `router.js` | Troca a tela pelo endereço e confere se a API está no ar |
| Telas | `home.js`, `log_workout.js`, `calendar.js` | Montam cada tela e tratam as ações da pessoa |
| Apoio | `dom.js`, `format.js`, `dates.js` | Criam elementos, formatam valores e fazem contas com datas |
| Acesso à API | `api.js` | Faz os pedidos HTTP |

## Pastas

```
raia_front/
├── index.html                 telas, ícones e molde de uma série
├── css/
│   ├── tokens.css             cores, fontes e espaços usados em todo o CSS
│   ├── components.css         componentes, como botões e campos
│   └── screens.css            arranjo de cada tela
├── js/                        scripts, nas camadas da Arquitetura
├── images/raia_symbol.svg     símbolo da Raia
├── .github/workflows/ci.yml   pipeline: ESLint nos scripts
├── CHANGELOG.md               mudanças de cada versão
└── eslint.config.mjs          regras do ESLint
```

## Decisões

| # | Decisão | Alternativa | Motivo |
| --- | --- | --- | --- |
| 1 | Cores, fontes e espaços só por tokens, em `tokens.css` | Valores escritos em cada regra do CSS | Mudar uma cor num lugar só |
| 2 | Menu só com as telas desta versão | Itens desativados para telas futuras | Não prometer o que o app não faz |
| 3 | Editar e excluir no painel do dia do Calendário | Botões no Início | O treino é encontrado pela data |
| 4 | Início só conta e soma o que a lista de treinos traz | Rota de resumo na API | Nenhuma regra nova na API nesta versão |
| 5 | Aviso de erro com "Tentar de novo" e `GET /health` a cada tela | Um aviso diferente em cada tela | Uma mensagem só, e a API conferida antes de cada tela |
| 6 | Registrar sem mostrar valores calculados, com piscina de 25 ou 50 m | Calcular comprimentos e ritmo no front | Os cálculos ficam só na API |
| 7 | Calendário só na visão de mês, abrindo em hoje | Visões de semana, trimestre e ano | O mês basta para registrar e editar |
| 8 | Um formulário para os modos total e por séries | Dois formulários | Data, piscina e esforço escritos uma vez |
| 9 | ESLint só no GitHub Actions, sem `package.json` | Node.js no computador | O front segue só com HTML, CSS e JS |
| 10 | Estado das opções só no `aria-pressed` | Uma classe de selecionado | O estado fica num lugar só |
