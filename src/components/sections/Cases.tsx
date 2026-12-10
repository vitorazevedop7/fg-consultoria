import type { CSSProperties } from "react";
import { cases } from "@/content/site";
import { ArrowUpRight, SectionLabel, SplitHeading } from "../ui";

const delay = (i: number) => ({ "--reveal-delay": `${i * 80}ms` }) as CSSProperties;
const external = { target: "_blank", rel: "noreferrer" } as const;

/** Número do resultado: "de → para", com o "para" em destaque. */
function Value({ from, to }: { from?: string; to: string }) {
  return (
    <p className="text-[clamp(2.2rem,3.6vw,3.6rem)] leading-none font-light tracking-[-0.04em] whitespace-nowrap tabular">
      {from && (
        <>
          <span className="text-white/50">{from}</span>
          <span aria-hidden="true" className="mx-[0.18em] text-brand">
            →
          </span>
          <span className="sr-only"> to </span>
        </>
      )}
      <span className="text-white">{to}</span>
    </p>
  );
}

/**
 * Projetos e resultados (pedido do cliente: mais atenção aos projetos). Seis resultados em
 * destaque com o número que importa, os demais agrupados por área e os projetos de software da
 * FG Tech & Strategy Group, com links para a lista completa em fgtechgroup.com.
 */
export function Cases() {
  const sw = cases.software;
  return (
    <section
      id="cases"
      aria-label={`${cases.titleThin} ${cases.titleBold}`}
      className="relative z-10 border-t border-white/[0.06] bg-ink py-24 md:py-40"
    >
      <div className="container-x">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <SectionLabel n="05">{cases.label}</SectionLabel>
            <SplitHeading thin={cases.titleThin} bold={cases.titleBold} className="mt-6 text-[clamp(2.2rem,5.2vw,5.4rem)]" />
          </div>
          <p data-reveal className="max-w-[38ch] text-[15px] leading-relaxed text-white/60 md:col-span-4 md:justify-self-end">
            {cases.intro}
          </p>
        </div>

        {/* Destaques: o número primeiro */}
        <ol className="mt-16 grid gap-4 md:mt-24 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
          {cases.featured.map((c, i) => (
            <li
              key={c.title}
              data-reveal
              style={delay(i % 3)}
              className="group relative flex flex-col gap-10 border border-white/10 bg-white/[0.02] p-6 transition-colors duration-700 hover:border-white/30 md:min-h-[360px] md:p-8"
            >
              <span
                aria-hidden="true"
                className="absolute top-[-1px] left-0 h-px w-full origin-left scale-x-0 bg-brand transition-transform duration-1000 ease-[var(--ease-out-expo)] group-hover:scale-x-100"
              />
              <div className="flex items-start justify-between gap-6 font-mono text-[10px] tracking-[0.22em] text-white/55 uppercase">
                <span className="tabular">{String(i + 1).padStart(2, "0")}</span>
                <span>{c.area}</span>
              </div>
              <div>
                <Value {...c.value} />
                <p className="mt-4 font-mono text-[10.5px] leading-relaxed tracking-[0.14em] text-brand-200 uppercase">
                  {c.metric}
                </p>
              </div>
              {/* número alinhado entre os cards da linha; o texto vai para o pé */}
              <div className="mt-auto border-t border-white/[0.08] pt-5">
                <h3 className="text-[17px] leading-snug font-medium tracking-[-0.01em] text-white">{c.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-white/60">{c.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {/* Os demais resultados, por área */}
        <div className="mt-20 grid gap-10 md:mt-28 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <h3 data-reveal className="text-[clamp(1.6rem,2.4vw,2.3rem)] leading-[1.08] font-light tracking-[-0.03em]">
              {cases.moreTitle}
            </h3>
            <p data-reveal className="mt-4 max-w-[34ch] text-[13px] leading-relaxed text-white/55">
              {cases.note}
            </p>
            <a
              href={cases.allResults.href}
              {...external}
              className="mt-6 inline-flex min-h-10 items-center gap-2 font-mono text-[10.5px] tracking-[0.22em] text-white/70 uppercase transition-colors hover:text-brand-soft"
            >
              {cases.allResults.label}
              <ArrowUpRight />
              <span className="sr-only">(fgtechgroup.com, opens in a new tab)</span>
            </a>
          </div>
          <div className="md:col-span-8">
            {cases.more.map((g) => (
              <div key={g.area} data-reveal className="border-t border-white/10 py-6 first:border-t-0 first:pt-0 md:first:border-t md:first:pt-6">
                <h4 className="font-mono text-[10px] tracking-[0.24em] text-white/55 uppercase">{g.area}</h4>
                <ul className="mt-3">
                  {g.items.map((item) => (
                    <li
                      key={item.title}
                      className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                    >
                      <span className="text-[15px] leading-snug text-white/80">{item.title}</span>
                      {item.result && (
                        <span className="shrink-0 font-mono text-[11px] tracking-[0.1em] text-brand-200 tabular sm:text-right">
                          {item.result}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Software: a ponte para a FG Tech & Strategy Group */}
        <div className="mt-24 border-t border-white/10 pt-16 md:mt-32 md:pt-20">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="label-mono text-white/55">{sw.label}</p>
              <h3 className="mt-5 text-[clamp(1.9rem,3.6vw,3.6rem)] leading-[1] tracking-[-0.035em]">
                <span className="block font-thin">{sw.titleThin}</span>
                <span className="block font-bold">{sw.titleBold}</span>
              </h3>
            </div>
            <div className="md:col-span-5 md:justify-self-end">
              <p data-reveal className="max-w-[40ch] text-[15px] leading-relaxed text-white/60">
                {sw.text}
              </p>
            </div>
          </div>

          <ul className="mt-12 grid border-t border-l border-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {sw.items.map((p, i) => (
              <li key={p.href} data-reveal style={delay(i % 3)} className="border-r border-b border-white/10">
                <a
                  href={p.href}
                  {...external}
                  className="group flex h-full flex-col justify-between gap-8 p-6 transition-colors duration-500 hover:bg-white/[0.03] md:p-7"
                >
                  <span className="flex items-start justify-between gap-6">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-white/55 tabular">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-white/50 transition-[color,transform] duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-soft" />
                  </span>
                  <div>
                    <h4 className="text-[18px] leading-snug font-medium tracking-[-0.01em] text-white">{p.title}</h4>
                    <p className="mt-2 text-[14px] leading-relaxed text-white/60">{p.text}</p>
                    <span className="sr-only">(fgtechgroup.com, opens in a new tab)</span>
                  </div>
                </a>
              </li>
            ))}
          </ul>

          <a
            href={sw.cta.href}
            {...external}
            className="mt-10 inline-flex h-12 items-center gap-4 border border-white/20 px-6 font-mono text-[10.5px] tracking-[0.22em] text-white/80 uppercase transition-colors hover:border-white/60 hover:text-white"
          >
            {sw.cta.label}
            <ArrowUpRight />
            <span className="sr-only">(fgtechgroup.com, opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
