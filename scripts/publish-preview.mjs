// Publica uma prévia do site no GitHub Pages.
//
// O código-fonte continua neste repositório privado: só o site compilado vai para
// um repositório público (PREVIEW_REPO), servido em https://<dono>.github.io/<repo>/.
// Cada publicação substitui a anterior (push forçado de um único commit), e a
// prévia sai com noindex para não aparecer em buscadores.
//
// Uso: npm run preview:publish
import { execFileSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const repo = process.env.PREVIEW_REPO ?? "vitorazevedop7/fgconsultoria-preview";
const [owner, name] = repo.split("/");
const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "out");

const git = (args, cwd = root) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();

const sha = git(["rev-parse", "--short", "HEAD"]);
const dirty = git(["status", "--porcelain"]) !== "";
const identity = ["-c", `user.name=${git(["config", "user.name"])}`, "-c", `user.email=${git(["config", "user.email"])}`];

console.log(`Gerando a prévia de ${sha}${dirty ? " (com alterações não commitadas)" : ""}…`);
execFileSync(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_BASE_PATH: `/${name}`, SITE_NOINDEX: "1" },
});

// Sem este arquivo, o Jekyll do GitHub Pages ignora pastas iniciadas por "_" (como _next/).
writeFileSync(path.join(out, ".nojekyll"), "");

const gitDir = path.join(out, ".git");
const outGit = (...args) =>
  execFileSync("git", [...identity, "-c", "core.autocrlf=false", ...args], { cwd: out, stdio: "inherit" });

rmSync(gitDir, { recursive: true, force: true });
try {
  outGit("init", "-q", "-b", "main");
  outGit("add", "-A");
  outGit("commit", "-q", "-m", `Prévia de ${sha}${dirty ? " com alterações locais" : ""}`);
  outGit("push", "-q", "--force", `https://github.com/${repo}.git`, "main");
} finally {
  rmSync(gitDir, { recursive: true, force: true });
}

console.log(`\nPrévia enviada. Em 1 a 2 minutos estará em https://${owner.toLowerCase()}.github.io/${name}/`);
