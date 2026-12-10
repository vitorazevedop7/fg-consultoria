// Caminho de um arquivo de /public considerando o basePath do build.
// next/link e next/image já fazem isso; <img> e <a> comuns precisam deste helper.
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
