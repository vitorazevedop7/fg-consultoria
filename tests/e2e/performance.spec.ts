import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { gotoHome, scrollThrough } from "./helpers";

const out = path.resolve(process.cwd(), "out");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}
const gz = (p: string) => gzipSync(readFileSync(p)).length;

// Orçamentos do build (bytes comprimidos com gzip). Quebram o teste se o site engordar.
test.describe("bundle budgets", () => {
  test.skip(!!process.env.BASE_URL, "checks the local build");

  test("JavaScript loaded by the home page stays under 260 KB gzipped", () => {
    const html = readFileSync(path.join(out, "index.html"), "utf8");
    const scripts = [...new Set([...html.matchAll(/src="(\/_next\/static\/chunks\/[^"]+\.js)"/g)].map((m) => m[1]))];
    const total = scripts.reduce((sum, s) => sum + gz(path.join(out, s)), 0);
    expect(total).toBeLessThan(260_000);
  });

  test("CSS stays under 20 KB gzipped", () => {
    const css = files(path.join(out, "_next/static")).filter((f) => f.endsWith(".css"));
    expect(css.reduce((s, f) => s + gz(f), 0)).toBeLessThan(20_000);
  });

  test("HTML stays under 30 KB gzipped", () => {
    expect(gz(path.join(out, "index.html"))).toBeLessThan(30_000);
  });

  test("every image is under 120 KB", () => {
    const big = files(out)
      .filter((f) => /\.(png|jpe?g|webp|avif)$/.test(f))
      .filter((f) => statSync(f).size > 120_000)
      .map((f) => path.relative(out, f));
    expect(big).toEqual([]);
  });
});

test.describe("web vitals (local)", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "PerformanceObserver for LCP/CLS is Chromium-only");

  test("LCP under 2.5 s and CLS under 0.1", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: number; __cls: number };
      w.__lcp = 0;
      w.__cls = 0;
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) w.__lcp = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!e.hadRecentInput) w.__cls += e.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await gotoHome(page, { opening: true }); // primeira visita, com a abertura
    await page.waitForTimeout(2500);
    await scrollThrough(page, 700);
    const { lcp, cls } = await page.evaluate(() => {
      const w = window as unknown as { __lcp: number; __cls: number };
      return { lcp: w.__lcp, cls: w.__cls };
    });
    expect(lcp).toBeGreaterThan(0);
    expect(lcp).toBeLessThan(2500);
    expect(cls).toBeLessThan(0.1);
  });

  test("main thread is not blocked by long tasks after load", async ({ page }) => {
    await page.addInitScript(() => {
      // Sem GPU, criar o contexto WebGL no SwiftShader custa centenas de ms de código
      // nativo que um aparelho real não paga; aqui medimos só o JavaScript do site.
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
        if (/webgl/.test(type)) return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
      } as typeof original;
      const w = window as unknown as { __long: number[] };
      w.__long = [];
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) w.__long.push(e.duration);
      }).observe({ type: "longtask", buffered: true });
    });
    await gotoHome(page, { opening: true }); // primeira visita, com a abertura
    await page.waitForTimeout(1500);
    const long = await page.evaluate(() => (window as unknown as { __long: number[] }).__long);
    // nenhuma tarefa acima de 250 ms e no máximo 400 ms de bloqueio somado
    expect(Math.max(0, ...long)).toBeLessThan(250);
    expect(long.reduce((s, d) => s + Math.max(0, d - 50), 0)).toBeLessThan(400);
  });
});
