// Servidor estático mínimo para testar a pasta `out/` como ela vai para produção:
// resolve `/rota` → `rota.html`, devolve 404.html com status 404 e, como a Cloudflare,
// comprime texto com gzip e guarda em cache os arquivos com hash de /_next/static.
//
// Uso: node tests/static-server.mjs [porta]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { gzipSync } from "node:zlib";

const root = path.resolve(import.meta.dirname, "../out");
const port = Number(process.argv[2] ?? process.env.PORT ?? 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

async function resolve(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, "");
  const base = path.join(root, clean);
  if (!base.startsWith(root)) return null;
  for (const candidate of [base, `${base}.html`, path.join(base, "index.html")]) {
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      /* tenta o próximo */
    }
  }
  return null;
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? "/", "http://localhost");
  const file = await resolve(pathname);
  const target = file ?? path.join(root, "404.html");
  const ext = path.extname(target);
  // a imagem de Open Graph do Next sai sem extensão
  const type = types[ext] ?? (path.basename(target).startsWith("opengraph-image") ? "image/png" : "application/octet-stream");
  let body = await readFile(target);
  const headers = {
    "Content-Type": type,
    "Cache-Control": pathname.startsWith("/_next/static/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    Vary: "Accept-Encoding",
  };
  if (/^(text\/|application\/(json|xml)|image\/svg)/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "")) {
    body = gzipSync(body);
    headers["Content-Encoding"] = "gzip";
  }
  res.writeHead(file ? 200 : 404, headers);
  res.end(body);
}).listen(port, () => console.log(`Serving out/ on http://localhost:${port}`));
