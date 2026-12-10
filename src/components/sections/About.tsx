"use client";

import { useEffect, useRef } from "react";
import { about } from "@/content/site";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { SectionLabel, SplitHeading } from "../ui";

export function About() {
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = numRef.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.style.setProperty("--fill", "100");
      return;
    }
    // o "30" enche de baixo para cima enquanto entra na tela e já está cheio
    // quando aparece inteiro (fundo do número a 80% da altura da janela)
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 95%",
      end: "bottom 80%",
      onUpdate: (self) => el.style.setProperty("--fill", String(Math.round(self.progress * 100))),
    });
    return () => st.kill();
  }, []);

  return (
    <section id="about" aria-label={about.label} className="relative z-10 bg-ink py-24 md:py-40">
      <div className="container-x">
        <SectionLabel n="02">{about.label}</SectionLabel>

        <div className="mt-8 grid gap-12 md:grid-cols-12">
          <SplitHeading
            thin={about.titleThin}
            bold={about.titleBold}
            className="text-[clamp(2rem,4.6vw,4.6rem)] md:col-span-8"
          />
        </div>

        <div className="mt-14 grid items-end gap-12 md:mt-20 md:grid-cols-12">
          {/* Número grande que enche com o scroll */}
          <div className="relative md:col-span-6" aria-hidden="true">
            <span
              ref={numRef}
              className="relative inline-block pr-[0.22em] text-[clamp(11rem,30vw,27rem)] leading-[0.78] font-bold tracking-[-0.07em]"
              style={{ ["--fill" as string]: 0 }}
            >
              <span className="text-outline block">30</span>
              <span
                className="absolute inset-0 block text-white"
                style={{
                  WebkitMaskImage:
                    "linear-gradient(0deg, #000 calc(var(--fill) * 1%), transparent calc(var(--fill) * 1% + 1%))",
                  maskImage:
                    "linear-gradient(0deg, #000 calc(var(--fill) * 1%), transparent calc(var(--fill) * 1% + 1%))",
                }}
              >
                30
              </span>
              <span className="absolute top-[0.02em] right-0 text-[0.3em] leading-none font-thin text-brand">+</span>
            </span>
            <span className="mt-4 flex items-center gap-3 font-mono text-[10px] tracking-[0.3em] text-white/50 uppercase">
              <span className="h-px w-8 bg-white/30" />
              {about.yearsLabel}
            </span>
          </div>

          <div className="md:col-span-5 md:col-start-8">
            <div className="space-y-5">
              {about.paragraphs.map((p, i) => (
                <p
                  key={i}
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${i * 90}ms` }}
                  className={i === 0 ? "text-[17px] leading-relaxed text-white/85 md:text-[19px]" : "text-[15px] leading-relaxed text-white/55"}
                >
                  {p}
                </p>
              ))}
            </div>
            <ul data-reveal className="mt-10 grid grid-cols-2 border-t border-white/10">
              {about.pillars.map((p, i) => (
                <li
                  key={p}
                  className={`flex items-center gap-3 border-b border-white/10 py-4 font-mono text-[10px] tracking-[0.22em] text-white/70 uppercase ${i % 2 ? "border-l pl-5" : ""}`}
                >
                  <span className="h-1 w-1 bg-brand" aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
