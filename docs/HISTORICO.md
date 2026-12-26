# Histórico

> Registro histórico: texto que estava no README até 25/12/2026. Os números são da data de cada item; o estado atual está em [MVP.md](MVP.md).

## Estado e próximos passos (estado da `master` conferido em 12/12/2026: sprint de 19/11/2026 pelo PR #49; depois #60 e #67)

Critérios do MVP (N1): 9 de 10 aplicáveis atendidos em 21/12/2026, Finalizado: não. O critério 9 está Parcial, com 3 alertas abertos do Dependabot sem decisão (3 de desenvolvimento). Em 12/12/2026 eram 2 alertas abertos do Dependabot, ambos de desenvolvimento e sem decisão, o nº 127 (`cross-spawn` 7.0.6, alto, desde 05/12/2026, corrigido na 7.1.0) e o nº 128 (`minimatch`, baixo, desde 07/12/2026, corrigido na 11.0.10); a decisão é do responsável. Antes, 0 abertos de 16/11/2026, depois do merge do #36, até 04/12/2026. Evidência em [docs/MVP.md](MVP.md). A `master` está protegida: só recebe mudanças por PR, com o job `raiz` do CI verde.

Site publicado: [douglasabnovato.github.io/huntweb-swapi](https://douglasabnovato.github.io/huntweb-swapi/). Conferido em 12/12/2026: `curl -s -o /dev/null -w "%{http_code}"` no site → 200, e `curl -s` no link direto `/huntweb-swapi/people/1` → 200 com a página do app (`<title>Huntweb SWAPI</title>`). Na `master`: a sprint de 19/11/2026 entrou pelo PR #49 (`064cf71`, run [44526332720](https://github.com/douglasabnovato/huntweb-swapi/actions/runs/44526332720): `raiz` com 11 do Vitest, `e2e` com 4 do Playwright e `deploy`, verdes), e a de 03/12/2026 pelo PR #67 em 07/12/2026 (`37dfa6f`, run [47833377759](https://github.com/douglasabnovato/huntweb-swapi/actions/runs/47833377759): 11 do Vitest, 10 do Playwright e `deploy`, verdes).

**O que foi feito**
- ESLint no CI, com as regras dos hooks do React ([#40](https://github.com/douglasabnovato/huntweb-swapi/issues/40)).
- Foco no título da página a cada troca de rota, para teclado e leitor de tela ([#41](https://github.com/douglasabnovato/huntweb-swapi/issues/41)).
- Teste no navegador (Playwright) do fluxo buscar, abrir o detalhe e voltar, só pelo teclado, com axe em cada tela, link direto e SWAPI fora do ar; job `e2e` no CI ([#37](https://github.com/douglasabnovato/huntweb-swapi/pull/37)).
- O axe achou o link "Acessar" com nome acessível diferente do texto visível (WCAG 2.5.3); corrigido ([#37](https://github.com/douglasabnovato/huntweb-swapi/pull/37)).
- Título da aba por página e campo de busca que acompanha a URL ao voltar ([#37](https://github.com/douglasabnovato/huntweb-swapi/pull/37)).
- Dependências de desenvolvimento atualizadas: 9 alertas do Dependabot resolvidos ([#37](https://github.com/douglasabnovato/huntweb-swapi/pull/37)).
- `master` protegida e workflow único com publicação no Pages só em push na `master` ([#35](https://github.com/douglasabnovato/huntweb-swapi/pull/35)).
- Limite de tempo, mensagens de falha da SWAPI, "Tentar de novo" e filmes no detalhe ([#31](https://github.com/douglasabnovato/huntweb-swapi/pull/31)).
- Licença MIT ([#21](https://github.com/douglasabnovato/huntweb-swapi/pull/21)).

**O que foi feito depois** (PR #67, na `master` em 07/12/2026): link direto do personagem com 200 (#65), respiro no detalhe (#64), rótulo e exemplo da busca (#63, #61); antes, o fluxo também a 320 px (#57).

**O que queremos fazer** (issues abertas do produto em 12/12/2026)
- [#51](https://github.com/douglasabnovato/huntweb-swapi/issues/51) Este README com as telas atuais e a evidência da `master`.
- [#66](https://github.com/douglasabnovato/huntweb-swapi/issues/66) Testar no ar o link do personagem com a barra no fim (`/people/1/`).
- [#56](https://github.com/douglasabnovato/huntweb-swapi/issues/56) Lançar a v1.0.0 (responsável).
- [#25](https://github.com/douglasabnovato/huntweb-swapi/issues/25) Pages: ligado e publicado; fechar a issue é do responsável.
- Decidir os alertas nº 127 e nº 128 do Dependabot: atualizar o `package-lock.json` ou registrar numa ADR (responsável).
- [#38](https://github.com/douglasabnovato/huntweb-swapi/issues/38) Exigir o job `e2e` no ruleset da `master` (responsável).
- [#42](https://github.com/douglasabnovato/huntweb-swapi/issues/42) Validar a hipótese com 3 pessoas no site publicado.

**Onde está a documentação**
- Estado, critérios e hipótese: [docs/MVP.md](MVP.md).
- Plano de cada ciclo, com as fontes da pesquisa: [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).
- Publicação no GitHub Pages, passo a passo: [docs/DEPLOY.md](DEPLOY.md).
- Arquitetura e decisões: [docs/ARQUITETURA.md](ARQUITETURA.md) e [docs/ANALISE.md](ANALISE.md).

## 🎨 Versões

### Web v3 (2026): Vite, testes e acessibilidade

- Link do personagem corrigido para qualquer id (antes quebrava em ids de 1 e 3 dígitos).
- Planeta natal pelo nome, busca, página na URL, detalhe com filmes e página 404.
- Falhas da SWAPI tratadas, com limite de tempo e "Tentar de novo".
- Contraste AA, rótulos, foco visível e axe sem violações no CI.
- Detalhes em [docs/ANALISE.md](ANALISE.md) e [docs/PLANO-DE-ACAO.md](PLANO-DE-ACAO.md).

### Web v2.0: SWAPI

- [x] favicon da star wars: insirido as imagens na pasta public
- [x] fluxo da rota
- [x] componente de loader para o elemento people clicado
- [x] paginação de objetos
- [x] estilização de item clicado
- [x] header fixed
- [x] header logo
- [x] tratar paginação no fluxo para page > 1 (Navegação (Roteamento))
- [x] o botão voltar (Navegação (Roteamento))
- [x] [React Router v5](https://v5.reactrouter.com/)
- [x] inspiração [swapi-task](https://finmavis.github.io/swapi-task/)
- [x] inspiração [finmavis-swapi-task](https://github.com/finmavis/swapi-task)
- [x] inspiração [animatk-ReactJS-Star-Wars-API](https://github.com/animatk/ReactJS-Star-Wars-API)

<h5 align="center"> 
	🚀 mudança da api para `https://swapi.dev/api`
</h5>

<p align="center" style="display: flex; align-items: flex-start; justify-content: center;">
  <img alt="Huntweb Starwars exibi uma lista de personagens" title="#huntwebstarwars" src="../.github/huntweb-swapi-desktop.jpg" width="400px">
  <img alt="Huntweb Starwars exibi uma lista de personagens" title="#huntwebstarwars" src="../.github/huntweb-swapi-mobile.jpg" height="400px">
  <img alt="Huntweb Starwars exibi uma lista de personagens" title="#huntwebstarwars" src="../.github/huntweb-swapi-loader.jpg" height="400px">
  <img alt="Huntweb Starwars exibi uma lista de personagens" title="#huntwebstarwars" src="../.github/huntweb-swapi-black-v2-item.jpg" height="400px">
</p>

### Web v1.0: API do curso

<h5 align="center"> 
	🚀 api `http://rocketseat-node.herokuapp.com/api`
</h5>

<p align="center" style="display: flex; align-items: flex-start; justify-content: center;">
  <img alt="Huntweb exibi uma lista de produtos" title="#huntweb" src="../.github/hunt-web.jpg" width="400px">
</p>

<details>
<summary>Histórico da versão 1: tópicos do curso (create-react-app, axios e React Router 5, que não estão mais no código)</summary>

#### 1. O que é ReactJS ?

- [x] 1.1. ReactJS construir o Frontend
- [x] 1.2. uma biblioteca para desenvolver em javascript
- [x] 1.3. Acessar API Rest
- [x] 1.4. Roteamento
- [x] 1.5. Componentes
- [x] 1.6. Estados e Propriedades

#### 2. Criando Projeto

- [x] 2.1. `node -v`
- [x] 2.2. `npm -v`
- [x] 2.3. `yarn -v`
- [x] 2.4. `create-react-app huntweb`
- [x] 2.5. `cd huntweb`
- [x] 2.6. `code .`
- [x] 2.7. `npm start`

#### 3. O que são componentes ?

- [x] 3.1. conceito de componentização
- [x] 3.2. react
- [x] 3.3. react-dom 
- [x] 3.4. método do componente: render

#### 4. Criando Header ?

- [x] 4.1. na pasta src, na pasta componentes, na pasta Header, então criar todos arquivos desse componente: index.js
- [x] 4.2. Estilização do component Header: styles.css
- [x] 4.3. Estilização global 

#### 5. Buscando produtos da API 

- [x] 5.1. acessar API Rest feita em nodejs e exibir na nossa tela em ReactJS.
- [x] 5.2. fiz essa api no repositório nodejs-api
- [x] 5.3.1. essa API Rest fornece o dados dos produtos: id, title, description, url, ( createdAt, não será exibido) 
- [x] 5.3.2. informações de paginação: docs, total, limit, page, pages
- [x] 5.4. biblioteca axios: `yarn add axios`: permite acessar um endereço externo: pasta services/api.js
- [x] 5.5. A URL da nossa API: `http://rocketseat-node.herokuapp.com/api`
- [x] 5.6. Insomnia: usar essa aplicação para gerir os dados da api
- [x] 5.7. Na api, os produtos estão dentro da informação `docs` 
- [x] 5.8. A busca dessas informações na api será realizada pelo main/index.js.

#### 6. Armazenamento no estado

- [x] 6.1. state, estado, acredito ser o principal conceito do reactjs
- [x] 6.2. o react trabalha com variável state e não variável normal. 
- [x] 6.3. o `estado` trabalha em manipular a variável objeto

#### 7. Listando produtos

- [x] 7.1. estilizar a exibição dos produtos

#### 8. Páginas anterior / próxima

- [x] 8.1. fazer a paginação dos produtos
- [x] 8.2. criar os botões: anterior e próximo
- [x] 8.3. estilização dos botões
- [x] 8.4. chamar um método toda vez que o usuário clicar no botão

#### 9. Configurando Navegação (Roteamento)

- [x] 9.1. Usar rotas para a navegação: `yarn add react-router-dom`
- [x] 9.2. Componente de detalhes dos produtos: browserrouter, switch, route 
- [x] 9.3. Redirecionar o usuário conforme cada rota
- [x] 9.4. Componente Link para cada um dos botões

#### 10. Navegando para o detalhe

- [x] 10.1. Buscar os dados dos produtos da API Rest
- [x] 10.2. Exibir em tela na pages products
- [x] 10.3.1. state
- [x] 10.3.2. async await
- [x] 10.3.3. props 
- [x] 10.3.4. componentdidmount
- [x] 10.4. Estilização da product info

</details>
