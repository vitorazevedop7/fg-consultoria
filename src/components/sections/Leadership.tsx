"use client";

import { contact, leadership } from "@/content/site";
import { asset } from "@/lib/asset";
import { openContact } from "@/lib/events";
import { ArrowUpRight, SectionLabel, SplitHeading } from "../ui";

// quadro ocupa a largura toda no celular e 5/12 do container (máx. 1600px) no desktop
const photoSizes = "(min-width: 768px) min(38vw, 620px), calc(100vw - 2rem)";
const srcSet = (ext: string) =>
  [480, 768].map((w) => `${asset(`${leadership.photo}-${w}.${ext}`)} ${w}w`).join(", ");

function Corners() {
  const c = "absolute h-3 w-3 border-white/60";
  return (
    <span aria-hidden="true">
      <span className={`${c} -top-px -left-px border-t border-l`} />
      <span className={`${c} -top-px -right-px border-t border-r`} />
      <span className={`${c} -bottom-px -left-px border-b border-l`} />
      <span className={`${c} -right-px -bottom-px border-r border-b`} />
    </span>
  );
}

export function Leadership() {
  return (
    <section id="leadership" aria-label={leadership.label} className="relative z-10 border-t border-white/[0.06] bg-ink py-24 md:py-40">
      <div className="container-x">
        <SectionLabel n="06">{leadership.label}</SectionLabel>

        <div className="mt-12 grid gap-12 md:mt-16 md:grid-cols-12 md:gap-10">
          {/* Foto */}
          <figure data-reveal className="md:col-span-5">
            <div className="group relative aspect-[4/5] border border-white/10 p-2">
              <Corners />
              <div className="relative h-full w-full overflow-hidden bg-white/[0.03]">
                <picture>
                  <source type="image/avif" srcSet={srcSet("avif")} sizes={photoSizes} />
                  <source type="image/webp" srcSet={srcSet("webp")} sizes={photoSizes} />
                  <img
                    src={asset(`${leadership.photo}-768.jpg`)}
                    srcSet={srcSet("jpg")}
                    sizes={photoSizes}
                    alt={`${contact.person}, ${leadership.role} at FG Consultoria`}
                    loading="lazy"
                    decoding="async"
                    width={768}
                    height={960}
                    className="h-full w-full scale-[1.03] object-cover object-[50%_30%] transition-transform duration-[1400ms] ease-[var(--ease-out-expo)] group-hover:scale-100"
                  />
                </picture>
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              </div>
            </div>
            <figcaption className="mt-4 flex items-center justify-between font-mono text-[9.5px] tracking-[0.24em] text-white/55 uppercase">
              <span>Fig. 01</span>
              <span>{contact.person}</span>
            </figcaption>
          </figure>

          {/* Texto */}
          <div className="flex flex-col md:col-span-6 md:col-start-7">
            <SplitHeading
              as="h3"
              thin={leadership.firstName}
              bold={leadership.lastName}
              className="text-[clamp(2.6rem,5.6vw,5.6rem)]"
            />
            <p data-reveal className="mt-6 flex items-center gap-3 font-mono text-[10.5px] tracking-[0.24em] text-white/70 uppercase">
              <span className="h-1.5 w-1.5 bg-brand" aria-hidden="true" />
              {leadership.role}
            </p>
            <p data-reveal className="mt-8 text-[16px] leading-[1.75] text-white/68 md:text-[17px]">
              {leadership.bio}
            </p>

            <div data-reveal className="mt-12">
              <h4 className="label-mono text-white/55">{leadership.educationLabel}</h4>
              <ul className="mt-4 border-t border-white/10">
                {leadership.education.map((e) => (
                  <li
                    key={`${e.school}-${e.course}`}
                    className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] gap-4 border-b border-white/10 py-3.5 transition-colors duration-300 hover:bg-white/[0.02]"
                  >
                    <span className="font-mono text-[10px] leading-[1.6] tracking-[0.16em] text-white/55 uppercase">{e.school}</span>
                    <span className="text-[14px] leading-snug text-white/85">{e.course}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal className="mt-10 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openContact()}
                className="group inline-flex h-12 items-center gap-4 bg-white px-6 text-[14px] font-medium text-ink transition-colors hover:bg-brand"
              >
                Talk to {contact.person.split(" ")[0]}
                <ArrowUpRight />
              </button>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-12 items-center gap-4 border border-white/20 px-6 font-mono text-[10.5px] tracking-[0.22em] text-white/80 uppercase transition-colors hover:border-white/60 hover:text-white"
              >
                LinkedIn
                <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
