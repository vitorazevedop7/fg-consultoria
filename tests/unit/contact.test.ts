import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMessage, emailSubject, mailtoUrl, whatsappUrl } from "../../src/lib/contact.ts";

test("greets with name and company", () => {
  assert.equal(
    buildMessage({ name: "Jane Doe", company: "Acme", message: "We need a plan." }, "Alessandro"),
    "Hi Alessandro! I'm Jane Doe from Acme.\n\nWe need a plan.",
  );
});

test("greets with name only", () => {
  assert.equal(buildMessage({ name: "Jane", message: "Hello" }, "Alessandro"), "Hi Alessandro! I'm Jane.\n\nHello");
});

test("handles a missing name gracefully", () => {
  assert.equal(buildMessage({ company: "Acme", message: "Hi" }, "Alessandro"), "Hi Alessandro! I'm writing from Acme.\n\nHi");
  assert.equal(buildMessage({ message: "Hi" }, "Alessandro"), "Hi Alessandro!\n\nHi");
});

test("trims whitespace and skips empty parts", () => {
  assert.equal(buildMessage({ name: "  Jane  ", company: "   ", message: "  " }, "Alessandro"), "Hi Alessandro! I'm Jane.");
});

test("includes the topic when present", () => {
  assert.equal(
    buildMessage({ name: "Jane", message: "Let's talk", topic: "Due Diligence" }, "Alessandro"),
    "Hi Alessandro! I'm Jane.\n\nTopic: Due Diligence.\n\nLet's talk",
  );
});

test("email subject reflects the topic", () => {
  assert.equal(emailSubject(), "Website inquiry");
  assert.equal(emailSubject("Strategic Planning"), "Website inquiry · Strategic Planning");
});

test("WhatsApp URL encodes the text safely", () => {
  assert.equal(whatsappUrl("5531998224905"), "https://wa.me/5531998224905");
  const url = new URL(whatsappUrl("5531998224905", "Hi & welcome?\n\n#1 100%"));
  assert.equal(url.origin + url.pathname, "https://wa.me/5531998224905");
  assert.equal(url.searchParams.get("text"), "Hi & welcome?\n\n#1 100%");
});

test("mailto URL encodes subject and body", () => {
  const url = mailtoUrl("a@b.com", "Website inquiry · M&A", "Line 1\n\nLine 2 & more");
  assert.ok(url.startsWith("mailto:a@b.com?subject="));
  const params = new URLSearchParams(url.split("?")[1]);
  assert.equal(params.get("subject"), "Website inquiry · M&A");
  assert.equal(params.get("body"), "Line 1\n\nLine 2 & more");
});
