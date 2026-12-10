// Montagem da mensagem do formulário de contato e dos links de WhatsApp/e-mail.
// Funções puras (sem DOM) para poderem ser testadas isoladamente.

export type ContactForm = {
  name?: string;
  company?: string;
  message?: string;
  topic?: string;
};

export function buildMessage({ name = "", company = "", message = "", topic }: ContactForm, recipient: string) {
  const n = name.trim();
  const c = company.trim();
  const greeting = n
    ? `Hi ${recipient}! I'm ${n}${c ? ` from ${c}` : ""}.`
    : `Hi ${recipient}!${c ? ` I'm writing from ${c}.` : ""}`;
  return [greeting, topic ? `Topic: ${topic}.` : "", message.trim()].filter(Boolean).join("\n\n");
}

export function emailSubject(topic?: string) {
  return topic ? `Website inquiry · ${topic}` : "Website inquiry";
}

export function whatsappUrl(number: string, text?: string) {
  return `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function mailtoUrl(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
