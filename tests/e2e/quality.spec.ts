import { expect, test } from "@playwright/test";
import { gotoHome, scrollThrough, watchProblems } from "./helpers";

test.describe("runtime quality", () => {
  test("loads and scrolls with no errors or failed requests", async ({ page }) => {
    const problems = watchProblems(page);
    await gotoHome(page);
    await scrollThrough(page);
    await page.waitForTimeout(500);
    expect(problems).toEqual([]);
  });

  test("every image loads", async ({ page }) => {
    await gotoHome(page);
    await scrollThrough(page, 400);
    // o marquee fica fora da tela na horizontal; força o carregamento das imagens lazy
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
    await expect
      .poll(() => page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)))
      .toEqual([]);
  });

  test("images declare their size to avoid layout shift", async ({ page }) => {
    await gotoHome(page);
    const unsized = await page.evaluate(() =>
      [...document.querySelectorAll("#leadership img")].filter((i) => !i.getAttribute("width") || !i.getAttribute("height")).length,
    );
    expect(unsized).toBe(0);
  });

  test("the silk background uses WebGL on a GPU and the gradient otherwise", async ({ page }) => {
    await gotoHome(page);
    const renderer = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl");
      if (!gl) return null;
      const dbg = gl.getExtension("WEBGL_debug_renderer_info");
      return String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    });
    const software = !renderer || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
    if (software) {
      // sem GPU o shader trava a página: precisa cair no gradiente estático
      await expect(page.locator("canvas")).toHaveCount(0);
      await expect(page.locator("div[aria-hidden] > div[class*='radial-gradient']")).toHaveCount(1);
    } else {
      await expect(page.locator("canvas")).toHaveCSS("opacity", "1", { timeout: 10_000 });
    }
  });

  test("falls back to a gradient without WebGL", async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
    const problems = watchProblems(page);
    await gotoHome(page);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("div[aria-hidden] > div[class*='radial-gradient']")).toHaveCount(1);
    expect(problems).toEqual([]);
  });

  test("sections do not move after the page starts (stable anchor targets)", async ({ page }) => {
    await page.goto("/", { waitUntil: "commit" });
    await page.waitForSelector("#services");
    const topOf = () => page.evaluate(() => Math.round(document.querySelector("#services")!.getBoundingClientRect().top + window.scrollY));
    const before = await topOf();
    await page.waitForTimeout(3000);
    // algo que cresce depois da hidratação faz links de âncora pararem no lugar errado
    expect(Math.abs((await topOf()) - before)).toBeLessThan(4);
  });

  test("the leadership photo is always shown in color", async ({ page }) => {
    await gotoHome(page);
    const img = page.locator("#leadership img");
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveCSS("filter", "none");
  });

  test("the 30+ number is completely filled once it is fully on screen", async ({ page }) => {
    await gotoHome(page);
    const num = page.locator("#about span[style*='--fill']").first();
    // rola até o número aparecer inteiro, com o rodapé dele a ~75% da altura da janela
    await page.evaluate(() => {
      const el = document.querySelector<HTMLElement>("#about span[style*='--fill']")!;
      const r = el.getBoundingClientRect();
      window.scrollTo(0, window.scrollY + r.bottom - window.innerHeight * 0.75);
    });
    await expect.poll(() => num.evaluate((el) => el.style.getPropertyValue("--fill")), { timeout: 6_000 }).toBe("100");
  });

  test("interface sound toggle remembers the choice", async ({ page }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 1024, "sound toggle is shown from 1024px");
    await gotoHome(page);
    const toggle = page.getByRole("button", { name: "Sound effects" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toContainText("Off");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toContainText("On");
    await page.reload();
    await expect(page.getByRole("button", { name: "Sound effects" })).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("responsive layout", () => {
  const widths = [320, 360, 390, 414, 600, 768, 820, 1024, 1280, 1440, 1920, 2560];

  for (const width of widths) {
    test(`no horizontal overflow at ${width}px`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "layout widths checked once, in Chromium");
      await page.setViewportSize({ width, height: 900 });
      await gotoHome(page);
      await scrollThrough(page, 900);
      const overflow = await page.evaluate(() => {
        const vw = document.documentElement.clientWidth;
        const out: string[] = [];
        if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrollWidth ${document.documentElement.scrollWidth} > ${vw}`);
        // texto cortado por elementos estreitos demais
        for (const el of document.querySelectorAll<HTMLElement>("h1,h2,h3,p,button,a,dd,dt,li")) {
          if (el.closest("[aria-hidden='true'],.marquee,#services article,#method svg,dialog")) continue;
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > vw + 1 || r.left < -1)) out.push(`${el.tagName} "${el.textContent?.trim().slice(0, 40)}" ${Math.round(r.left)}..${Math.round(r.right)}`);
        }
        return out.slice(0, 10);
      });
      expect(overflow).toEqual([]);
    });
  }

  test("tap targets are at least 24px on phones", async ({ page }, info) => {
    test.skip(!/mobile/.test(info.project.name), "phones only");
    await gotoHome(page);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a,button")]
        .filter((el) => el.offsetParent !== null && !el.closest(".sr-only"))
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 24 || r.height < 24))
        .map(({ el, r }) => `${el.textContent?.trim().slice(0, 30) || el.getAttribute("aria-label")} ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small).toEqual([]);
  });
});
