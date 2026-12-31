/* Testes: id a partir da URL, lista com planeta resolvido, paginação na URL, busca, erro e detalhe */
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";
import { idFromUrl, filmTitles, getJson } from "../lib/swapi";

const person = (id, name, planet = 1) => ({ films: ["https://swapi.dev/api/films/3/", "https://swapi.dev/api/films/1/"], name, birth_year: "19BBY", url: `https://swapi.dev/api/people/${id}/`, homeworld: `https://swapi.dev/api/planets/${planet}/`, height: "172", mass: "77", gender: "male", hair_color: "blond", eye_color: "blue", skin_color: "fair" });

let handler;
beforeEach(() => {
  cleanup();
  handler = () => [404, {}];
  globalThis.fetch = vi.fn(async (url) => {
    const [status, body] = handler(new URL(url));
    return { ok: status < 400, status, json: async () => body };
  });
});
const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);

describe("swapi", () => {
  it("extrai ids de 1, 2 e 3 dígitos (antes substring(29, 31))", () => {
    expect(idFromUrl("https://swapi.dev/api/people/1/")).toBe("1");
    expect(idFromUrl("https://swapi.dev/api/people/83/")).toBe("83");
    expect(idFromUrl("https://swapi.info/api/people/100")).toBe("100");
  });
});

describe("falhas da SWAPI", () => {
  it("rede caída e tempo esgotado viram mensagem; troca de página segue como AbortError", async () => {
    globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    await expect(getJson("https://swapi.dev/api/people/")).rejects.toThrow("Não foi possível buscar os dados. Verifique sua conexão.");
    globalThis.fetch = vi.fn(async () => { throw new DOMException("tempo", "TimeoutError"); });
    await expect(getJson("https://swapi.dev/api/people/")).rejects.toThrow("Os dados demoraram demais para chegar. Tente de novo.");
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 503 }));
    await expect(getJson("https://swapi.dev/api/people/")).rejects.toThrow("Os dados estão indisponíveis no momento. Tente de novo.");
    globalThis.fetch = vi.fn(async () => { throw new DOMException("troca", "AbortError"); });
    await expect(getJson("https://swapi.dev/api/people/")).rejects.toMatchObject({ name: "AbortError" });
  });

  it("envia um sinal com limite de tempo ao fetch", async () => {
    handler = () => [200, { ok: true }];
    await getJson("https://swapi.dev/api/people/1/");
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it("lista sem rede mostra o aviso e volta com \"Tentar de novo\"", async () => {
    globalThis.fetch = vi.fn(async () => { throw new TypeError("Failed to fetch"); });
    renderAt("/");
    expect((await screen.findByRole("alert")).textContent).toMatch(/Verifique sua conexão/);
    globalThis.fetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ count: 1, next: null, previous: null, results: [person(1, "Luke Skywalker")] }) }));
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("heading", { name: "Luke Skywalker" })).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("detalhe com SWAPI fora do ar oferece nova tentativa; 404 não oferece", async () => {
    let fora = true;
    handler = (u) => (u.pathname.endsWith("/people/1/") ? (fora ? [503, {}] : [200, person(1, "Luke Skywalker")]) : [404, {}]);
    renderAt("/people/1");
    expect(await screen.findByRole("heading", { name: "Não foi possível carregar" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toMatch(/indisponíveis/);
    fora = false;
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("heading", { name: "Luke Skywalker" })).toBeTruthy();
    cleanup();
    renderAt("/people/999");
    expect(await screen.findByRole("heading", { name: "Personagem não encontrado" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Tentar de novo" })).toBeNull();
  });
});

describe("lista", () => {
  it("mostra personagens com o nome do planeta e pagina", async () => {
    handler = (u) => {
      if (u.pathname.endsWith("/people/") && u.searchParams.get("page") === "1") return [200, { count: 12, next: "x", previous: null, results: [person(1, "Luke Skywalker"), person(12, "Wilhuff Tarkin", 21)] }];
      if (u.pathname.endsWith("/people/") && u.searchParams.get("page") === "2") return [200, { count: 12, next: null, previous: "x", results: [person(13, "Chewbacca", 14)] }];
      if (u.pathname.endsWith("/planets/21/")) return [200, { name: "Eriadu" }];
      if (u.pathname.endsWith("/planets/14/")) return [200, { name: "Kashyyyk" }];
      return [404, {}];
    };
    renderAt("/");
    expect(await screen.findByRole("heading", { name: "Luke Skywalker" })).toBeTruthy();
    expect(await screen.findByText("Tatooine")).toBeTruthy();
    expect(await screen.findByText("Eriadu")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver ficha completa de Wilhuff Tarkin" }).getAttribute("href")).toBe("/people/12");
    expect(screen.getByRole("button", { name: "Anterior" }).disabled).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByRole("heading", { name: "Chewbacca" })).toBeTruthy();
    expect(screen.getByText("Página 2 de 2")).toBeTruthy();
  });

  it("busca sem resultados e erro com nova tentativa", async () => {
    handler = (u) => (u.searchParams.get("search") === "xyz" ? [200, { count: 0, next: null, previous: null, results: [] }] : [500, {}]);
    renderAt("/");
    expect((await screen.findByRole("alert")).textContent).toMatch(/indisponíveis/);
    await userEvent.type(screen.getByLabelText(/Buscar personagem/), "xyz");
    await userEvent.click(screen.getByRole("button", { name: "Buscar" }));
    expect(await screen.findByText(/Nenhum personagem encontrado/)).toBeTruthy();
  });
});

describe("filmes", () => {
  it("ordena pelo id, ignora id desconhecido e lista vazia", () => {
    expect(filmTitles(["https://swapi.dev/api/films/6/", "https://swapi.dev/api/films/2/", "https://swapi.dev/api/films/99/"])).toEqual(["Episódio V: O Império Contra-Ataca (1980)", "Episódio III: A Vingança dos Sith (2005)"]);
    expect(filmTitles()).toEqual([]);
  });
});

describe("detalhe", () => {
  it("mostra os dados e trata personagem inexistente", async () => {
    handler = (u) => (u.pathname.endsWith("/people/1/") ? [200, person(1, "Luke Skywalker")] : [404, {}]);
    renderAt("/people/1");
    expect(await screen.findByRole("heading", { name: "Luke Skywalker" })).toBeTruthy();
    expect(screen.getByText("172")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Filmes" })).toBeTruthy();
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Episódio IV: Uma Nova Esperança (1977)", "Episódio VI: O Retorno de Jedi (1983)"]);
    cleanup();
    renderAt("/people/999");
    expect(await screen.findByRole("heading", { name: "Personagem não encontrado" })).toBeTruthy();
  });
});

describe("planeta natal depois de uma falha de rede (#75)", () => {
  it("a falha tem texto próprio, a tela seguinte busca de novo e o nome carregado fica guardado", async () => {
    let fora = true;
    const nascido = person(10, "Obi-Wan Kenobi", 29);
    handler = (u) => {
      if (u.pathname.endsWith("/planets/29/")) return fora ? [503, {}] : [200, { name: "Stewjon" }];
      return [200, /\/people\/\d/.test(u.pathname) ? nascido : { count: 1, next: null, previous: null, results: [nascido] }];
    };
    const buscasDoPlaneta = () => fetch.mock.calls.filter(([u]) => String(u).includes("/planets/29/")).length;
    renderAt("/");
    await waitFor(() => expect(screen.getByText("Planeta natal:").nextSibling.textContent).toBe("não foi possível carregar"));
    fora = false;
    await userEvent.click(screen.getByRole("link", { name: /Ver ficha completa/ }));
    await waitFor(() => expect(screen.getByText("Planeta natal").nextSibling.textContent).toBe("Stewjon"));
    expect(buscasDoPlaneta()).toBe(2);
    await userEvent.click(screen.getByRole("link", { name: "Ir para a lista" }));
    await waitFor(() => expect(screen.getByText("Planeta natal:").nextSibling.textContent).toBe("Stewjon"));
    expect(buscasDoPlaneta()).toBe(2);
  });
});

describe("valores que a SWAPI manda em inglês", () => {
  it("dado que falta aparece em português na lista e na ficha", async () => {
    const semDados = { ...person(1, "Arvel Crynyd", 28), birth_year: "unknown", gender: "n/a", hair_color: "none" };
    /* O planeta 28 da SWAPI se chama "unknown" */
    handler = (u) => [200, u.pathname.endsWith("/planets/28/") ? { name: "unknown" } : /\/people\/\d/.test(u.pathname) ? semDados : { count: 1, next: null, previous: null, results: [semDados] }];
    renderAt("/");
    await screen.findByRole("heading", { name: "Arvel Crynyd" });
    expect(screen.getByText("Ano de nascimento:").nextSibling.textContent).toBe("desconhecido");
    await waitFor(() => expect(screen.getByText("Planeta natal:").nextSibling.textContent).toBe("desconhecido"));
    cleanup();
    renderAt("/people/1");
    await screen.findByRole("heading", { name: "Arvel Crynyd" });
    expect(screen.getByText("Ano de nascimento").nextSibling.textContent).toBe("desconhecido");
    expect(screen.getByText("Gênero").nextSibling.textContent).toBe("não se aplica");
    expect(screen.getByText("Cor do cabelo").nextSibling.textContent).toBe("nenhum");
  });
});

describe("título da aba e campo de busca", () => {
  it("o título da aba muda com a página (WCAG 2.4.2)", async () => {
    handler = (u) => {
      if (u.pathname.endsWith("/people/1/")) return [200, person(1, "Luke Skywalker")];
      if (u.pathname.endsWith("/people/")) return [200, { count: 1, next: null, previous: null, results: [person(1, "Luke Skywalker")] }];
      return [404, {}];
    };
    renderAt("/");
    await screen.findByRole("heading", { name: "Luke Skywalker" });
    expect(document.title).toBe("Personagens · Huntweb SWAPI");
    cleanup();
    renderAt("/?q=luke");
    await screen.findByRole("heading", { name: "Luke Skywalker" });
    expect(document.title).toBe("Busca: luke · Huntweb SWAPI");
    cleanup();
    renderAt("/people/1");
    await screen.findByRole("heading", { name: "Luke Skywalker", level: 1 });
    expect(document.title).toBe("Luke Skywalker · Huntweb SWAPI");
    cleanup();
    renderAt("/people/999");
    await screen.findByRole("heading", { name: "Personagem não encontrado" });
    expect(document.title).toBe("Personagem não encontrado · Huntweb SWAPI");
    cleanup();
    renderAt("/nada-aqui");
    expect(document.title).toBe("Página não encontrada · Huntweb SWAPI");
  });

  it("o campo de busca acompanha a URL ao sair da busca pelo logotipo (antes guardava o termo antigo; o voltar do navegador está no e2e)", async () => {
    handler = (u) => [200, { count: 1, next: null, previous: null, results: [person(1, u.searchParams.get("search") ? "Luke Skywalker" : "C-3PO")] }];
    renderAt("/?q=luke");
    await screen.findByRole("heading", { name: "Luke Skywalker" });
    expect(screen.getByLabelText(/Buscar personagem/).value).toBe("luke");
    await userEvent.click(screen.getByRole("link", { name: /ir para a lista de personagens/ }));
    expect(await screen.findByRole("heading", { name: "C-3PO" })).toBeTruthy();
    expect(screen.getByLabelText(/Buscar personagem/).value).toBe("");
  });
});
/* Fim de app.test.jsx */
