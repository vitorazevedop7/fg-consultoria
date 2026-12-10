"use client";

import type Lenis from "lenis";

// Eventos globais simples entre componentes que não compartilham árvore.

export const OPEN_CONTACT = "fg:open-contact";
export const GOTO_SERVICE = "fg:goto-service";

export function openContact(topic?: string) {
  document.dispatchEvent(new CustomEvent(OPEN_CONTACT, { detail: { topic } }));
}

export function gotoService(id: string) {
  document.dispatchEvent(new CustomEvent(GOTO_SERVICE, { detail: { id } }));
}

// Instância do Lenis (scroll suave), registrada pelo SmoothScroll.
let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};
export const getLenis = () => lenis;

// O Lenis só fica sabendo de um salto nativo (teclado, leitor de tela, barra de rolagem) no próximo
// evento de scroll. Um clique no mesmo quadro mediria o destino a partir da posição antiga — e,
// achando que já estava lá, a página não saía do lugar. Fora de uma animação dele, ressincroniza.
function syncLenis() {
  if (lenis && lenis.isScrolling !== "smooth") lenis.resize();
  return lenis;
}

export function scrollToY(y: number) {
  const l = syncLenis();
  if (l) l.scrollTo(y, { duration: 1.4 });
  else window.scrollTo({ top: y, behavior: "smooth" });
}

export function scrollToEl(el: HTMLElement) {
  const l = syncLenis();
  if (l) l.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}
