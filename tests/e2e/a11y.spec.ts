import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { gotoHome, hasDesktopNav, scrollThrough } from "./helpers";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function scan(page: Page, include?: string) {
  let builder = new AxeBuilder({ page }).withTags(tags);
  if (include) builder = builder.include(include);
  const { violations } = await builder.analyze();
  return violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.slice(0, 5).map((n) => n.target.join(" ")),
  }));
}

test.describe("accessibility (axe)", () => {
  // Elementos ainda invisíveis por animação geram falso positivo de contraste:
  // com movimento reduzido tudo aparece de uma vez.
  test.use({ reducedMotion: "reduce" });

  test("home page has no WCAG violations", async ({ page }) => {
    await gotoHome(page);
    await scrollThrough(page);
    expect(await scan(page)).toEqual([]);
  });

  test("contact dialog has no WCAG violations", async ({ page }) => {
    test.slow(); // dois scans do axe; no WebKit sob carga passa de 45 s
    await gotoHome(page);
    await page.getByRole("button", { name: "Talk to Alessandro" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await scan(page, "dialog")).toEqual([]);
    // com as mensagens de erro na tela
    await page.getByRole("dialog").getByRole("button", { name: "Send via WhatsApp" }).click();
    await expect(page.getByText("Please enter your name.")).toBeVisible();
    expect(await scan(page, "dialog")).toEqual([]);
  });

  test("mobile menu has no WCAG violations", async ({ page }) => {
    test.skip(hasDesktopNav(page), "mobile only");
    await gotoHome(page);
    await page.getByRole("button", { name: "Open menu" }).click();
    expect(await scan(page, "header")).toEqual([]);
  });

  test("404 page has no WCAG violations", async ({ page }) => {
    await page.goto("/missing-page");
    expect(await scan(page)).toEqual([]);
  });
});

test.describe("keyboard", () => {
  test("every interactive element is reachable and shows focus", async ({ page, browserName, isMobile }) => {
    test.skip(browserName === "webkit" || isMobile, "Safari skips links when tabbing; no keyboard on phones");
    await gotoHome(page);
    let count = 0;
    const withoutOutline: string[] = [];
    for (let i = 0; i < 150; i++) {
      await page.keyboard.press("Tab");
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const w = window as unknown as { __tabSeen?: WeakSet<Element> };
        w.__tabSeen ??= new WeakSet();
        const repeated = w.__tabSeen.has(el);
        w.__tabSeen.add(el);
        const s = getComputedStyle(el);
        const visible = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
        return { repeated, visible, label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 40) };
      });
      if (!info) continue;
      if (info.repeated) break;
      count++;
      if (!info.visible) withoutOutline.push(info.label);
    }
    expect(count).toBeGreaterThan(40);
    expect(withoutOutline).toEqual([]);
  });

  test("method diagram nodes can be inspected with the keyboard", async ({ page }) => {
    await gotoHome(page);
    // há dois desenhos do diagrama (largo e compacto, para o celular); só um aparece
    const node = page.locator("#method svg [role='button']").filter({ visible: true }).first();
    await node.focus();
    await expect(page.locator("#method [aria-live]").last()).toContainText(/deep read of processes/i);
  });
});
