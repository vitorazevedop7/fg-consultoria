"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { nav, services, contact, hero, group } from "@/content/site";
import { openContact, gotoService, getLenis } from "@/lib/events";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { drawMark } from "@/lib/drawMark";
import { sound } from "@/lib/sound";
import { ArrowUpRight, Logo } from "./ui";

function useSoundEnabled() {
  return useSyncExternalStore(
    (cb) => sound.subscribe(cb),
    () => sound.isEnabled(),
    () => false,
  );
}

function EqBars({ on, className = "" }: { on: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={`relative flex h-3 items-end gap-[3px] border-b border-white/20 ${className}`}>
      {Array.from({ length: 14 }).map((_, i) => (
        <span
          key={i}
          className="w-full origin-bottom bg-white/50"
          style={{
            height: "100%",
            transform: "scaleY(0.12)",
            animation: on ? `eq ${0.6 + ((i * 37) % 7) / 10}s ease-in-out ${(i % 5) * 0.08}s infinite` : "none",
          }}
        />
      ))}
    </span>
  );
}

function SoundToggle() {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      onClick={() => sound.setEnabled(!on)}
      aria-pressed={on}
      // só a partir de 1280 px: entre 1024 e 1279 o menu central encostava nele (no celular fica no menu)
      className="group hidden w-[96px] flex-col gap-1.5 xl:flex"
    >
      <span className="flex w-full items-center justify-between font-mono text-[8px] tracking-[0.3em] uppercase">
        <span className="text-white/70">
          Sound<span className="sr-only"> effects</span>
        </span>
        <span aria-hidden="true" className={on ? "text-brand-soft" : "text-white/55"}>{on ? "On" : "Off"}</span>
      </span>
      <EqBars on={on} className="w-full" />
    </button>
  );
}

/** Versão em linha do botão de som, para o menu do celular (onde o cabeçalho não o mostra). */
function SoundRow() {
  const on = useSoundEnabled();
  return (
    <button
      type="button"
      onClick={() => sound.setEnabled(!on)}
      aria-pressed={on}
      className="flex h-11 w-full items-center gap-5 font-mono text-[10px] tracking-[0.24em] uppercase"
    >
      <span className="text-white/70">
        Sound<span className="sr-only"> effects</span>
      </span>
      <EqBars on={on} className="max-w-[140px] flex-1" />
      <span aria-hidden="true" className={`ml-auto ${on ? "text-brand-soft" : "text-white/55"}`}>{on ? "On" : "Off"}</span>
    </button>
  );
}

const inkMask =
  "linear-gradient(100deg, #000 calc(var(--ink) * 1%), transparent calc((var(--ink) + 12) * 1%))";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLAnchorElement>(null);
  const redrawMark = useRef<() => void>(() => {});
  // com o menu aberto a barra fica compacta: o painel ocupa exatamente o resto da tela
  const compact = scrolled || menuOpen;
  const barH = compact ? 64 : 88;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // o símbolo se redesenha ao passar o cursor no logo (mesma animação da abertura)
  useEffect(() => {
    const link = homeRef.current;
    const svg = link?.querySelector<SVGSVGElement>("[data-brand-mark] svg");
    if (!link || !svg || prefersReducedMotion()) return;
    const redraw = () => {
      if (!document.documentElement.dataset.intro) drawMark(svg); // na abertura o símbolo é do palco
    };
    redrawMark.current = redraw;
    const onEnter = (e: PointerEvent) => e.pointerType !== "touch" && redraw();
    link.addEventListener("pointerenter", onEnter);
    return () => {
      link.removeEventListener("pointerenter", onEnter);
      redrawMark.current = () => {};
      svg.classList.remove("mark-drawing");
    };
  }, []);

  // no toque não há hover: o símbolo se redesenha quando o menu abre
  useEffect(() => {
    if (menuOpen && window.matchMedia("(hover: none)").matches) redrawMark.current();
  }, [menuOpen]);

  // trava o scroll com o menu mobile aberto
  useEffect(() => {
    const lenis = getLenis();
    if (menuOpen) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // ao abrir, os itens se preenchem um a um (contorno → sólido)
  useEffect(() => {
    const items = menuRef.current?.querySelectorAll<HTMLElement>("[data-ink]");
    if (!menuOpen || !items?.length) return;
    if (prefersReducedMotion()) {
      gsap.set(items, { "--ink": 112 });
      return;
    }
    const tween = gsap.fromTo(
      items,
      { "--ink": -12 },
      { "--ink": 112, duration: 0.7, ease: "power2.out", stagger: 0.07, delay: 0.42, overwrite: true },
    );
    return () => {
      tween.kill();
    };
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-700 ${
        scrolled || menuOpen
          ? "border-b border-white/[0.06] bg-ink/80 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <div
        className="mx-auto flex items-center justify-between transition-[height,padding] duration-700 ease-[var(--ease-out-expo)]"
        style={{
          height: `${barH}px`,
          paddingInline: compact ? "var(--gutter)" : "max(var(--gutter), 6vw)",
        }}
      >
        <a ref={homeRef} href="#home" className="group relative z-10">
          <Logo compact />
          <span className="sr-only">, back to top</span>
        </a>

        {/* entre 768 e 1023 px o menu ocupa o espaço livre entre logo e botão; acima disso fica centralizado */}
        <nav
          aria-label="Main"
          className="hidden flex-1 justify-center md:flex lg:absolute lg:left-1/2 lg:flex-none lg:-translate-x-1/2"
        >
          <ul className="flex items-center gap-5 text-[14px] text-white/80 lg:gap-7">
            {nav.map((item) =>
              item.hasMenu ? (
                <li key={item.href} className="group relative">
                  <a
                    href={item.href}
                    className="flex items-center gap-1.5 py-3 transition-colors hover:text-white"
                    aria-haspopup="true"
                  >
                    {item.label}
                    <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 transition-transform duration-300 group-hover:rotate-180" aria-hidden="true">
                      <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                  </a>
                  {/* no tablet o menu fica mais à esquerda: o painel abre a partir do item para não sair da tela */}
                  <div className="invisible absolute top-full -left-3 w-[440px] translate-y-2 pt-3 lg:left-1/2 lg:-translate-x-1/2 opacity-0 transition-all duration-300 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    <ul className="border border-white/10 bg-ink/95 p-2 backdrop-blur-xl">
                      {services.items.map((s, i) => (
                        <li key={s.id}>
                          <a
                            href="#services"
                            onClick={(e) => {
                              // o Lenis trata âncoras no window; aqui o destino é um card do trilho
                              e.preventDefault();
                              e.stopPropagation();
                              e.currentTarget.blur();
                              gotoService(s.id);
                            }}
                            className="group/item flex items-baseline gap-4 px-4 py-3 transition-colors hover:bg-white/[0.04]"
                          >
                            <span className="font-mono text-[10px] tracking-[0.2em] text-white/55 tabular group-hover/item:text-brand-soft">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="flex-1">
                              <span className="block text-[14px] text-white">{s.title}</span>
                              <span className="mt-0.5 block text-[12px] leading-snug text-white/50">{s.text}</span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={item.href}>
                  <a href={item.href} className="py-3 transition-colors hover:text-white">
                    {item.label}
                  </a>
                </li>
              ),
            )}
            {/* fora do site, separado das seções por um fio. Só cabe com folga a partir de 1360 px (no
                topo, com a margem larga, encostaria no som); abaixo disso fica nos projetos e no rodapé */}
            <li className="hidden border-l border-white/15 pl-7 min-[1360px]:block">
              <a
                href={group.href}
                target="_blank"
                rel="noreferrer"
                className="group/ext inline-flex items-center gap-1.5 py-3 whitespace-nowrap transition-colors hover:text-white"
              >
                {group.short}
                <ArrowUpRight className="h-3 w-3 text-white/50 transition-[color,transform] duration-500 group-hover/ext:translate-x-0.5 group-hover/ext:-translate-y-0.5 group-hover/ext:text-brand-soft" />
                <span className="sr-only">(opens {group.name} in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>

        <div className="relative z-10 flex items-center gap-6 lg:gap-9">
          <SoundToggle />
          <button
            type="button"
            onClick={() => openContact()}
            // no tablet (768–1023 px) o botão encolhe para não encostar no menu central
            className="group hidden h-10 items-center gap-3 bg-white px-5 text-[14px] font-medium text-ink transition-colors hover:bg-brand sm:inline-flex md:max-lg:px-4"
          >
            Start a project
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 md:max-lg:hidden" />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="relative flex h-10 w-10 flex-col items-center justify-center gap-1.5 border border-white/15 md:hidden"
          >
            <span className={`h-px w-4 bg-white transition-transform duration-500 ${menuOpen ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`h-px w-4 bg-white transition-transform duration-500 ${menuOpen ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>

      {/* Menu mobile: cortina que desce, conteúdo que chega da direita e itens que se
          preenchem em sequência; contato, som e a chamada ficam presos ao pé. */}
      <div
        id="mobile-menu"
        ref={menuRef}
        hidden={!menuOpen}
        className="menu-curtain overflow-y-auto overscroll-contain border-t border-white/[0.06] bg-ink md:hidden"
        style={{ height: `calc(100dvh - ${barH}px)` }}
      >
        <div className="menu-slide flex min-h-full flex-col px-[var(--gutter)] pt-6 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-4">
            <span className="label-mono whitespace-nowrap text-white/55">{hero.eyebrow}</span>
            <span className="relative h-px flex-1 overflow-hidden bg-white/10" aria-hidden="true">
              <span className="menu-rule absolute inset-0 bg-white/45" />
            </span>
          </div>

          <ul className="mt-3 flex flex-col">
            {nav.map((item, i) => (
              <li key={item.href} className="border-b border-white/[0.08]">
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-4 py-[clamp(0.75rem,2.2svh,1.25rem)] active:text-brand-soft"
                >
                  <span className="w-5 font-mono text-[10px] tracking-[0.2em] text-white/55 tabular">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    data-ink
                    className="relative flex-1 text-[clamp(2rem,9.5vw,2.75rem)] leading-[1.05] font-extralight tracking-[-0.02em] uppercase"
                    style={{ "--ink": 112 } as CSSProperties}
                  >
                    <span className="text-outline block" aria-hidden="true">
                      {item.label}
                    </span>
                    <span className="absolute inset-0 block text-white" style={{ WebkitMaskImage: inkMask, maskImage: inkMask }}>
                      {item.label}
                    </span>
                  </span>
                  <svg viewBox="0 0 16 16" className="h-4 w-4 text-white/55" aria-hidden="true">
                    <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.1" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-10">
            <div className="space-y-1 font-mono text-[11px] tracking-[0.12em] text-white/55 uppercase">
              <p>{contact.person}</p>
              <a className="flex min-h-7 items-center text-white/80" href={`https://wa.me/${contact.whatsappNumber}`} target="_blank" rel="noreferrer">
                WhatsApp {contact.whatsappDisplay}
              </a>
              <a className="flex min-h-7 items-center break-all text-white/80 normal-case" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              {/* numa linha só, como os contatos: um card empurrava a chamada para fora da tela */}
              <a className="flex min-h-7 items-center gap-2 text-white/80" href={group.href} target="_blank" rel="noreferrer">
                {group.kicker} · {group.name}
                <ArrowUpRight className="h-3 w-3 shrink-0" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
            <div className="mt-4 border-t border-white/[0.08] pt-1">
              <SoundRow />
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openContact();
              }}
              className="mt-4 flex h-14 w-full items-center justify-between bg-white px-6 text-[15px] font-medium text-ink active:bg-brand"
            >
              Start a project
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
