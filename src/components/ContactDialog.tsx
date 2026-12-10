"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { contact } from "@/content/site";
import { OPEN_CONTACT, getLenis } from "@/lib/events";
import { buildMessage, emailSubject, mailtoUrl, whatsappUrl } from "@/lib/contact";
import { ArrowUpRight } from "./ui";

/**
 * Diálogo de contato (elemento <dialog> nativo: foco preso, Esc fecha).
 * O formulário não depende de servidor: monta a mensagem e abre o
 * WhatsApp ou o e-mail do visitante já preenchidos.
 */
const required = ["name", "message"] as const;
type Required = (typeof required)[number];
const messages: Record<Required, string> = {
  name: "Please enter your name.",
  message: "Please tell us a little about your challenge.",
};

export function ContactDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [topic, setTopic] = useState<string | undefined>();
  // validação própria em vez do balão nativo do navegador: mensagens no estilo do
  // site, ligadas ao campo por aria-describedby e anunciadas por leitores de tela
  const [errors, setErrors] = useState<Partial<Record<Required, string>>>({});

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onOpen = (e: Event) => {
      setTopic((e as CustomEvent<{ topic?: string }>).detail?.topic);
      setErrors({});
      if (!dialog.open) dialog.showModal();
      getLenis()?.stop();
    };
    const onClose = () => getLenis()?.start();
    document.addEventListener(OPEN_CONTACT, onOpen);
    dialog.addEventListener("close", onClose);
    return () => {
      document.removeEventListener(OPEN_CONTACT, onOpen);
      dialog.removeEventListener("close", onClose);
    };
  }, []);

  const close = () => ref.current?.close();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const form = e.currentTarget;
    const data = new FormData(form);
    const found: Partial<Record<Required, string>> = {};
    for (const key of required) {
      if (!String(data.get(key) ?? "").trim()) found[key] = messages[key];
    }
    setErrors(found);
    const first = required.find((k) => found[k]);
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const text = buildMessage(
      {
        name: String(data.get("name") ?? ""),
        company: String(data.get("company") ?? ""),
        message: String(data.get("message") ?? ""),
        topic,
      },
      contact.person.split(" ")[0],
    );
    if (submitter?.value === "email") {
      window.location.href = mailtoUrl(contact.email, emailSubject(topic), text);
    } else {
      window.open(whatsappUrl(contact.whatsappNumber, text), "_blank", "noopener,noreferrer");
    }
  };

  const field =
    "w-full border-b border-white/15 bg-transparent py-3 text-[15px] text-white placeholder:text-white/50 transition-colors outline-none focus:border-white/60 aria-invalid:border-brand";

  const clear = (key: Required) => () => {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const errorText = (key: Required) =>
    errors[key] ? (
      <p id={`c-${key}-error`} className="-mt-2 font-mono text-[10px] tracking-[0.14em] text-brand-soft uppercase">
        {errors[key]}
      </p>
    ) : null;

  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      className="m-auto w-[min(100%-2rem,880px)] max-h-[calc(100svh-2rem)] overflow-y-auto border border-white/10 bg-ink-2 p-0 text-white backdrop:bg-navy-950/75 backdrop:backdrop-blur-sm open:animate-[fade-up_0.6s_var(--ease-out-expo)]"
      data-lenis-prevent
    >
      <div className="grid md:grid-cols-[1fr_1.15fr]">
        {/* Coluna de contato direto */}
        <div className="flex flex-col justify-between gap-10 border-b border-white/10 p-7 md:border-r md:border-b-0 md:p-10">
          <div>
            <p className="label-mono text-white/50">Contact</p>
            <h2 id="contact-title" className="mt-5 text-4xl leading-[0.95] tracking-[-0.03em] md:text-5xl">
              <span className="font-thin">Let’s</span>{" "}
              <span className="font-bold">talk.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-white/60">
              Talk directly to {contact.person.split(" ")[0]}, {contact.role}.
            </p>
          </div>
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {[
              { k: "WhatsApp", v: contact.whatsappDisplay, href: `https://wa.me/${contact.whatsappNumber}` },
              { k: "Email", v: contact.email, href: `mailto:${contact.email}` },
              { k: "LinkedIn", v: contact.linkedinDisplay, href: contact.linkedin },
            ].map((row) => (
              <li key={row.k}>
                <a
                  href={row.href}
                  target={row.href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 py-4"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-[9px] tracking-[0.28em] text-white/55 uppercase">{row.k}</span>
                    <span className="mt-1 block truncate text-[14px] text-white/85 group-hover:text-white">{row.v}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-white/55 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-soft" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Formulário */}
        <form onSubmit={onSubmit} noValidate className="relative flex flex-col p-7 md:p-10">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white"
          >
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden="true">
              <path d="M1 1l10 10M11 1 1 11" stroke="currentColor" strokeWidth="1.2" />
            </svg>
          </button>
          <p className="label-mono text-white/50">Message</p>
          {topic ? (
            <p className="mt-4 inline-flex w-fit items-center gap-2 border border-brand/40 bg-brand/[0.06] px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-brand-soft uppercase">
              <span className="h-1 w-1 bg-brand" /> {topic}
            </p>
          ) : null}
          <div className="mt-6 flex flex-1 flex-col gap-4">
            <label className="sr-only" htmlFor="c-name">Name</label>
            <input
              id="c-name"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              className={field}
              required
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "c-name-error" : undefined}
              onInput={clear("name")}
            />
            {errorText("name")}
            <label className="sr-only" htmlFor="c-company">Company</label>
            <input id="c-company" name="company" autoComplete="organization" placeholder="Company" className={field} />
            <label className="sr-only" htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              name="message"
              rows={4}
              placeholder="Tell us what needs to evolve in your business"
              className={`${field} resize-none`}
              required
              aria-invalid={errors.message ? true : undefined}
              aria-describedby={errors.message ? "c-message-error" : undefined}
              onInput={clear("message")}
            />
            {errorText("message")}
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <button
              type="submit"
              value="whatsapp"
              className="group flex h-12 items-center justify-between gap-3 bg-white px-4 text-[14px] font-medium whitespace-nowrap text-ink transition-colors hover:bg-brand"
            >
              Send via WhatsApp
              <ArrowUpRight />
            </button>
            <button
              type="submit"
              value="email"
              className="group flex h-12 items-center justify-between gap-3 border border-white/20 px-4 text-[14px] whitespace-nowrap text-white transition-colors hover:border-white/60"
            >
              Send via email
              <ArrowUpRight />
            </button>
          </div>
          <p className="mt-4 font-mono text-[9px] leading-relaxed tracking-[0.14em] text-white/55 uppercase">
            Nothing is sent by this website: your message opens ready to go in WhatsApp or your email app.
          </p>
        </form>
      </div>
    </dialog>
  );
}
