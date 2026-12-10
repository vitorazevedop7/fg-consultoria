import { expect, test } from "@playwright/test";
import { nav, services } from "../../src/content/site";
import { gotoHome, hasDesktopNav, scrollThrough, topOf } from "./helpers";

test.describe("desktop navigation", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!hasDesktopNav(page), "header links are only visible from 768px");
    await gotoHome(page);
  });

  for (const item of nav) {
    test(`"${item.label}" scrolls to its section`, async ({ page }) => {
      await page.locator("header nav").getByRole("link", { name: item.label, exact: true }).click();
      await expect.poll(() => topOf(page, item.href), { timeout: 6_000 }).toBeLessThan(80);
      await expect.poll(() => topOf(page, item.href)).toBeGreaterThan(-80);
    });
  }

  test("services menu opens on hover and lists every service", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover menu");
    await page.locator("header nav").getByRole("link", { name: "Services" }).hover();
    const menu = page.locator("header nav ul ul");
    await expect(menu).toBeVisible();
    await expect(menu.locator("li")).toHaveCount(services.items.length);
  });

  test("services menu item brings that card into view", async ({ page, isMobile }) => {
    test.skip(isMobile, "hover menu");
    const target = services.items[4]; // Due Diligence, na segunda linha da grade
    await page.locator("header nav").getByRole("link", { name: "Services" }).hover();
    await page.locator("header nav ul ul").getByRole("link", { name: new RegExp(target.title) }).click();
    await expect
      .poll(async () => {
        const box = await page.locator(`#service-${target.id}`).boundingBox();
        const vw = page.viewportSize()!.width;
        return box ? box.x >= -2 && box.x + box.width <= vw + 2 && box.y >= -2 : false;
      }, { timeout: 6_000 })
      .toBe(true);
  });

  test("services menu is keyboard accessible", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not tab to links by default");
    await page.locator("header nav").getByRole("link", { name: "Services" }).focus();
    await expect(page.locator("header nav ul ul")).toBeVisible();
    await page.keyboard.press("Tab");
    await expect(page.locator("header nav ul ul a").first()).toBeFocused();
  });

  test("logo returns to the top", async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, 4000));
    // a assinatura "Fontenelle & Giannetti" some entre 768 e 1023 px (tablet)
    await page.getByRole("link", { name: /^FG Consultoria(\s+Fontenelle & Giannetti)?\s*, back to top$/ }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 6_000 }).toBeLessThan(5);
  });

  test("header compacts after scrolling", async ({ page }) => {
    const header = page.locator("header > div").first();
    await expect(header).toHaveCSS("height", "88px");
    // WebKit móvel não aceita mouse.wheel: rola pela janela
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect(header).toHaveCSS("height", "64px");
  });

  // o menu fica centralizado por cima: logo e botão não podem encostar nele
  test("logo, menu and call to action never overlap", async ({ page, isMobile }) => {
    test.skip(isMobile, "resizes the window");
    for (const width of [768, 820, 900, 960, 1024, 1180, 1280, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => window.scrollTo(0, 0));
      const gaps = await page.evaluate(() => {
        const box = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
        const cta = [...document.querySelectorAll("header button")].find((b) => b.textContent?.includes("Start a project"))!;
        const nav = box('header nav[aria-label="Main"] > ul'); // os itens, não a caixa do nav (que estica)
        // o vizinho da direita é o primeiro controle visível do grupo (o som, a partir de 1024 px)
        const right = Math.min(
          ...[...cta.parentElement!.children].map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => r.left),
        );
        return { left: nav.left - box('header a[href="#home"]').right, right: right - nav.right };
      });
      expect(gaps.left, `logo × menu at ${width}px`).toBeGreaterThan(16);
      expect(gaps.right, `menu × sound and button at ${width}px`).toBeGreaterThan(16);
    }
  });
});

test.describe("in-page links", () => {
  test.beforeEach(async ({ page }) => gotoHome(page));

  test("hero call to action goes to services", async ({ page }) => {
    await page.locator("#home").getByRole("link", { name: /explore our services/i }).click();
    await expect.poll(() => topOf(page, "#services"), { timeout: 6_000 }).toBeLessThan(80);
  });

  test("every hash link points to an existing element", async ({ page }) => {
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        .map((a) => a.getAttribute("href")!)
        .filter((h) => h.length > 1 && !document.querySelector(h)),
    );
    expect(missing).toEqual([]);
  });

  test("external links open safely in a new tab", async ({ page }) => {
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="http"]')]
        .filter((a) => a.target !== "_blank" || !/noreferrer|noopener/.test(a.rel))
        .map((a) => a.href),
    );
    expect(bad).toEqual([]);
  });

  test("footer service links reach the matching card", async ({ page }) => {
    const target = services.items[2];
    await page.locator("footer").getByRole("link", { name: target.short, exact: true }).click();
    await expect
      .poll(async () => {
        const box = await page.locator(`#service-${target.id}`).boundingBox();
        const vp = page.viewportSize()!;
        return box ? box.x >= -2 && box.x < vp.width && box.y < vp.height && box.y + box.height > 0 : false;
      }, { timeout: 6_000 })
      .toBe(true);
  });

  // Um leitor de tela (ou o teclado) leva o link até a tela e o ativa em seguida, antes de o
  // navegador entregar o evento de scroll desse salto. O scroll suave não pode medir o destino a
  // partir da posição antiga: antes desta correção a página simplesmente não saía do lugar.
  // Os dois caminhos: o link de serviço (rolado pelo site, era o que falhava) e o de seção (o
  // navegador salta até a âncora mesmo quando o Lenis desiste).
  const projects = nav.find((n) => n.href === "#cases")!;
  for (const [label, link, target] of [
    ["service", services.items[2].short, `#service-${services.items[2].id}`],
    ["section", projects.label, "#cases"],
  ] as const) {
    test(`a footer ${label} link activated right after a native jump still gets there`, async ({ page }) => {
      await page.evaluate((name) => {
        const a = [...document.querySelectorAll<HTMLAnchorElement>("footer a")].find(
          (el) => el.textContent?.trim() === name,
        )!;
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
        a.click();
      }, link);
      await expect
        .poll(async () => {
          const box = await page.locator(target).boundingBox();
          const vp = page.viewportSize()!;
          return box ? box.y < vp.height && box.y + box.height > 0 : false;
        }, { timeout: 6_000 })
        .toBe(true);
    });
  }

  test("back to top button scrolls up", async ({ page }) => {
    await scrollThrough(page, 1500);
    await page.getByRole("button", { name: /back to top/i }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 8_000 }).toBeLessThan(5);
  });

  test("skip link moves focus to the main content", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not tab to links by default");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#main-content$/);
  });
});

test.describe("mobile menu", () => {
  test.beforeEach(async ({ page }) => {
    test.skip(hasDesktopNav(page), "hamburger menu is only shown below 768px");
    await gotoHome(page);
  });

  test("opens, locks scroll and closes with Escape", async ({ page }) => {
    const toggle = page.getByRole("button", { name: "Open menu" });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    const menu = page.locator("#mobile-menu");
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
    for (const item of nav) await expect(menu.getByRole("link", { name: new RegExp(item.label) })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");
  });

  for (const item of nav) {
    test(`"${item.label}" closes the menu and scrolls to its section`, async ({ page }) => {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.locator("#mobile-menu").getByRole("link", { name: new RegExp(item.label) }).click();
      await expect(page.locator("#mobile-menu")).toBeHidden();
      await expect.poll(() => topOf(page, item.href), { timeout: 6_000 }).toBeLessThan(80);
      await expect.poll(() => topOf(page, item.href)).toBeGreaterThan(-80);
    });
  }

  test("contact details are reachable from the menu", async ({ page }) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.locator("#mobile-menu");
    await expect(menu.getByRole("link", { name: /whatsapp/i })).toHaveAttribute("href", "https://wa.me/5531998224905");
    await expect(menu.getByRole("link", { name: /@fgconsultoria\.com/ })).toHaveAttribute("href", /^mailto:/);
  });
});
