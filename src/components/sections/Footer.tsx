"use client";

import { useEffect, useRef } from "react";
import { closing, contact, footer, group, nav, services } from "@/content/site";
import { drawMark } from "@/lib/drawMark";
import { gotoService, openContact, scrollToY } from "@/lib/events";
import { prefersReducedMotion } from "@/lib/gsap";
import { ArrowUpRight, Logo } from "../ui";

const linkCls =
  "group inline-flex min-h-6 items-center gap-2.5 text-[12.5px] font-semibold tracking-[0.2em] text-white/70 uppercase transition-colors hover:text-white";

function Arrow() {
  return (
    <ArrowUpRight className="h-3 w-3 text-white/55 transition-all duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-soft" />
  );
}

/** O símbolo do rodapé se desenha uma vez, quando um quarto dele entra na tela. */
function useDrawOnView() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const svg = ref.current?.querySelector<SVGSVGElement>("[data-brand-mark] svg");
    if (!svg || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        drawMark(svg);
      },
      { threshold: 0.25 },
    );
    io.observe(svg);
    return () => io.disconnect();
  }, []);
  return ref;
}

export function Footer() {
  const logoRef = useDrawOnView();
  return (
    <footer id="contact" data-silk className="relative z-10">
      {/* Chamada final, sobre o fundo de seda */}
      <section aria-label={`${closing.lineThin} ${closing.lineBold}`} className="relative">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink via-transparent to-ink/60" />
        <div className="container-x relative grid gap-12 py-32 md:grid-cols-12 md:items-center md:py-48">
          <h2 data-observe className="text-[clamp(2.7rem,6.6vw,6.6rem)] leading-[0.98] tracking-[-0.045em] md:col-span-8">
            <span className="line-mask">
              <span className="font-light">{closing.lineThin}</span>
            </span>
            <span className="line-mask">
              <span className="font-bold" style={{ transitionDelay: "110ms" }}>
                {closing.lineBold}
              </span>
            </span>
          </h2>
          <div data-reveal className="md:col-span-4">
            <p className="max-w-[34ch] text-[16px] leading-relaxed text-white/70">{closing.text}</p>
            <button
              type="button"
              onClick={() => openContact()}
              className="group mt-8 flex h-[72px] w-full max-w-[360px] items-stretch border border-white/30 bg-ink/40 backdrop-blur-sm transition-colors duration-500 hover:border-white"
            >
              <span className="flex flex-1 items-center px-6 text-[16px] font-medium">{closing.cta}</span>
              <span className="flex w-[72px] items-center justify-center bg-white text-ink transition-colors duration-500 group-hover:bg-brand">
                <ArrowUpRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Colunas do rodapé */}
      <div className="relative bg-gradient-to-b from-ink/40 to-ink backdrop-blur-[2px]">
        <div className="container-x">
          <div className="grid border-t border-white/10 sm:grid-cols-2 lg:grid-cols-[1fr_0.8fr_1.4fr_1fr]">
            <div className="py-10 pr-6 lg:py-12">
              <p className="label-mono text-white/55">01 / Services</p>
              <ul className="mt-7 space-y-4">
                {services.items.map((s) => (
                  <li key={s.id}>
                    <a
                      href="#services"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        gotoService(s.id);
                      }}
                      className={linkCls}
                    >
                      {s.short}
                      <Arrow />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-white/10 py-10 sm:border-l sm:pl-8 lg:py-12">
              <p className="label-mono text-white/55">02 / Company</p>
              <ul className="mt-7 space-y-4">
                {nav.filter((l) => !l.hasMenu).map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className={linkCls}>
                      {l.label}
                      <Arrow />
                    </a>
                  </li>
                ))}
                <li>
                  <a href={contact.linkedin} target="_blank" rel="noreferrer" className={linkCls}>
                    LinkedIn
                    <Arrow />
                  </a>
                </li>
                <li>
                  {/* nome curto, como no menu: o completo quebrava a linha na coluna estreita */}
                  <a href={group.href} target="_blank" rel="noreferrer" className={linkCls} title={group.name}>
                    {group.short}
                    <Arrow />
                  </a>
                </li>
              </ul>
            </div>

            <div className="border-t border-white/10 py-10 sm:border-t lg:border-t-0 lg:border-l lg:px-8 lg:py-12">
              <p className="label-mono text-white/55">03 / FG Consultoria</p>
              <div ref={logoRef} className="mt-7">
                <Logo />
              </div>
              <p className="mt-6 text-[22px] tracking-tight">
                Strategic <span className="font-semibold">management.</span>
              </p>
              <p className="mt-4 max-w-[40ch] text-[14.5px] leading-relaxed text-white/58">
                {footer.tagline}
              </p>
            </div>

            <div className="border-t border-white/10 py-10 sm:border-l sm:pl-8 lg:border-t-0 lg:py-12">
              <p className="label-mono text-white/55">04 / Contact</p>
              <ul className="mt-7 space-y-5">
                <li>
                  <span className="block font-mono text-[9px] tracking-[0.26em] text-white/55 uppercase">WhatsApp</span>
                  <a href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-6 items-center text-[14px] text-white/85 hover:text-brand-soft">
                    {contact.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <span className="block font-mono text-[9px] tracking-[0.26em] text-white/55 uppercase">Email</span>
                  <a href={`mailto:${contact.email}`} className="mt-1 inline-flex min-h-6 items-center text-[14px] break-all text-white/85 hover:text-brand-soft">
                    {contact.email}
                  </a>
                </li>
                <li>
                  <span className="block font-mono text-[9px] tracking-[0.26em] text-white/55 uppercase">Managing Partner</span>
                  <span className="mt-1 inline-block text-[14px] text-white/85">{contact.person}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-4 border-t border-white/10 py-6 font-mono text-[9.5px] tracking-[0.24em] text-white/55 uppercase sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} FG Consultoria · {footer.rights}</span>
            <button type="button" onClick={() => scrollToY(0)} className="group inline-flex min-h-6 items-center gap-2 uppercase hover:text-white">
              Back to top
              <ArrowUpRight className="h-3 w-3 -rotate-45 transition-transform duration-500 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
