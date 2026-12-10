// Converte os logos de clientes do site antigo em silhuetas brancas recortadas
// e otimiza a foto da liderança. Uso:
//   node scripts/prepare-assets.mjs <pasta-com-os-arquivos-originais>
import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const src = process.argv[2];
if (!src) {
  console.error("Informe a pasta com os assets originais.");
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, "..");
const outClients = path.join(root, "public", "clients");
const outImages = path.join(root, "public", "images");
await mkdir(outClients, { recursive: true });
await mkdir(outImages, { recursive: true });

// nome do arquivo original (sem hash) -> slug publicado
const clients = {
  microsoft: "microsoft",
  volkswagen: "volkswagen",
  kpmg: "kpmg",
  rolandberger: "roland-berger",
  bradesco_seguros_transparent: "bradesco-seguros",
  bancodobrasil: "banco-do-brasil",
  bradesco: "bradesco",
  bancoreal: "banco-real",
  usiminas: "usiminas",
  usifast: "usifast",
  realseguros: "real-seguros",
  lafarge: "lafarge",
  apodi: "apodi",
  bravomotors: "bravo-motors",
  casaracao: "casa-racao",
  cedro: "cedro",
  ciplan: "ciplan",
  davi: "davi",
  fitpart: "fitpart",
  precon: "precon",
  realguindaste: "real-guindaste",
  revemar: "revemar",
  rva: "rva",
  supremo: "supremo",
  tempo: "tempo",
  transaguiar: "trans-aguiar",
  verace_sem_fundo: "verace",
  viverminas: "viver-minas",
};

// logos cuja forma está na cor, não na transparência
const modes = {
  bancodobrasil: "luma",
  kpmg: "luma",
  volkswagen: "luma",
  realseguros: "luma",
  revemar: "luma",
  usifast: "luma",
  ciplan: "inverse",
};

const smoothstep = (lo, hi, x) => {
  const t = Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
  return t * t * (3 - 2 * t);
};

const files = await readdir(src);
const findSource = (key) =>
  files.find((f) => f === `${key}.png` || f.startsWith(`${key}-`));

for (const [key, slug] of Object.entries(clients)) {
  const file = findSource(key);
  if (!file) {
    console.warn(`! sem arquivo para ${key}`);
    continue;
  }
  const input = sharp(path.join(src, file)).ensureAlpha();
  const { data, info } = await input
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Modo de conversão:
  //  - "alpha": a forma já é transparente; só pinta de branco.
  //  - "luma": partes escuras viram forma, partes claras somem (fundos
  //    brancos chapados, letras brancas vazadas em blocos coloridos).
  //  - "inverse": logo claro sobre bloco escuro.
  let opaque = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 250) opaque++;
  const solid = opaque / (info.width * info.height) > 0.97;
  const mode = modes[key] ?? (solid ? "luma" : "alpha");

  const out = Buffer.alloc(data.length);
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const k =
      mode === "luma"
        ? smoothstep(35, 140, 255 - lum)
        : mode === "inverse"
          ? smoothstep(35, 140, lum)
          : 1;
    const a = Math.round(data[i + 3] * k);
    out[i] = 255;
    out[i + 1] = 255;
    out[i + 2] = 255;
    out[i + 3] = a;
  }

  await sharp(out, { raw: info })
    .trim({ threshold: 1 })
    .resize({ height: 120, width: 360, fit: "inside", withoutEnlargement: true })
    .png({ compressionLevel: 9 })
    .toFile(path.join(outClients, `${slug}.png`));
  console.log(`✓ ${slug} (${mode})`);
}

const photo = files.find((f) => f.startsWith("equipe-alessandro"));
if (photo) {
  await sharp(path.join(src, photo))
    .resize({ width: 1280 })
    .jpeg({ quality: 82, progressive: true, mozjpeg: true })
    .toFile(path.join(root, "assets", "alessandro-fontenelle.jpg"));
  console.log("✓ assets/alessandro-fontenelle.jpg (rode scripts/optimize-photo.mjs em seguida)");
}
