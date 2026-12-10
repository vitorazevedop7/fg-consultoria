// Publica o site oficial no Cloudflare Workers (arquivos estáticos, plano gratuito).
//
// Gera o build na raiz do domínio (sem basePath e sem noindex) e envia a pasta
// `out/` conforme wrangler.jsonc. O endereço gratuito *.workers.dev fica fora dos
// buscadores (veja public/_headers); o domínio próprio é indexado normalmente.
//
// Requisito: `npx wrangler login` uma vez nesta máquina.
// Uso: npm run deploy
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const git = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const run = (args, env = process.env) =>
  execFileSync(process.execPath, args, { cwd: root, stdio: "inherit", env });

const sha = git(["rev-parse", "--short", "HEAD"]);
const dirty = git(["status", "--porcelain"]) !== "";

const env = { ...process.env };
delete env.NEXT_PUBLIC_BASE_PATH;
delete env.SITE_NOINDEX;

console.log(`Gerando o site de ${sha}${dirty ? " (com alterações não commitadas)" : ""}…`);
run([path.join(root, "node_modules/next/dist/bin/next"), "build"], env);

run([
  path.join(root, "node_modules/wrangler/bin/wrangler.js"),
  "deploy",
  "--message", `${sha}: ${git(["log", "-1", "--format=%s"])}${dirty ? " (+ alterações locais)" : ""}`,
]);
