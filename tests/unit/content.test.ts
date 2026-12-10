import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { logoSize } from "../../src/content/client-logos.ts";
import * as site from "../../src/content/site.ts";
import { looksPortuguese } from "../e2e/portuguese.ts";

const root = path.resolve(import.meta.dirname, "../..");

/** Every string in the content module, with the path where it lives. */
function strings(value: unknown, at = "site"): [string, string][] {
  if (typeof value === "string") return [[at, value]];
  if (Array.isArray(value)) return value.flatMap((v, i) => strings(v, `${at}[${i}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => strings(v, `${at}.${k}`));
  return [];
}

test("all copy is in English", () => {
  const offenders = strings(site)
    // nomes próprios e endereços não são traduzidos
    .filter(([at]) => !/\.(slug|name|school|email|linkedin|linkedinDisplay|photo|person|whatsapp\w*|firstName|lastName)$/.test(at))
    .filter(([, text]) => looksPortuguese(text));
  assert.deepEqual(offenders, []);
});

test("navigation targets are unique section anchors", () => {
  const hrefs = site.nav.map((n) => n.href);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const href of hrefs) assert.match(href, /^#[a-z-]+$/);
});

test("projects link to FG Tech & Strategy Group pages in English, once each", () => {
  const { cases } = site;
  assert.equal(site.group.href, "https://fgtechgroup.com/en");
  const links = [cases.allResults.href, cases.software.cta.href, ...cases.software.items.map((p) => p.href)];
  for (const href of links) assert.match(href, /^https:\/\/fgtechgroup\.com\/en\/[a-z/-]+$/);
  assert.equal(new Set(links).size, links.length);
  // cada destaque traz o número e o que ele mede
  for (const c of cases.featured) assert.ok(c.value.to && c.metric, c.title);
});

test("service ids are unique and URL-safe", () => {
  const ids = site.services.items.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z-]+$/);
});

test("every client logo file exists", () => {
  for (const row of site.clients.rows) {
    for (const c of row) {
      assert.ok(existsSync(path.join(root, "public/clients", `${c.slug}.png`)), `missing logo: ${c.slug}`);
    }
  }
});

test("declared logo sizes match the image files", () => {
  for (const c of site.clients.rows.flat()) {
    const png = readFileSync(path.join(root, "public/clients", `${c.slug}.png`));
    assert.deepEqual(logoSize[c.slug], [png.readUInt32BE(16), png.readUInt32BE(20)], `stale size for ${c.slug}`);
  }
});

test("client list has no duplicates", () => {
  const slugs = site.clients.rows.flat().map((c) => c.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("every leadership photo variant exists", () => {
  for (const w of [480, 768]) {
    for (const ext of ["avif", "webp", "jpg"]) {
      const file = path.join(root, "public", `${site.leadership.photo}-${w}.${ext}`);
      assert.ok(existsSync(file), `missing ${file}`);
    }
  }
});

test("manifesto keywords are all referenced", () => {
  const used = new Set(site.manifesto.parts.map((p) => p.key).filter((k) => k !== undefined));
  assert.equal(used.size, site.manifesto.keywords.length);
});

test("method has four numbered steps", () => {
  assert.deepEqual(site.method.steps.map((s) => s.n), ["01", "02", "03", "04"]);
});

test("contact details are well formed", () => {
  assert.match(site.contact.whatsappNumber, /^\d{12,13}$/);
  assert.match(site.contact.email, /^[^@\s]+@[^@\s]+\.[a-z]+$/);
  assert.ok(site.contact.linkedin.startsWith("https://www.linkedin.com/"));
  assert.equal(site.siteUrl, "https://fgconsultoria.com");
});
