import { expect, test } from "@playwright/test";
import { clients, contact, hero, services } from "../../src/content/site";
import { gotoHome, scrollThrough, sectionIds } from "./helpers";
import { portugueseLines } from "./portuguese";

test.describe("content and SEO", () => {
  test.beforeEach(async ({ page }) => gotoHome(page));

  test("document is in English with full metadata", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page).toHaveTitle("FG Consultoria — Strategic Management, Performance & M&A");
    const meta = (sel: string) => page.locator(sel).getAttribute("content");
    expect(await meta('meta[name="description"]')).toMatch(/^Strategy consulting/);
    expect(await meta('meta[property="og:locale"]')).toBe("en_US");
    expect(await meta('meta[property="og:title"]')).toBe("FG Consultoria — Strategy that creates value.");
    expect(await meta('meta[property="og:image"]')).toMatch(/^https:\/\/fgconsultoria\.com\/opengraph-image/);
    expect(await meta('meta[property="og:image:width"]')).toBe("1200");
    expect(await meta('meta[name="twitter:card"]')).toBe("summary_large_image");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://fgconsultoria.com");
    await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute("href", /icon/);
  });

  test("no Portuguese copy is left in visible text", async ({ page }) => {
    await scrollThrough(page);
    const text = await page.locator("body").innerText();
    expect(portugueseLines(text)).toEqual([]);
  });

  test("no Portuguese copy is left in attributes", async ({ page }) => {
    const attrs = await page.evaluate(() =>
      [...document.querySelectorAll("[alt],[aria-label],[placeholder],[title]")].flatMap((el) =>
        ["alt", "aria-label", "placeholder", "title"].map((a) => el.getAttribute(a) ?? "").filter(Boolean),
      ),
    );
    const svgText = await page.locator("svg title, svg desc, svg text").allTextContents();
    expect(portugueseLines([...attrs, ...svgText].join("\n"))).toEqual([]);
  });

  test("has one h1 and a logical heading outline", async ({ page }) => {
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(/strategy that\s*creates value\./i);
    const levels = await page.locator("h1,h2,h3,h4,h5,h6").evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1], `heading jump at index ${i}: ${levels.join(",")}`).toBeLessThanOrEqual(1);
    }
  });

  test("all sections are present", async ({ page }) => {
    for (const id of sectionIds) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
  });

  test("hero shows the key numbers", async ({ page }) => {
    for (const s of hero.stats) {
      await expect(page.locator("#home dd", { hasText: s.value })).toBeVisible();
      await expect(page.locator("#home dt", { hasText: s.label })).toBeVisible();
    }
  });

  test("every service card is rendered", async ({ page }) => {
    for (const s of services.items) {
      await expect(page.locator(`#service-${s.id} h3`)).toContainText(s.title);
    }
  });

  test("structured data is valid JSON-LD", async ({ page }) => {
    const raw = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(raw!);
    expect(data["@context"]).toBe("https://schema.org");
    expect(data["@type"]).toBe("ProfessionalService");
    expect(data.url).toBe("https://fgconsultoria.com");
    expect(data.email).toBe(contact.email);
    expect(data.description).toMatch(/^Consulting in strategic management/);
  });

  test("client logos have descriptive alt text", async ({ page }) => {
    const alts = await page.locator("#clients img[alt]:not([alt=''])").evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")));
    expect(new Set(alts)).toEqual(new Set(clients.rows.flat().map((c) => c.name)));
    // a cópia do marquee é decorativa
    const decorative = await page.locator('#clients li[aria-hidden="true"] img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute("alt")));
    expect(decorative.every((a) => a === "")).toBe(true);
  });
});

test.describe("static files", () => {
  test("robots.txt allows crawling and points to the sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.ok()).toBe(true);
    const body = await res.text();
    expect(body).toContain("Allow: /");
    expect(body).toContain("Sitemap: https://fgconsultoria.com/sitemap.xml");
  });

  test("sitemap.xml lists the home page", async ({ request }) => {
    const res = await request.get("/sitemap.xml");
    expect(res.ok()).toBe(true);
    expect(await res.text()).toContain("<loc>https://fgconsultoria.com/</loc>");
  });

  test("Open Graph image is a 1200x630 PNG", async ({ request }) => {
    const res = await request.get("/opengraph-image");
    expect(res.ok()).toBe(true);
    const buf = await res.body();
    expect(buf.subarray(1, 4).toString()).toBe("PNG");
    expect(buf.readUInt32BE(16)).toBe(1200);
    expect(buf.readUInt32BE(20)).toBe(630);
  });

  test("unknown pages return a branded 404 in English", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/not found/i);
    await page.getByRole("link", { name: /back to home/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
