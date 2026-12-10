"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { services } from "@/content/site";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { GOTO_SERVICE, openContact, scrollToEl } from "@/lib/events";
import { ArrowUpRight, SectionLabel, SplitHeading } from "../ui";

const inkMask =
  "linear-gradient(100deg, #000 calc(var(--ink) * 1%), transparent calc((var(--ink) + 12) * 1%))";

export function Services() {
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const setInk = (i: number, v: number) =>
      cardRefs.current[i]?.style.setProperty("--ink", String(Math.round(v * 125 - 10)));

    // Grade comum, sem prender a página: cada título se preenche enquanto o card
    // sobe na tela, no ritmo do scroll (antes era um trilho horizontal preso).
    let triggers: ScrollTrigger[] = [];
    if (prefersReducedMotion()) {
      cardRefs.current.forEach((_, i) => setInk(i, 1));
    } else {
      triggers = cardRefs.current.map((card, i) => {
        const title = card?.querySelector("h3") ?? card;
        return ScrollTrigger.create({
          trigger: title,
          start: "top 92%",
          end: "top 60%",
          onRefresh: (self) => setInk(i, self.progress),
          onUpdate: (self) => setInk(i, self.progress),
        });
      });
      triggers.forEach((t, i) => setInk(i, t.progress));
    }

    const onGoto = (e: Event) => {
      const id = (e as CustomEvent<{ id: string }>).detail.id;
      const card = cardRefs.current[services.items.findIndex((s) => s.id === id)];
      if (card) scrollToEl(card);
    };
    document.addEventListener(GOTO_SERVICE, onGoto);

    return () => {
      triggers.forEach((t) => t.kill());
      document.removeEventListener(GOTO_SERVICE, onGoto);
    };
  }, []);

  return (
    <section
      id="services"
      aria-label={services.label}
      className="relative z-10 border-t border-white/[0.06] bg-ink py-24 md:py-40"
    >
      <div className="container-x grid gap-8 md:grid-cols-12 md:items-end">
        <div className="md:col-span-9">
          <SectionLabel n="04">{services.label}</SectionLabel>
          <SplitHeading
            thin={services.titleThin}
            bold={services.titleBold}
            className="mt-6 text-[clamp(2.2rem,4.6vw,4.8rem)]"
          />
        </div>
        <p data-reveal className="max-w-[34ch] text-[15px] leading-relaxed text-white/55 md:col-span-3 md:justify-self-end">
          {services.intro}
        </p>
      </div>

      <div className="container-x mt-12 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {services.items.map((s, i) => (
          <article
            key={s.id}
            id={`service-${s.id}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            style={{ "--ink": 115 } as CSSProperties}
            className="group relative flex flex-col justify-between gap-10 border border-white/10 bg-white/[0.02] p-6 transition-colors duration-700 hover:border-white/35 md:min-h-[400px] md:p-8 lg:p-9"
          >
            <div className="flex items-start justify-between gap-6">
              <span className="font-mono text-[10px] tracking-[0.24em] text-white/50 tabular">
                {String(i + 1).padStart(2, "0")}
              </span>
              <ul className="flex flex-wrap justify-end gap-x-5 gap-y-1">
                {s.tags.map((t) => (
                  <li key={t} className="font-mono text-[9.5px] tracking-[0.16em] text-white/50 uppercase">
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="relative inline-block text-[clamp(1.9rem,2.6vw,2.7rem)] leading-[1.04] font-light tracking-[-0.03em]">
                <span className="text-outline block" aria-hidden="true">
                  {s.title}
                </span>
                <span className="absolute inset-0 block text-white" style={{ WebkitMaskImage: inkMask, maskImage: inkMask }}>
                  {s.title}
                </span>
              </h3>
              <p className="mt-4 max-w-[42ch] text-[15px] leading-relaxed text-white/58">{s.text}</p>
            </div>

            <div className="flex flex-col gap-5 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-[44ch]">
                <span className="block font-mono text-[9px] tracking-[0.26em] text-white/55 uppercase">Typical case</span>
                <span className="mt-1.5 block text-[14px] leading-snug text-white/78">{s.example}</span>
              </p>
              <button
                type="button"
                onClick={() => openContact(s.title)}
                className="inline-flex min-h-6 shrink-0 items-center gap-2 font-mono text-[10px] tracking-[0.22em] text-white/60 uppercase transition-colors duration-500 hover:text-brand-soft"
              >
                Discuss this
                <ArrowUpRight />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
