// Heurística para achar texto em português que escapou da tradução.

// Nomes próprios que continuam em português de propósito.
const allowed = [
  "FG Consultoria e Gestão Estratégica",
  "FG Consultoria",
  "Consultoria",
  "Casa Ração",
  "Banco do Brasil",
  "Banco Real",
  "Bradesco Seguros",
  "Real Seguros",
  "Real Guindaste",
  "Viver Minas",
  "PUC Minas",
  "Trans Aguiar",
  "Fontenelle & Giannetti",
];

const markers =
  /[ãõçâêôáéíóú]|\b(de|da|das|dos|para|com|não|você|nosso|nossa|seu|sua|uma|são|também|empresa|empresas|projeto|gestão|serviços|sobre|início|contato|método|casos|liderança|atuação|enviar|mensagem|nome|fechar|abrir|topo|anos)\b/i;

export function looksPortuguese(text: string) {
  // URLs e e-mails não contam
  let t = text.replace(/\b(https?:\/\/|mailto:)?[\w.+-]+@?[\w-]*\.(com|br|net)\b\S*/gi, " ");
  for (const name of allowed) t = t.split(name).join(" ");
  return markers.test(t);
}

export function portugueseLines(text: string) {
  return text
    .split(/\n+/)
    .map((l) => l.trim())
    .filter((l) => l && looksPortuguese(l));
}
