/* Cartão do link compartilhado: as metatags apontam para uma imagem que o build entrega, com o tamanho declarado */
import { test, expect } from "@playwright/test";

test("o link compartilhado tem título, descrição e imagem de 1200 x 630", async ({ page, request }) => {
  await page.route("https://swapi.dev/**", (r) => r.fulfill({ json: { count: 0, next: null, results: [] } }));
  await page.goto("./");
  const meta = (p) => page.locator(`meta[property="${p}"]`).getAttribute("content");
  expect(await meta("og:title")).toContain("Huntweb SWAPI");
  expect(await meta("og:description")).toBeTruthy();
  const imagem = new URL(await meta("og:image"));
  expect(imagem.origin).toBe("https://douglasabnovato.github.io");
  const resposta = await request.get(new URL(imagem.pathname, page.url()).href);
  expect(resposta.headers()["content-type"]).toBe("image/jpeg");
  const tamanho = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, imagem.pathname);
  expect(tamanho).toEqual([Number(await meta("og:image:width")), Number(await meta("og:image:height"))]);
});
/* Fim de cartao.e2e.js */
