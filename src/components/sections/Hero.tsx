import type { CSSProperties } from "react";
import { hero } from "@/content/site";
import { ArrowUpRight } from "../ui";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Hero() {
  return (
    <section
      id="home"
      data-silk
      aria-label="Introduction"
      className="relative z-10 flex min-h-svh flex-col overflow-hidden"
    >
      {/* Grade de linhas finas */}
      <div aria-hidden="true" className="intro-fade-in pointer-events-none absolute inset-0" style={d(600)}>
        <div className="container-x flex h-full justify-between">
          {Array.from({ length: 13 }).map((_, i) => (
            <span key={i} className={`h-full w-px bg-white/[0.045] ${i % 2 ? "hidden md:block" : ""}`} />
          ))}
        </div>
        <span className="absolute inset-x-0 top-[25%] h-px bg-white/[0.04]" />
        <span className="absolute inset-x-0 top-[75%] h-px bg-white/[0.04]" />
      </div>

      <div className="container-x relative flex flex-1 flex-col justify-center pt-32 pb-12 md:pt-36">
        <p className="intro-fade flex items-center gap-3 label-mono text-white/55" style={d(100)}>
          <span className="h-px w-8 bg-brand" aria-hidden="true" />
          {hero.eyebrow}
        </p>

        <h1 className="mt-7 text-[clamp(2.7rem,8.6vw,9.6rem)] leading-[0.86] tracking-[-0.045em] uppercase">
          <span className="clip-line">
            <span className="intro-rise font-thin" style={d(180)}>
              {hero.lineThin}
            </span>
          </span>
          <span className="clip-line">
            <span className="intro-rise font-bold" style={d(300)}>
              {hero.lineBold.replace(/\.$/, "")}
              <span className="text-brand">.</span>
            </span>
          </span>
        </h1>

        <p
          className="intro-fade mt-10 max-w-[58ch] font-mono text-[11.5px] leading-[1.75] tracking-[0.08em] text-white/62 uppercase md:mt-12 md:text-[13px]"
          style={d(700)}
        >
          {hero.sub}
        </p>

        <div className="intro-fade mt-10 md:mt-12" style={d(850)}>
          <a
            href="#services"
            className="group inline-flex h-12 items-center gap-6 border border-white/25 bg-ink/30 px-7 backdrop-blur-sm transition-colors duration-500 hover:border-white/70 hover:bg-white hover:text-ink"
          >
            <span className="font-mono text-[10.5px] font-medium tracking-[0.26em] uppercase">{hero.cta}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      {/* Números */}
      <div className="container-x relative pb-8">
        <dl className="intro-fade grid grid-cols-2 border-t border-white/10 md:grid-cols-4" style={d(1050)}>
          {hero.stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col gap-2 py-5 pr-4 md:py-7 ${i > 0 ? "md:border-l md:border-white/10 md:pl-6" : ""} ${i % 2 ? "border-l border-white/10 pl-4 md:pl-6" : ""} ${i > 1 ? "border-t border-white/10 md:border-t-0" : ""}`}
            >
              <dt className="order-2 font-mono text-[9.5px] tracking-[0.24em] text-white/50 uppercase">{s.label}</dt>
              <dd className="order-1 text-[clamp(1.5rem,2.6vw,2.4rem)] font-light tracking-tight tabular">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="intro-fade mt-2 hidden items-center justify-end gap-3 md:flex" style={d(1300)}>
          <span className="font-mono text-[9px] tracking-[0.3em] text-white/55 uppercase">Scroll to explore</span>
          <span className="relative h-8 w-px overflow-hidden bg-white/10" aria-hidden="true">
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_var(--ease-in-out-quart)_infinite] bg-white/70" />
          </span>
        </div>
      </div>
    </section>
  );
}
