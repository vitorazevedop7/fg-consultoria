import type { NextConfig } from "next";

// Subcaminho onde o site é servido. Vazio no build normal (raiz do domínio);
// a prévia no GitHub Pages usa NEXT_PUBLIC_BASE_PATH=/fgconsultoria-preview.
// Por ser NEXT_PUBLIC_, o valor também chega ao navegador: <img> comum não
// recebe o basePath sozinho (veja src/lib/asset.ts).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  // Site 100% estático: `npm run build` gera a pasta `out/`,
  // que pode ser publicada em qualquer hospedagem de arquivos.
  output: "export",
  basePath,
  images: { unoptimized: true },
  // cacheComponents / partialPrefetching (padrão do create-next-app) exigem
  // servidor e não funcionam com `output: "export"`.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
