/**
 * Abertura do site (tela de carregamento com o logo):
 * o estado mora em `<html data-intro>`.
 *
 *  - "play": palco visível, símbolo do cabeçalho escondido, entrada do hero pausada;
 *  - "lift": a cortina está sumindo e o hero já entra por baixo dela;
 *  - sem atributo: página normal.
 *
 * Este módulo não usa APIs do navegador: o script abaixo é renderizado em linha na página.
 */
export const INTRO_KEY = "fg-intro";

/**
 * Roda antes do primeiro paint e decide se a abertura toca: só na primeira visita da sessão,
 * com a aba visível e sem "reduzir movimento". Enquanto o JavaScript do site não assume
 * (`__fgTook`), qualquer toque, tecla ou rolagem tira a abertura da frente na hora; e se ele não
 * assumir em 4 s (rede lenta, bundle com erro), a página se libera sozinha.
 */
export const INTRO_SCRIPT = `try{var d=document.documentElement,w=window;if(!sessionStorage.getItem("${INTRO_KEY}")&&document.visibilityState==="visible"&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="play";var end=function(){if(w.__fgTook)return;clearTimeout(w.__fgIntro);delete d.dataset.intro;try{sessionStorage.setItem("${INTRO_KEY}","1")}catch(e){}};["pointerdown","keydown","wheel","touchstart"].forEach(function(k){addEventListener(k,end,{passive:!0,once:!0})});w.__fgIntro=setTimeout(end,4000)}}catch(e){}`;
