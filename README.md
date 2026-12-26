# Huntweb SWAPI

Personagens de Star Wars com busca, paginação e detalhe, consumindo a [SWAPI](https://swapi.dev/) em React.

**No ar:** [douglasabnovato.github.io/huntweb-swapi](https://douglasabnovato.github.io/huntweb-swapi/)

[![CI](https://github.com/douglasabnovato/huntweb-swapi/actions/workflows/ci.yml/badge.svg)](https://github.com/douglasabnovato/huntweb-swapi/actions/workflows/ci.yml)

<img alt="Busca por luke na lista de personagens: o cartão de Luke Skywalker, com um planeta ilustrado e as iniciais LS, planeta natal Tatooine, ano 19BBY e o botão Ver ficha completa" src="./.github/tela-lista-busca-1280.jpg" width="640">

<img alt="Ficha de Luke Skywalker no celular: ano de nascimento, altura, massa, gênero, cores, planeta natal e filmes" src="./.github/tela-detalhe-375.jpg" width="240">

*Capturas do site publicado, em 26/12/2026.*

Projeto de estudo. Nasceu no meu primeiro bootcamp e foi o meu primeiro front-end consumindo uma API.

## O que faz

- Lista os personagens de 10 em 10, com planeta natal e ano de nascimento.
- Busca pelo nome. A página e a busca ficam na URL, então voltar do detalhe mantém a posição.
- Mostra altura, massa, cores, planeta natal e filmes, em ordem de lançamento.
- Avisa e oferece "Tentar de novo" quando a rede cai, a SWAPI sai do ar ou demora mais de 15 s.
- Funciona só pelo teclado, com foco visível.

## Como rodar

Precisa do [Node.js](https://nodejs.org/) 22 ou mais novo.

```bash
git clone https://github.com/douglasabnovato/huntweb-swapi
cd huntweb-swapi
npm ci
npm run dev       # http://localhost:5173
```

Para usar outra API no mesmo formato, copie o modelo e troque `VITE_SWAPI_URL`:

```bash
cp -n .env.example .env
```

## Como testar

```bash
npm run lint
npm test                          # 11 testes (Vitest)
npm run build
npx playwright install chromium   # só na primeira vez
npm run test:e2e                  # 12 testes (Playwright), com axe, no computador e a 320 px
```

Os testes no navegador simulam a SWAPI.

## Publicação

O GitHub Pages recebe cada push na `master`, depois dos testes verdes. Passo a passo em [docs/DEPLOY.md](docs/DEPLOY.md).

## Tecnologias

React 18, React Router 7, Vite 8, Vitest, Testing Library, Playwright e axe-core.

## O que aprendi

> Proposta de 01/11/2026, escrita a partir do código e das dependências. Ajuste com a sua experiência.

- Consumir uma API pública e paginar resultados em React.
- Configurar a URL da API por variável de ambiente.
- Navegar entre lista e detalhe com React Router.
- Testar a interface com Vitest e, no navegador, com Playwright e axe.

## Documentos

| Documento | Conteúdo |
|---|---|
| [MVP.md](docs/MVP.md) | Critérios, provas e hipótese |
| [ARQUITETURA.md](docs/ARQUITETURA.md) | Como o código está organizado e as decisões |
| [DEPLOY.md](docs/DEPLOY.md) | Publicação no GitHub Pages |
| [HISTORICO.md](docs/HISTORICO.md) | Entregas por ciclo e versões anteriores |
| [PLANO-DE-ACAO.md](docs/PLANO-DE-ACAO.md), [PLANO-ESTRATEGICO.md](docs/PLANO-ESTRATEGICO.md), [ANALISE.md](docs/ANALISE.md) e [AVALIACAO.md](docs/AVALIACAO.md) | Registros históricos |

## Licença

[MIT](LICENSE). Star Wars é marca da Lucasfilm; este projeto não tem ligação com ela.

Feito por Douglas A B Novato · [LinkedIn](https://www.linkedin.com/in/douglasabnovato/) · Base do curso [Rocketseat Discover](https://www.rocketseat.com.br/)
