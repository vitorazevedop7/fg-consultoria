/**
 * "Desenha" o símbolo FG: o preenchimento some, o contorno é traçado (stroke-dashoffset de 1000
 * a 0 sobre `pathLength=1000`) e o preenchimento volta por cima. A animação é CSS (`.mark-drawing`
 * em globals.css) e é a mesma em três lugares — o papel do logo no sistema:
 *
 *  - na abertura, o SVG do palco já nasce com a classe e se desenha desde o primeiro paint,
 *    sem esperar o JavaScript;
 *  - no cabeçalho, ao passar o cursor no logo (ou ao abrir o menu, no toque);
 *  - no rodapé, quando o logo entra na tela.
 *
 * Exige um `<Mark trace />`. Chamar de novo reinicia o desenho.
 */
export function drawMark(svg: SVGSVGElement) {
  svg.classList.remove("mark-drawing");
  void svg.getBoundingClientRect(); // aplica a remoção antes de recolocar, para a animação reiniciar
  svg.classList.add("mark-drawing");
}

/** Tempo do desenho CSS (s): a abertura só leva o símbolo ao cabeçalho depois disso. */
export const MARK_DRAW_SECONDS = 1.2;
