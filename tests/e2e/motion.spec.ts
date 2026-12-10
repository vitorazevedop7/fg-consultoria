import { expect, test } from "@playwright/test";
import { about, method } from "../../src/content/site";
import { gotoHome } from "./helpers";

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("content is fully visible without animation", async ({ page }) => {
    await gotoHome(page);
    expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
    // revelações já aparecem
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length,
    );
    expect(hidden).toBe(0);
    // manifesto inteiro legível
    const dim = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("#manifesto p > span[style*='opacity']")].filter((s) => Number(s.style.opacity) < 0.7).length,
    );
    expect(dim).toBe(0);
    // todas as etapas do método abertas
    for (const s of method.steps) await expect(page.getByText(s.text)).toBeVisible();
  });
});

// Retorno do cliente: "você tem que esperar a animação acabar pra continuar descendo".
// Nenhuma seção pode prender a página enquanto anima: cada rolagem move o conteúdo.
test.describe("scrolling never stalls", () => {
  test("no section is pinned while it animates", async ({ page }) => {
    await gotoHome(page);
    const sticky = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("main *")]
        .filter((el) => getComputedStyle(el).position === "sticky")
        .map((el) => el.id || el.tagName),
    );
    expect(sticky).toEqual([]);
  });

  for (const id of ["manifesto", "method", "services"]) {
    test(`#${id} moves with every scroll`, async ({ page }) => {
      await gotoHome(page);
      const moved = await page.evaluate(async (sel) => {
        const wait = () => new Promise((r) => setTimeout(r, 150));
        const section = document.getElementById(sel)!;
        const probe = section.querySelector("h2, p")!;
        const steps: number[] = [];
        window.scrollTo(0, section.getBoundingClientRect().top + window.scrollY);
        await wait();
        for (let i = 0; i < 3; i++) {
          const before = probe.getBoundingClientRect().top;
          window.scrollBy(0, 200);
          await wait();
          steps.push(Math.round(before - probe.getBoundingClientRect().top));
        }
        return steps;
      }, id);
      for (const step of moved) expect(step).toBeGreaterThan(190);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("all copy is still readable", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByText(about.paragraphs[0])).toBeVisible();
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-reveal]")].filter((el) => getComputedStyle(el).opacity !== "1").length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator("#leadership h3")).toBeVisible();
  });
});
