import { expect, test, type Page } from "@playwright/test";
import { contact, services } from "../../src/content/site";
import { captureWindowOpen, gotoHome, hasDesktopNav, watchProblems } from "./helpers";

async function openFromHeader(page: Page) {
  if (hasDesktopNav(page) && (page.viewportSize()?.width ?? 0) >= 640) {
    await page.locator("header").getByRole("button", { name: "Start a project" }).click();
  } else {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.locator("#mobile-menu").getByRole("button", { name: "Start a project" }).click();
  }
  const dialog = page.getByRole("dialog", { name: /let’s talk/i });
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe("contact dialog", () => {
  test("opens from the header with focus inside", async ({ page }) => {
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await expect(dialog.getByText(`Talk directly to Alessandro, ${contact.role}.`)).toBeVisible();
    expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null)).toBe(true);
  });

  test("lists direct contact options", async ({ page }) => {
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await expect(dialog.getByRole("link", { name: /whatsapp/i })).toHaveAttribute("href", `https://wa.me/${contact.whatsappNumber}`);
    await expect(dialog.getByRole("link", { name: /email/i })).toHaveAttribute("href", `mailto:${contact.email}`);
    await expect(dialog.getByRole("link", { name: /linkedin/i })).toHaveAttribute("href", contact.linkedin);
  });

  test("requires name and message", async ({ page }) => {
    const opened = await captureWindowOpen(page);
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await dialog.getByRole("button", { name: "Send via WhatsApp" }).click();
    const name = dialog.getByLabel("Name");
    expect(await name.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
    // mensagem própria, visível e ligada ao campo; o foco vai para o primeiro erro
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toHaveAccessibleDescription("Please enter your name.");
    await expect(name).toBeFocused();
    await expect(dialog.getByText("Please tell us a little about your challenge.")).toBeVisible();
    expect(await opened()).toEqual([]);
    await name.fill("Jane Doe");
    await expect(dialog.getByText("Please enter your name.")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Send via WhatsApp" }).click();
    expect(await dialog.getByLabel("Message").evaluate((el: HTMLTextAreaElement) => el.validity.valid)).toBe(false);
    await expect(dialog.getByLabel("Message")).toBeFocused();
    expect(await opened()).toEqual([]);
  });

  test("sends a prefilled WhatsApp message", async ({ page }) => {
    const problems = watchProblems(page);
    const opened = await captureWindowOpen(page);
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await dialog.getByLabel("Name").fill("Jane Doe");
    await dialog.getByLabel("Company").fill("Acme & Co");
    await dialog.getByLabel("Message").fill("We are planning an acquisition.");
    await dialog.getByRole("button", { name: "Send via WhatsApp" }).click();
    await expect.poll(opened).toHaveLength(1);
    const url = new URL((await opened())[0]);
    expect(url.origin + url.pathname).toBe(`https://wa.me/${contact.whatsappNumber}`);
    expect(url.searchParams.get("text")).toBe("Hi Alessandro! I'm Jane Doe from Acme & Co.\n\nWe are planning an acquisition.");
    expect(problems).toEqual([]);
  });

  test("email button submits without errors", async ({ page }) => {
    const problems = watchProblems(page);
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await dialog.getByLabel("Name").fill("Jane Doe");
    await dialog.getByLabel("Message").fill("Hello");
    await dialog.getByRole("button", { name: "Send via email" }).click();
    await page.waitForTimeout(300);
    expect(problems.filter((p) => !/mailto/.test(p))).toEqual([]);
  });

  test("closes with Escape, the close button and a backdrop click", async ({ page }) => {
    await gotoHome(page);
    let dialog = await openFromHeader(page);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    dialog = await openFromHeader(page);
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(dialog).toBeHidden();

    dialog = await openFromHeader(page);
    await page.mouse.click(3, 3);
    await expect(dialog).toBeHidden();
  });

  test("scrolling is paused while open and restored after closing", async ({ page, isMobile }) => {
    test.skip(isMobile, "Lenis smooth scroll only runs with a mouse wheel on desktop");
    await gotoHome(page);
    const dialog = await openFromHeader(page);
    await page.mouse.move(5, 400);
    await page.mouse.wheel(0, 800);
    await page.waitForTimeout(400);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(5);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.mouse.wheel(0, 800);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  });

  test("a service card opens the dialog with its topic", async ({ page }) => {
    const opened = await captureWindowOpen(page);
    await gotoHome(page);
    const service = services.items[0];
    await page.evaluate(() => document.querySelector("#services")!.scrollIntoView());
    await page.locator(`#service-${service.id}`).getByRole("button", { name: "Discuss this" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText(service.title, { exact: true })).toBeVisible();
    await dialog.getByLabel("Name").fill("Jane");
    await dialog.getByLabel("Message").fill("Interested.");
    await dialog.getByRole("button", { name: "Send via WhatsApp" }).click();
    await expect.poll(opened).toHaveLength(1);
    const text = new URL((await opened())[0]).searchParams.get("text");
    expect(text).toBe(`Hi Alessandro! I'm Jane.\n\nTopic: ${service.title}.\n\nInterested.`);
  });

  test("leadership and closing buttons open the dialog", async ({ page }) => {
    await gotoHome(page);
    await page.getByRole("button", { name: "Talk to Alessandro" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Start a conversation" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});
