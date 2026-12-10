"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { MARK_DRAW_SECONDS } from "@/lib/drawMark";
import { INTRO_KEY } from "@/lib/intro";
import { Mark } from "./ui";

type IntroWindow = Window & { __fgIntro?: number; __fgTook?: number };

/**
 * Abertura: cortina marinho e o símbolo FG se desenhando no centro com a frase embaixo — tudo em
 * CSS, desde o primeiro paint, enquanto o site carrega. Quando o JavaScript fica pronto, este
 * componente faz a passagem: a frase sai, o símbolo voa até o lugar dele no cabeçalho, a cortina
 * some e o hero entra. No fim o símbolo do palco e o do cabeçalho trocam no mesmo quadro.
 *
 * Pedido do cliente (nada de esperar animação): a rolagem nunca trava,
 * qualquer toque/tecla/rolagem acelera o fim (ou, antes do JavaScript, tira a abertura da frente),
 * o total é ~1,9 s e o hero começa a entrar enquanto a cortina ainda some.
 */
export function BrandIntro({ line }: { line: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const w = window as IntroWindow;
    const stage = stageRef.current;
    const box = markRef.current;
    const svg = box?.querySelector("svg");
    const curtain = stage?.querySelector<HTMLElement>("[data-curtain]");
    const lineEl = stage?.querySelector<HTMLElement>("[data-stage-line]");
    const target = document.querySelector<SVGSVGElement>("header [data-brand-mark] svg");
    const word = document.querySelector<HTMLElement>("header [data-brand-word]");
    if (html.dataset.intro !== "play" || !stage || !box || !svg || !curtain || !lineEl || !target) return;

    // o JavaScript assumiu: daqui em diante interações aceleram a passagem em vez de cortá-la
    w.__fgTook = 1;
    window.clearTimeout(w.__fgIntro);

    let done = false;
    let cap = 0;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(cap);
      off();
      if (word) gsap.set(word, { autoAlpha: 0, y: 6 });
      delete html.dataset.intro; // some o palco e aparece o símbolo do cabeçalho, no mesmo quadro
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {}
      if (word) gsap.to(word, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out", clearProps: "all" });
    };

    // voo: a cada quadro relê onde está o símbolo do cabeçalho (ele muda se a barra encolher)
    const fly = { p: 0 };
    let from: DOMRect | null = null;
    const place = () => {
      if (!from) return;
      const to = target.getBoundingClientRect();
      const p = fly.p;
      const scale = 1 + (to.height / from.height - 1) * p;
      const x = (to.left + to.width / 2 - (from.left + from.width / 2)) * p;
      const y = (to.top + to.height / 2 - (from.top + from.height / 2)) * p;
      box.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    };

    const tl = gsap.timeline({ paused: true, onComplete: finish });
    const hurry = () => {
      if (tl.progress() >= 1) return;
      tl.timeScale(6);
      stage.getAnimations?.({ subtree: true }).forEach((a) => (a.playbackRate = 6));
    };
    const kinds = ["pointerdown", "keydown", "wheel", "touchstart"] as const;
    kinds.forEach((k) => window.addEventListener(k, hurry, { passive: true, once: true }));
    function off() {
      kinds.forEach((k) => window.removeEventListener(k, hurry));
    }

    // espera um quadro pintado (o efeito pode rodar antes do primeiro paint) e então mede quanto
    // do desenho CSS já passou: a passagem começa quando ele termina, ou na hora se já terminou
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const draw = svg.querySelector(".mark-trace")?.getAnimations?.()[0];
        const elapsed = typeof draw?.currentTime === "number" ? draw.currentTime / 1000 : MARK_DRAW_SECONDS;
        const h = Math.max(0, MARK_DRAW_SECONDS - elapsed);
        tl.call(() => void (lineEl.style.animation = "none"), undefined, h)
          .fromTo(lineEl, { yPercent: 0, y: 0 }, { yPercent: -105, duration: 0.25, ease: "power2.in" }, h)
          .to(
            fly,
            {
              p: 1,
              duration: 0.65,
              ease: "power3.inOut",
              onStart: () => {
                from = box.getBoundingClientRect();
              },
              onUpdate: place,
            },
            h + 0.05,
          )
          .call(() => void (html.dataset.intro = "lift"), undefined, h + 0.25)
          .to(curtain, { opacity: 0, duration: 0.45, ease: "power2.inOut" }, h + 0.25);
        // JavaScript atrasado (rede lenta): a passagem corre mais rápido para não segurar ninguém
        if (performance.now() > 2500 && tl.timeScale() < 2.5) tl.timeScale(2.5);
        stage.dataset.running = "";
        tl.play();
        // garantia de relógio: com a máquina travada o GSAP desacelera (quadros atrasados contam
        // como curtos), então a passagem é encerrada de qualquer jeito em 3 s
        cap = window.setTimeout(() => tl.progress(1), 3000);
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(cap);
      off();
      tl.kill();
      box.style.transform = "";
      lineEl.style.animation = "";
      gsap.set([lineEl, curtain], { clearProps: "all" });
      delete stage.dataset.running;
      w.__fgTook = 0;
      // desmontou no meio (no dev, o React monta duas vezes): se ninguém retomar, libera a página
      if (!done) w.__fgIntro = window.setTimeout(() => delete html.dataset.intro, 100);
    };
  }, []);

  return (
    <div ref={stageRef} className="brand-stage" aria-hidden="true">
      <div className="brand-curtain" data-curtain />
      <div ref={markRef} className="brand-stage-mark">
        <Mark trace className="mark-drawing h-full w-full text-white" />
      </div>
      <p className="brand-stage-text font-mono text-[10.5px] tracking-[0.34em] text-white/70 uppercase md:text-[12px]">
        <span data-stage-line className="block">
          {line}
        </span>
      </p>
    </div>
  );
}
