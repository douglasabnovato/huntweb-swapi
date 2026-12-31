/* Fluxo principal no navegador: buscar, abrir o detalhe pelo teclado e voltar, com o foco no título a cada troca de rota; link direto; SWAPI fora do ar; axe e corte lateral em cada tela. Roda na mesa e a 320 px (playwright.config.js) */
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const API = "https://swapi.dev/api";

/* Personagens fictícios no formato da SWAPI (count/next/results); planetas 1 e 2 vêm do JSON local */
const person = (id, name, planet = 1) => ({
  name, url: `${API}/people/${id}/`, homeworld: `${API}/planets/${planet}/`,
  birth_year: "19BBY", height: "172", mass: "77", gender: "male",
  hair_color: "blond", eye_color: "blue", skin_color: "fair",
  films: [`${API}/films/1/`, `${API}/films/2/`],
});
const TODOS = [person(1, "Luke Skywalker"), person(2, "C-3PO"), person(3, "R2-D2", 8), person(5, "Leia Organa", 2)];

/* Simula a SWAPI: lista paginada com busca, detalhe e 404; com fora=true responde 503 */
async function simularSwapi(page, estado = { fora: false }) {
  await page.route(`${API}/**`, async (route) => {
    const url = new URL(route.request().url());
    if (estado.fora) return route.fulfill({ status: 503, json: {} });
    const lista = url.pathname.match(/\/people\/$/);
    if (lista) {
      const termo = (url.searchParams.get("search") || "").toLowerCase();
      const results = TODOS.filter((p) => p.name.toLowerCase().includes(termo));
      return route.fulfill({ json: { count: results.length, next: null, previous: null, results } });
    }
    const um = url.pathname.match(/\/people\/(\d+)\/$/);
    const achado = um && TODOS.find((p) => p.url.endsWith(`/people/${um[1]}/`));
    if (achado) return route.fulfill({ json: achado });
    return route.fulfill({ status: 404, json: { detail: "Not found" } });
  });
  return estado;
}

/* Sem rolagem lateral e sem conteúdo cortado nas bordas (#50). Duas medidas:
   1. a largura do documento não passa da área visível;
   2. nenhum elemento visível passa da borda direita nem da esquerda.
   Não tirar a 2ª: é a única que pega o corte por overflow: hidden (que não muda o scrollWidth)
   e o corte à esquerda (que não gera rolagem). As mutações da R19 do #57 provaram os dois casos.
   Ficam de fora o invisível de propósito: visibility: hidden, opacity: 0 e o .sr-only (1 x 1 px) */
async function semCorteLateral(page) {
  const { largura, janela, fora } = await page.evaluate(() => {
    const janela = document.documentElement.clientWidth;
    const fora = [...document.querySelectorAll("body *")]
      .filter((e) => {
        const c = e.getBoundingClientRect();
        if (c.width <= 1 || c.height <= 1) return false;
        if (c.right <= janela + 1 && c.left >= -1) return false;
        const s = getComputedStyle(e);
        return s.visibility !== "hidden" && s.opacity !== "0";
      })
      .slice(0, 5)
      .map((e) => e.tagName + (e.id ? `#${e.id}` : "") + (e.classList[0] ? `.${e.classList[0]}` : "") + ` (${Math.round(e.getBoundingClientRect().left)} a ${Math.round(e.getBoundingClientRect().right)} px)`);
    return { largura: document.documentElement.scrollWidth, janela, fora };
  });
  expect(largura, "rolagem lateral").toBeLessThanOrEqual(janela);
  expect(fora, "elementos além das bordas").toEqual([]);
}

/* Respiro entre o cabeçalho preto e o cartão do detalhe (#54): no celular o cartão encostava no cabeçalho (0 px).
   Pede pelo menos 12 px nos 2 projetos; hoje são 16 no celular e 20 na mesa */
async function cartaoComRespiro(page) {
  const folga = await page.evaluate(() => document.querySelector(".persona-info").getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom);
  expect(folga, "espaço entre o cabeçalho e o cartão do detalhe").toBeGreaterThanOrEqual(12);
}

/* axe com as regras WCAG 2.0 e 2.1, níveis A e AA; antes, a medida de corte lateral */
async function semViolacoes(page) {
  await semCorteLateral(page);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
}

test("buscar, abrir o detalhe pelo teclado e voltar com a busca mantida", async ({ page }) => {
  await simularSwapi(page);
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "Leia Organa" })).toBeVisible();
  await expect(page.getByText("Alderaan")).toBeVisible();
  await expect(page).toHaveTitle("Personagens · Huntweb SWAPI");
  await semViolacoes(page);

  /* Só teclado desde o topo: Tab (logotipo), Tab (campo de busca), digitar e Enter */
  const campo = page.getByLabel("Buscar personagem pelo nome");
  /* Rótulo visível (#62): o texto que nomeia o campo aparece na tela, numa linha só, em cima do campo, e não some ao digitar.
     Mede antes e depois de digitar (R19 do QA no #63): o toBeVisible aceita 1 x 1 px (sr-only) e opacity 0, então confere
     a largura e a opacidade do rótulo e dos pais. "Uma linha só" vale para a fonte padrão do navegador: com zoom só de texto,
     quebrar em 2 linhas não corta nada (nota 0 do UX/UI no #63) */
  const rotulo = page.locator("label[for=search]");
  await expect(rotulo).toHaveText("Buscar personagem pelo nome");
  const conferirRotulo = async (quando) => {
    const [caixaRotulo, caixaCampo] = [await rotulo.boundingBox(), await campo.boundingBox()];
    expect(caixaRotulo.width, `rótulo visível ${quando}, não só para o leitor de tela`).toBeGreaterThan(100);
    const opacidade = await rotulo.evaluate((el) => { let o = 1; for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; });
    expect(opacidade, `rótulo opaco ${quando}`).toBe(1);
    const linha = await rotulo.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.15);
    expect(caixaRotulo.height, `rótulo numa linha só ${quando}`).toBeLessThanOrEqual(linha * 1.5);
    expect(caixaRotulo.y + caixaRotulo.height, `rótulo em cima do campo ${quando}`).toBeLessThanOrEqual(caixaCampo.y);
    expect(caixaRotulo.x, `rótulo alinhado à esquerda do campo ${quando}`).toBeCloseTo(caixaCampo.x, 0);
  };
  await conferirRotulo("com o campo vazio");
  /* O texto de exemplo cabe inteiro no campo, com o "Luke", nos 2 projetos (#58: a 320 px, "Buscar pelo nome (ex.: Luke)" pedia 209 px e o campo tinha 152).
     Mede como aparece na tela (R19 do QA no #61): põe o exemplo no value com a fonte e o espaço entre letras do ::placeholder,
     compara o scrollWidth com o clientWidth e devolve o campo como estava. Confere também o contraste do exemplo (4,5:1) */
  const exemplo = await campo.evaluate((el) => {
    const antes = el.value;
    const ph = getComputedStyle(el, "::placeholder");
    el.value = el.placeholder;
    el.style.font = ph.font;
    el.style.letterSpacing = ph.letterSpacing;
    const r = { texto: el.placeholder, largura: el.scrollWidth, cabe: el.clientWidth, cor: ph.color, fundo: getComputedStyle(el).backgroundColor };
    el.style.font = "";
    el.style.letterSpacing = "";
    el.value = antes;
    return r;
  });
  expect(exemplo.texto, "o exemplo cita um nome").toContain("Luke");
  expect(exemplo.largura, `o exemplo "${exemplo.texto}" cabe no campo`).toBeLessThanOrEqual(exemplo.cabe);
  const lum = (cor) => {
    const [r, g, b] = cor.match(/[\d.]+/g).slice(0, 3).map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const fundo = /rgba\(0, 0, 0, 0\)|transparent/.test(exemplo.fundo) ? "rgb(255, 255, 255)" : exemplo.fundo;
  const [l1, l2] = [lum(exemplo.cor), lum(fundo)].sort((a, b) => b - a);
  expect((l1 + 0.05) / (l2 + 0.05), `contraste do exemplo (${exemplo.cor} sobre ${fundo})`).toBeGreaterThanOrEqual(4.5);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /ir para a lista de personagens/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(campo).toBeFocused();
  await page.keyboard.type("luke");
  await conferirRotulo("com o campo preenchido");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?q=luke$/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Luke Skywalker"]);
  await expect(page).toHaveTitle("Busca: luke · Huntweb SWAPI");

  /* O foco segue no campo: Tab (Buscar), Tab (link do personagem), com o contorno do app (3px solid), e Enter */
  await expect(campo).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Buscar" })).toBeFocused();
  await page.keyboard.press("Tab");
  const link = page.getByRole("link", { name: "Ver ficha completa de Luke Skywalker" });
  await expect(link).toBeFocused();
  const contorno = await link.evaluate((el) => { const c = getComputedStyle(el); return `${c.outlineStyle} ${c.outlineWidth}`; });
  expect(contorno).toBe("solid 3px");
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/\/huntweb-swapi\/people\/1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Luke Skywalker" })).toBeVisible();
  /* A troca de rota leva o foco ao h1 do personagem (o link clicado sumiu da tela) */
  await expect(page.getByRole("heading", { level: 1, name: "Luke Skywalker" })).toBeFocused();
  await expect(page.getByText("Tatooine")).toBeVisible();
  await cartaoComRespiro(page);
  await expect(page.getByRole("listitem")).toHaveText(["Episódio IV: Uma Nova Esperança (1977)", "Episódio V: O Império Contra-Ataca (1980)"]);
  await expect(page).toHaveTitle("Luke Skywalker · Huntweb SWAPI");
  await semViolacoes(page);

  /* Voltar pelo teclado: Tab a partir do h1 até o botão "Voltar" e Enter */
  const voltar = page.getByRole("button", { name: "Voltar" });
  for (let i = 0; i < 5; i += 1) {
    if (await voltar.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(voltar).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?q=luke$/);
  await expect(campo).toHaveValue("luke");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Luke Skywalker"]);
  /* De volta à lista, o foco vai para o título da página */
  await expect(page.getByRole("heading", { level: 1, name: "Personagens de Star Wars" })).toBeFocused();
  await semViolacoes(page);

  /* Voltar do navegador sai da busca: o campo acompanha a URL e fica vazio */
  await page.goBack();
  await expect(page).toHaveURL(/\/huntweb-swapi\/$/);
  await expect(campo).toHaveValue("");
  await expect(page.getByRole("heading", { name: "Leia Organa" })).toBeVisible();
});

test("o build tem o 404.html igual ao index.html, que o Pages usa para o link direto", async () => {
  const { readFileSync } = await import("node:fs");
  expect(readFileSync("build/404.html", "utf8")).toBe(readFileSync("build/index.html", "utf8"));
});

/* #55: o Pages serve /people/<id> a partir de people/<id>.html com status 200; sem o arquivo, entrega o 404.html com status 404 */
test("o build tem uma página por personagem para o link direto responder 200, e nenhuma para id inexistente", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const index = readFileSync("build/index.html", "utf8");
  const paginas = readdirSync("build/people").sort((a, b) => parseInt(a) - parseInt(b));
  const esperadas = Array.from({ length: 83 }, (_, i) => `${i + 1}.html`).filter((p) => p !== "17.html");
  /* 82 personagens, como o count da SWAPI: do 1 ao 83, sem o 17 */
  expect(paginas).toEqual(esperadas);
  for (const p of paginas) expect(readFileSync(`build/people/${p}`, "utf8")).toBe(index);
});

test("abrir o detalhe direto pelo endereço e ver a página não encontrada", async ({ page }) => {
  await simularSwapi(page);
  await page.goto("./people/5");
  await expect(page.getByRole("heading", { level: 1, name: "Leia Organa" })).toBeVisible();
  await expect(page.getByText("Alderaan")).toBeVisible();
  await cartaoComRespiro(page);
  /* Na primeira carga o foco fica no topo: só a troca de rota move o foco */
  await expect(page.getByRole("heading", { level: 1, name: "Leia Organa" })).not.toBeFocused();

  await page.goto("./people/999");
  await expect(page.getByRole("heading", { name: "Personagem não encontrado" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Tentar de novo" })).toHaveCount(0);
  await semCorteLateral(page);

  await page.goto("./nada-aqui");
  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  await semCorteLateral(page);
  await page.getByRole("link", { name: "Voltar para a lista" }).click();
  await expect(page.getByRole("heading", { name: "C-3PO" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Personagens de Star Wars" })).toBeFocused();
});

test("SWAPI fora do ar: aviso acessível e nova tentativa", async ({ page }) => {
  const estado = await simularSwapi(page, { fora: true });
  await page.goto("./");
  await expect(page.getByRole("alert")).toContainText("indisponíveis");
  await semViolacoes(page);
  estado.fora = false;
  await page.getByRole("button", { name: "Tentar de novo" }).click();
  await expect(page.getByRole("heading", { name: "Luke Skywalker" })).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("espera: com menos movimento, o ícone fica parado e o texto aparece; sem o pedido, ele gira (#73)", async ({ page }) => {
  let soltar;
  const espera = new Promise((ok) => { soltar = ok; });
  await page.route(`${API}/**`, async (route) => { await espera; await route.fulfill({ json: { count: 1, next: null, previous: null, results: [TODOS[0]] } }); });
  await page.goto("./");
  const icone = page.locator("#loader .loader-image");
  const texto = page.locator("#loader").getByText("Carregando personagens…");
  await expect(icone).toHaveCSS("animation-name", "none");
  expect((await texto.boundingBox()).width).toBeGreaterThan(100);
  await semViolacoes(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(icone).toHaveCSS("animation-name", "loaderSpin");
  expect((await texto.boundingBox()).width).toBeLessThanOrEqual(1);
  soltar();
  await expect(page.getByRole("heading", { name: "Luke Skywalker" })).toBeVisible();
});
/* #70: a lista ocupa a tela, o emblema segue o planeta natal, o nome pesa mais que o botão, e o vazio tem saída */
test("lista em grade, com emblema por planeta, e busca vazia com caminho de volta", async ({ page }, info) => {
  await simularSwapi(page);
  await page.goto("./");
  const cartoes = page.getByRole("article");
  await expect(cartoes).toHaveCount(4);
  const caixas = await cartoes.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
  const naPrimeiraLinha = caixas.filter((t) => Math.abs(t - caixas[0]) < 2).length;
  expect(naPrimeiraLinha, "cartões na primeira linha").toBe(info.project.name === "chromium" ? 3 : 1);

  /* Luke e C-3PO nasceram em Tatooine; R2-D2, em Naboo */
  const cores = await page.locator(".planet-badge circle").evaluateAll((els) => els.map((e) => getComputedStyle(e).fill));
  expect(cores[0]).toBe(cores[1]);
  expect(cores[2]).not.toBe(cores[0]);

  const tamanho = (l) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(await tamanho(cartoes.first().getByRole("heading"))).toBeGreaterThan(await tamanho(cartoes.first().getByRole("link")));

  await page.goto("./?q=ninguem");
  await expect(page.getByText("Nenhum personagem encontrado para “ninguem”.")).toBeVisible();
  await semViolacoes(page);
  await page.getByRole("button", { name: "Ver todos os personagens" }).click();
  await expect(cartoes).toHaveCount(4);
});

/* #74: passar páginas só pelo teclado, sem o foco cair no body durante a carga, na última nem na primeira página */
test("paginação pelo teclado mantém o foco e o aviso da página", async ({ page }) => {
  let soltar = () => {};
  let segurar = false;
  await page.route(`${API}/**`, async (route) => {
    const n = Number(new URL(route.request().url()).searchParams.get("page"));
    if (segurar) await new Promise((r) => { soltar = r; });
    const results = Array.from({ length: n < 3 ? 10 : 5 }, (_, i) => person((n - 1) * 10 + i + 1, `Pessoa ${(n - 1) * 10 + i + 1}`));
    return route.fulfill({ json: { count: 25, next: n < 3 ? "x" : null, previous: n > 1 ? "x" : null, results } });
  });
  await page.goto("./");
  await expect(page.getByRole("article")).toHaveCount(10);
  const anterior = page.getByRole("button", { name: "Anterior" });
  const proximo = page.getByRole("button", { name: "Próximo" });
  const aviso = page.getByText(/^Página \d de 3$/);
  /* Marca o elemento: se ele for recriado, o leitor de tela pode não falar a mudança */
  await aviso.evaluate((el) => { el.dataset.mesmo = "sim"; });
  segurar = true;

  const passar = async (n, foco) => {
    await page.keyboard.press("Enter");
    /* Durante a carga: aviso já com a página nova, e o foco num elemento visível */
    await expect(page.getByTestId("loader")).toBeVisible();
    await expect(aviso).toHaveText(`Página ${n} de 3`);
    await expect(foco).toBeFocused();
    await expect.poll(() => { soltar(); return page.getByTestId("loader").count(); }).toBe(0);
    await expect(page.getByRole("heading", { name: `Pessoa ${(n - 1) * 10 + 1}`, exact: true })).toBeVisible();
    await expect(foco).toBeFocused();
    await expect(foco).toBeInViewport();
    await expect(aviso).toHaveAttribute("data-mesmo", "sim");
  };

  await proximo.focus();
  await passar(2, proximo);
  /* Na última, "Próximo" desliga e o foco passa para o aviso; Shift+Tab chega em "Anterior" */
  await passar(3, aviso);
  await expect(proximo).toBeDisabled();
  await semViolacoes(page);
  await page.keyboard.press("Shift+Tab");
  await expect(anterior).toBeFocused();
  await passar(2, anterior);
  await passar(1, aviso);
  await expect(anterior).toBeDisabled();
  await page.keyboard.press("Tab");
  await expect(proximo).toBeFocused();
});
/* Fim de fluxo.e2e.js */
