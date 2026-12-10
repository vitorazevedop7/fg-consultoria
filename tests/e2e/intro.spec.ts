import { expect, test, type Page } from "@playwright/test";
import { hasDesktopNav } from "./helpers";

// Abertura com o logo (src/components/BrandIntro.tsx). O estado mora em <html data-intro>.
const introState = (page: Page) => page.evaluate(() => document.documentElement.dataset.intro ?? null);
const headerMark = (page: Page) => page.locator("header [data-brand-mark]");

type Timings = {
  /** primeiro quadro em "play" */
  firstPlay: number;
  /** quadros em "play" */
  playFrames: number;
  /** o JavaScript assumiu e começou a passagem */
  running: number;
  /** primeira rolagem com a roda */
  wheel: number;
  /** a abertura saiu */
  end: number;
  /** algo que não devia em algum quadro de "play" (palco, cabeçalho, hero, rolagem), com o que havia */
  wrong: string;
  /** o palco foi visto com a cortina e o símbolo se desenhando */
  sawDrawing: boolean;
};
/**
 * Acompanha a abertura quadro a quadro no relógio da página. O relógio do teste atrasa segundos
 * com vários navegadores em paralelo, mais que a abertura inteira (~2 s), então tudo o que
 * precisa ser visto "durante" é anotado aqui e conferido no fim.
 */
const trackOpening = (page: Page) =>
  page.addInitScript(() => {
    const w = window as unknown as { __t: Partial<Timings> };
    const t: Partial<Timings> = (w.__t = { playFrames: 0 });
    addEventListener("wheel", () => (t.wheel ||= performance.now()), { passive: true, capture: true });
    let seen = false;
    const tick = (now: number) => {
      const html = document.documentElement;
      const state = html?.dataset.intro;
      if (!t.running && document.querySelector(".brand-stage[data-running]")) t.running = now;
      if (state === "play" && document.body) {
        t.firstPlay ||= now;
        t.playFrames! += 1;
        const stage = document.querySelector(".brand-stage");
        const curtain = document.querySelector(".brand-curtain");
        const svg = document.querySelector(".brand-stage-mark svg");
        const mark = document.querySelector("header [data-brand-mark]");
        const hero = document.querySelector("#home .intro-rise");
        const wrong = (why: string) => {
          // o que havia nesse quadro, para o erro dizer o porquê
          t.wrong ||= `${why} (${Math.round(now)} ms, ${document.readyState}, svg "${svg?.getAttribute("class") ?? "none"}")`;
        };
        // Com o HTML chegando em partes, um quadro pode vir antes de tudo (só o fundo, da cor da
        // cortina). O que nunca pode: conteúdo da página na tela sem a cortina na frente.
        if (mark && !curtain) wrong("page parsed before the curtain");
        if (stage && getComputedStyle(stage).display === "none") wrong("stage hidden");
        if (svg && !svg.classList.contains("mark-drawing")) wrong("mark not drawing");
        if (svg?.classList.contains("mark-drawing") && curtain) t.sawDrawing = true;
        if (mark && getComputedStyle(mark).visibility !== "hidden") wrong("header mark visible");
        if (hero && getComputedStyle(hero).animationPlayState !== "paused") wrong("hero already entering");
        const locked = [html, document.body].some((el) => getComputedStyle(el).overflowY === "hidden");
        if (locked || html.classList.contains("lenis-stopped")) wrong("scroll locked");
      }
      if (state) seen = true;
      else if (seen) return void (t.end = now);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
const readTimings = (page: Page) => page.evaluate(() => (window as unknown as { __t: Timings }).__t);
/** Espera o acompanhamento registrar o fim da abertura e devolve as marcas. */
const timings = async (page: Page, timeout = 15_000) => {
  let t = await readTimings(page);
  for (const until = Date.now() + timeout; !t.end && Date.now() < until; t = await readTimings(page)) {
    await page.waitForTimeout(100);
  }
  expect(t.end, `the opening never ended in the page: ${JSON.stringify(t)}`).toBeGreaterThan(0);
  return t;
};
/** Espera, no relógio da página, a abertura começar (ou o JavaScript assumir). */
const waitFor = (page: Page, mark: "firstPlay" | "running") =>
  expect.poll(async () => (await readTimings(page))[mark] ?? 0).toBeGreaterThan(0);
/** A máquina não conseguiu rolar a tempo: o teste não tem como julgar (só acontece sob carga). */
const skipIfLate = (t: Timings) =>
  test.skip(t.wheel > t.end, `the wheel landed ${Math.round(t.wheel - t.end)} ms after the opening ended`);

test.describe("opening with the logo", () => {
  // Sem GPU, o fundo WebGL roda na CPU (SwiftShader) e, com vários navegadores em paralelo, atrasa
  // o JavaScript em segundos — um aparelho real não paga isso. A abertura não depende do WebGL.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
    });
  });

  test("first visit: the logo draws itself, lands in the header and the hero follows", async ({ page }) => {
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    const t = await timings(page);
    const info = JSON.stringify(t);
    expect(t.playFrames, info).toBeGreaterThan(0);
    expect(t.sawDrawing, info).toBe(true);
    // enquanto tocava: palco com o símbolo se desenhando, símbolo do cabeçalho esperando, hero
    // pausado e a rolagem livre
    expect(t.wrong, info).toBeUndefined();
    // dura o desenhado (~1,9 s). Se o JavaScript assumiu, acaba até 3 s depois; se ele demorou
    // (o WebKit do Playwright no Windows hidrata em 5–7 s), o limite de 4 s do script em linha encerra
    expect(t.end - t.firstPlay, info).toBeGreaterThan(1_000);
    if (t.running) expect(t.end - t.running, info).toBeLessThan(4_000);
    else expect(t.end - t.firstPlay, info).toBeLessThan(4_500);

    await expect(page.locator(".brand-stage")).toBeHidden();
    await expect(headerMark(page)).toHaveCSS("visibility", "visible");
    await expect(page.locator("#home .intro-rise").first()).toHaveCSS("animation-play-state", "running");
    expect(await page.evaluate(() => sessionStorage.getItem("fg-intro"))).toBe("1");

    // uma vez por sessão: recarregar não toca de novo
    await page.reload({ waitUntil: "domcontentloaded" });
    expect(await introState(page)).toBeNull();
    await expect(page.locator(".brand-stage")).toBeHidden();
  });

  test("scrolling during the opening is never blocked and ends it fast", async ({ page, isMobile }) => {
    test.skip(isMobile, "uses the mouse wheel");
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    await waitFor(page, "firstPlay");
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    const t = await timings(page);
    skipIfLate(t);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    expect(t.wrong).toBeUndefined();
    expect(t.end - t.wheel).toBeLessThan(1_500); // acabou logo (sozinha levaria até ~2 s)
  });

  test("once the JavaScript took over, scrolling speeds the hand-off up", async ({ page, browserName, isMobile }) => {
    test.skip(isMobile || browserName !== "chromium", "needs the wheel to land mid-hand-off");
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    await waitFor(page, "running");
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    const t = await timings(page);
    skipIfLate(t);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    expect(t.end - t.wheel).toBeLessThan(1_500);
  });

  test("scrolling before the JavaScript arrives takes the opening out of the way", async ({
    page,
    browserName,
    isMobile,
  }) => {
    test.skip(isMobile || browserName !== "chromium", "simulates a slow network once");
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      await new Promise((r) => setTimeout(r, 2_000));
      await route.continue();
    });
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    await waitFor(page, "firstPlay");
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, 600);
    const t = await timings(page);
    skipIfLate(t);
    test.skip(t.running < t.wheel, "the JavaScript arrived before the wheel");
    expect(t.end - t.wheel).toBeLessThan(250); // sai na hora, sem esperar o JavaScript
    // e quando o JavaScript chega a abertura não volta
    await expect(page.locator("header")).toBeVisible();
    await page.waitForTimeout(2_500);
    expect(await introState(page)).toBeNull();
    expect((await readTimings(page)).running).toBeUndefined();
  });

  test("a menu link clicked during the opening still takes you there", async ({ page, isMobile }) => {
    test.skip(isMobile, "desktop menu");
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    await waitFor(page, "firstPlay");
    await page.locator('header nav[aria-label="Main"] a[href="#method"]').click();
    await expect
      .poll(() => page.evaluate(() => Math.abs(document.querySelector("#method")!.getBoundingClientRect().top)), {
        timeout: 10_000,
      })
      .toBeLessThan(120);
    const t = await timings(page);
    expect(t.wrong).toBeUndefined();
  });

  test("the page is released even if the site's JavaScript never arrives", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "one engine is enough");
    await page.route("**/_next/static/chunks/*.js", (route) => route.abort());
    await trackOpening(page);
    await page.goto("/", { waitUntil: "commit" });
    const t = await timings(page);
    expect(t.running).toBeUndefined();
    // o limite de 4 s conta de quando o script em linha roda (antes do primeiro paint)
    expect(t.end, JSON.stringify(t)).toBeGreaterThan(3_900);
    expect(t.end, JSON.stringify(t)).toBeLessThan(6_000);
    await expect(page.locator(".brand-stage")).toBeHidden();
    await expect(headerMark(page)).toHaveCSS("visibility", "visible");
    await expect(page.locator("#home .intro-rise").first()).toHaveCSS("animation-play-state", "running");
  });

  test("the logo draws itself again on hover and in the footer", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => introState(page), { timeout: 10_000 }).toBeNull();
    if (hasDesktopNav(page)) {
      await expect(page.locator("header [data-brand-mark] svg")).not.toHaveClass(/mark-drawing/);
      await page.locator('header a[href="#home"]').hover();
      await expect(page.locator("header [data-brand-mark] svg")).toHaveClass(/mark-drawing/);
    }
    const footerMark = page.locator("footer [data-brand-mark] svg");
    await expect(footerMark).not.toHaveClass(/mark-drawing/);
    await footerMark.scrollIntoViewIfNeeded();
    await expect(footerMark).toHaveClass(/mark-drawing/);
  });
});

test.describe("opening with reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("does not play", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(await introState(page)).toBeNull();
    await expect(page.locator(".brand-stage")).toBeHidden();
    await expect(headerMark(page)).toHaveCSS("visibility", "visible");
  });
});
