"use client";

import { useEffect, useRef } from "react";
import { manifesto } from "@/content/site";
import { ScrollTrigger, gsap } from "@/lib/gsap";

type Unit = { word: string; key?: number; i: number };

// Quebra o texto em palavras; palavras-chave guardam o índice da chave.
const units: Unit[] = [];
for (const part of manifesto.parts) {
  for (const word of part.text.split(" ").filter(Boolean)) {
    units.push({ word, key: part.key, i: units.length });
  }
}
const total = units.length;

// Janela de preenchimento (0..1 do progresso) de cada palavra-chave
const keySpans = manifesto.keywords.map((_, k) => {
  const idx = units.filter((u) => u.key === k).map((u) => u.i);
  const a = idx[0] / total;
  const b = (idx[idx.length - 1] + 1) / total;
  return { a, b };
});

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function Manifesto() {
  const textRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const indexRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const text = textRef.current;
    if (!text) return;

    const apply = (p: number) => {
      // passa um pouco de 1 para a última palavra-chave terminar de preencher no fim
      const q = p * 1.08;
      for (const u of units) {
        const el = wordRefs.current[u.i];
        if (!el) continue;
        const at = u.i / total;
        if (u.key === undefined) {
          el.style.opacity = String(0.2 + 0.55 * smooth(at - 0.06, at + 0.02, q));
        } else {
          const { a, b } = keySpans[u.key];
          // cada palavra da chave preenche da esquerda para a direita
          const local = smooth(a - 0.02, b + 0.04, q);
          el.style.setProperty("--ink", String(Math.round(local * 125 - 10)));
        }
      }
      manifesto.keywords.forEach((_, k) => {
        const li = indexRefs.current[k];
        if (li) li.dataset.active = q > keySpans[k].b ? "true" : "false";
      });
    };

    // A seção não prende mais a página: o texto se preenche enquanto sobe na tela,
    // no ritmo do scroll, e termina antes de chegar ao meio. Quem rola rápido nunca
    // espera a animação; quem para para ler já encontra o texto inteiro.
    const mm = gsap.matchMedia();
    mm.add(
      // a chave "all" faz a função rodar mesmo quando nenhuma das outras condições bate
      { all: "all", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        if ((ctx.conditions as Record<string, boolean>).reduce) {
          apply(1);
          return;
        }
        const st = ScrollTrigger.create({
          trigger: text,
          start: "top 88%",
          end: "bottom 62%",
          onRefresh: (self) => apply(self.progress),
          onUpdate: (self) => apply(self.progress),
        });
        apply(st.progress);
      },
    );
    return () => mm.revert();
  }, []);

  return (
    <section
      id="manifesto"
      data-silk
      aria-label="Manifesto"
      className="relative z-10"
    >
      {/* véu para baixar o contraste do fundo atrás do texto */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-ink/35 to-ink" />
      <div className="relative flex min-h-[80svh] flex-col justify-center py-28 md:py-40">
        <div className="container-x">
          <div className="flex items-center justify-between gap-8">
            <div data-observe className="flex flex-1 items-center gap-4">
              <span className="label-mono text-white/55">{manifesto.label}</span>
              <span className="relative h-px max-w-[280px] flex-1 bg-white/10" aria-hidden="true">
                <span data-rule className="absolute inset-0 bg-white/40" />
              </span>
            </div>
            <ol className="hidden items-center gap-7 lg:flex" aria-hidden="true">
              {manifesto.keywords.map((k, i) => (
                <li
                  key={k}
                  ref={(el) => {
                    indexRefs.current[i] = el;
                  }}
                  data-active="false"
                  className="group flex items-center gap-3 font-mono text-[9.5px] tracking-[0.26em] uppercase transition-colors duration-500 data-[active=false]:text-white/50 data-[active=true]:text-white"
                >
                  <span className="h-px w-5 bg-current transition-transform duration-700 group-data-[active=false]:scale-x-0" />
                  {k}
                </li>
              ))}
            </ol>
          </div>

          <p ref={textRef} className="mt-10 text-[clamp(1.85rem,4.7vw,4.9rem)] leading-[1.02] tracking-[-0.035em] uppercase md:mt-14">
            {units.map((u) =>
              u.key === undefined ? (
                <span
                  key={u.i}
                  ref={(el) => {
                    wordRefs.current[u.i] = el;
                  }}
                  className="font-extralight transition-opacity duration-300"
                  style={{ opacity: 0.75 }}
                >
                  {u.word}{" "}
                </span>
              ) : (
                <span key={u.i}>
                  <span
                    ref={(el) => {
                      wordRefs.current[u.i] = el;
                    }}
                    className="relative inline-block font-bold"
                    style={{ ["--ink" as string]: 115 }}
                  >
                    <span className="text-outline" aria-hidden="true">
                      {u.word}
                    </span>
                    <span
                      className="absolute inset-0 text-white"
                      style={{
                        WebkitMaskImage:
                          "linear-gradient(100deg, #000 calc(var(--ink) * 1%), transparent calc((var(--ink) + 12) * 1%))",
                        maskImage:
                          "linear-gradient(100deg, #000 calc(var(--ink) * 1%), transparent calc((var(--ink) + 12) * 1%))",
                      }}
                    >
                      {u.word}
                    </span>
                  </span>{" "}
                </span>
              ),
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
