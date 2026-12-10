// Gera as versões responsivas da foto da liderança a partir do JPEG mestre.
//
// A foto aparece num quadro 4:5 (object-position 58% 30%), então o recorte já
// sai pronto e o navegador não baixa pixels que nunca vai mostrar.
// Saída: public/images/alessandro-fontenelle-{480,768}.{avif,webp,jpg}
//
// Uso: node scripts/optimize-photo.mjs [foto-mestre.jpg]
import sharp from "sharp";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const master = process.argv[2] ?? path.join(root, "assets/alessandro-fontenelle.jpg");
const outDir = path.join(root, "public/images");

const { width, height } = await sharp(master).metadata();
const cropW = Math.min(width, Math.round(height * 0.8));
const left = Math.round((width - cropW) * 0.58);
const portrait = () => sharp(master).extract({ left, top: 0, width: cropW, height });

for (const w of [480, 768]) {
  const base = path.join(outDir, `alessandro-fontenelle-${w}`);
  const resized = () => portrait().resize({ width: w });
  await resized().avif({ quality: 52, effort: 6 }).toFile(`${base}.avif`);
  await resized().webp({ quality: 74, effort: 6 }).toFile(`${base}.webp`);
  await resized().jpeg({ quality: 78, progressive: true, mozjpeg: true }).toFile(`${base}.jpg`);
  console.log(`✓ ${path.basename(base)}.{avif,webp,jpg}`);
}
