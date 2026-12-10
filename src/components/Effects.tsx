"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { setLenis } from "@/lib/events";
import { sound } from "@/lib/sound";

/**
 * Efeitos globais da página:
 *  - scroll suave (Lenis) sincronizado com o ScrollTrigger;
 *  - revelação de elementos `[data-reveal]` / `[data-observe]` ao entrar na tela;
 *  - sons de interface por delegação (quando o som está ligado).
 */
export function Effects() {
  // Scroll suave, mas leve: acompanha a roda do mouse de perto e assenta em ~0,3 s.
  // (Antes cada giro da roda virava uma animação de 1,15 s e a página parecia pesada.)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      lerp: 0.15,
      anchors: true,
      autoRaf: false,
    });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Recalcula as posições quando as fontes terminam de carregar
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Revelação ao entrar na tela
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(
      "[data-reveal],[data-observe]",
    );
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-inview", ""));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-inview", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Sons de interface
  useEffect(() => {
    sound.restore();
    let last: Element | null = null;
    const interactive = "a,button,[data-sound]";
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const el = (e.target as Element).closest(interactive);
      if (el && el !== last) sound.hover();
      last = el;
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest(interactive)) sound.click();
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  return null;
}
