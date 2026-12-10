import { expect, type Page, type TestInfo } from "@playwright/test";

export const sectionIds = ["home", "manifesto", "clients", "about", "method", "services", "cases", "leadership", "contact"];

export const isMobileProject = (info: TestInfo) => /mobile/.test(info.project.name);
/** Header nav is visible from md (768px) up; the hamburger below that. */
export const hasDesktopNav = (page: Page) => (page.viewportSize()?.width ?? 0) >= 768;

/** Collects console errors, page errors and failed requests during a test. */
export function watchProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error") problems.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => {
    // navegações abortadas de propósito (wa.me, mailto) não contam
    if (!/wa\.me|mailto:|linkedin/.test(r.url())) problems.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`);
  });
  page.on("response", (r) => {
    if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`);
  });
  return problems;
}

/**
 * Abre a home como quem já viu a abertura nesta sessão (ela tem os próprios testes em
 * intro.spec.ts). `opening: true` mantém a abertura, como na primeira visita.
 */
export async function gotoHome(page: Page, { opening = false } = {}) {
  if (!opening) await page.addInitScript(() => sessionStorage.setItem("fg-intro", "1"));
  await page.goto("/", { waitUntil: "load" });
  await expect(page.locator("h1")).toBeVisible();
}

/** Scrolls the whole page in steps so lazy images load and reveal animations run. */
export async function scrollThrough(page: Page, step = 600) {
  await page.evaluate(async (stepPx) => {
    const lenis = document.documentElement.classList.contains("lenis");
    const total = () => document.documentElement.scrollHeight - window.innerHeight;
    for (let y = 0; y <= total(); y += stepPx) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, lenis ? 60 : 30));
    }
    window.scrollTo(0, total());
    await new Promise((r) => setTimeout(r, 300));
  }, step);
}

/** Distance from the top of the viewport to the top of the element (0 = aligned). */
export const topOf = (page: Page, selector: string) =>
  page.evaluate((sel) => document.querySelector(sel)!.getBoundingClientRect().top, selector);

/** Replaces window.open so tests can read the URL instead of opening a tab. */
export async function captureWindowOpen(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __opened: string[] }).__opened = [];
    window.open = ((url?: string | URL) => {
      (window as unknown as { __opened: string[] }).__opened.push(String(url));
      return null;
    }) as typeof window.open;
  });
  return () => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
}
