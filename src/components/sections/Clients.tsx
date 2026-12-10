import type { CSSProperties } from "react";
import { logoSize } from "@/content/client-logos";
import { clients } from "@/content/site";
import { asset } from "@/lib/asset";
import { SectionLabel, SplitHeading } from "../ui";

type Client = { slug: string; name: string };

function Marquee({ items, duration, reverse }: { items: Client[]; duration: number; reverse?: boolean }) {
  return (
    <div
      className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
      style={
        {
          "--marquee-duration": `${duration}s`,
          "--marquee-direction": reverse ? "reverse" : "normal",
        } as CSSProperties
      }
    >
      <ul className="marquee-track flex w-max">
        {[0, 1].map((copy) =>
          items.map((c) => (
            <li
              key={`${copy}-${c.slug}`}
              aria-hidden={copy === 1 ? true : undefined}
              className="group flex h-[104px] w-[180px] shrink-0 items-center justify-center border-r border-white/[0.07] md:h-[132px] md:w-[230px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset(`/clients/${c.slug}.png`)}
                alt={copy === 0 ? c.name : ""}
                width={logoSize[c.slug]?.[0]}
                height={logoSize[c.slug]?.[1]}
                loading="lazy"
                decoding="async"
                className="h-auto w-auto max-h-[38px] max-w-[118px] object-contain opacity-45 transition-[opacity,transform] duration-500 group-hover:scale-[1.04] group-hover:opacity-100 md:max-h-[46px] md:max-w-[140px]"
              />
            </li>
          )),
        )}
      </ul>
    </div>
  );
}

export function Clients() {
  return (
    <section
      id="clients"
      aria-label={clients.label}
      className="relative z-10 border-t border-white/[0.06] bg-ink py-24 md:py-36"
    >
      <div className="container-x grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8">
          <SectionLabel n="01">{clients.label}</SectionLabel>
          <SplitHeading
            thin={clients.titleThin}
            bold={clients.titleBold}
            className="mt-8 text-[clamp(2.2rem,5.4vw,5.4rem)]"
          />
        </div>
        <p data-reveal className="max-w-[40ch] text-[15px] leading-relaxed text-white/55 md:col-span-4 md:justify-self-end">
          {clients.intro}
        </p>
      </div>

      <div data-reveal className="mt-16 divide-y divide-white/[0.07] border-y border-white/[0.07] md:mt-24">
        <Marquee items={clients.rows[0]} duration={70} />
        <Marquee items={clients.rows[1]} duration={85} reverse />
      </div>
    </section>
  );
}
