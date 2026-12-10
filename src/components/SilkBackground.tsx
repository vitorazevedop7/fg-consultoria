"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Fundo "seda líquida" em WebGL puro.
 *
 * Um campo de ruído (fbm) deformado duas vezes (domain warping) desenha as
 * dobras; a inclinação do campo vira normal e recebe luz especular larga, como
 * cetim. O cursor puxa as dobras e, no desktop, o scroll desloca o campo levemente.
 *
 * No toque (celular e tablet) a relação com o scroll é outra: a seda
 * não acompanha a rolagem, só deriva devagar com o tempo, e a velocidade do scroll
 * apenas clareia um pouco os fios. O canvas tem 100vh (a altura da tela com a barra
 * de endereço recolhida), então a barra aparecer ou sumir não estica nem desloca o
 * desenho.
 *
 * Desempenho: o ruído vem de uma textura periódica gerada uma vez na CPU
 * (16 bits divididos em dois canais), então cada oitava custa uma leitura de
 * textura em vez de dezenas de operações. A resolução é reduzida e se adapta
 * ao FPS medido, e nada é desenhado quando nenhuma área `data-silk` está na tela.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const CELLS = 16; // período da textura, em unidades de ruído
const TEX = 512; // lado da textura de ruído

/** Quanto a velocidade do scroll clareia o fio iridescente e o brilho quente. */
type Lift = { edge: number; warm: number };
// desktop: o brilho acompanha bem a rolagem suave do Lenis
const LIFT_FINE: Lift = { edge: 0.6, warm: 0.8 };
// toque: efeito contido (fios +29% e brilho +11% no máximo); mais que
// isso, cada arrasto do dedo vira um clarão no fundo
const LIFT_TOUCH: Lift = { edge: 0.23, warm: 0.075 };

const FRAG = (octaves: number, relief: boolean, lift: Lift) => `${relief ? "#define RELIEF" : ""}
precision highp float;

uniform sampler2D uNoise;
uniform float uTime;
uniform vec2  uRes;
uniform vec2  uMouse;      // espaço p (centro = 0)
uniform float uMouseVel;   // 0 parado .. 1 rápido
uniform float uScroll;     // desktop: scrollY / altura da tela; toque: deriva lenta no tempo
uniform float uScrollVel;  // velocidade do scroll amortecida, 0 parado

// ruído suave em [-1, 1]: 16 bits reconstruídos de dois canais de 8 bits
float noise(vec2 v) {
  vec2 t = texture2D(uNoise, v * ${(1 / CELLS).toFixed(6)}).rg;
  return (t.r * 0.996109 + t.g * 0.003891) * 2.0 - 1.0;
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < ${octaves}; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(3.1, 7.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y * 1.35;

  float t = uTime * 0.05;

  // o cursor "puxa" a seda; quanto mais rápido, mais fundo
  vec2  toMouse = uMouse - p;
  float pull = exp(-length(toMouse) * 1.8) * (0.35 + uMouseVel * 0.85);

  vec2 q = vec2(
    fbm(p * 0.9 + vec2(0.0, t)),
    fbm(p * 0.9 + vec2(5.2, 1.3) - t)
  );

  vec2 r = vec2(
    fbm(p + 1.6 * q + vec2(1.7, 9.2) + 1.2 * t + toMouse * pull * 0.5),
    fbm(p + 1.6 * q + vec2(8.3, 2.8) - 1.0 * t + toMouse.yx * pull * 0.5)
  );

  vec2 w = p + 1.5 * r + vec2(0.0, uScroll * 0.2);
  float f = fbm(w);

  // paleta oficial: vales em navy-950, dobras em navy-800, fundo da página em navy-900
  vec3 deep  = vec3(0.016, 0.051, 0.114);
  vec3 base  = vec3(0.035, 0.102, 0.220);
  vec3 navy  = vec3(0.063, 0.165, 0.349);
  vec3 steel = vec3(0.55, 0.68, 0.90);
  vec3 brand = vec3(1.0, 0.37, 0.0);

  vec3 col = mix(deep, navy, smoothstep(-0.3, 0.7, f + length(q) * 0.35));

#ifdef RELIEF
  // relevo por diferenças finitas: luz do alto à esquerda, brilho largo
  const float e = 0.045;
  float fx = fbm(w + vec2(e, 0.0)) - f;
  float fy = fbm(w + vec2(0.0, e)) - f;
  vec3 N = normalize(vec3(-fx / e * 0.42, -fy / e * 0.42, 1.0));
  vec3 L = normalize(vec3(-0.5, 0.62, 0.6));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), 16.0);
  col *= 0.5 + 0.8 * diff;
  col += steel * spec * (0.20 + 0.34 * length(r)) * (0.85 + pull * 0.9);
#else
  float spec = pow(1.0 - abs(f), 6.0);
  col += steel * spec * (0.22 + 0.36 * length(r)) * (0.75 + pull * 0.9);
#endif

  // fio iridescente onde o campo dobra
  float edge = smoothstep(0.30, 0.36, f) - smoothstep(0.36, 0.42, f);
  col += steel * edge * 0.08 * (0.8 + uScrollVel * ${lift.edge.toFixed(3)});

  // brilho quente (laranja FG) apenas em parte das cristas
  float warm = spec * smoothstep(0.3, 0.9, q.x * 0.5 + 0.5) * smoothstep(-0.1, 0.6, r.y);
  col += brand * warm * 0.12 * (0.7 + uScrollVel * ${lift.warm.toFixed(3)} + pull * 0.8);

  // vinheta suave e fade para o fundo da página (navy-900) na base
  float vig = smoothstep(1.9, 0.25, length(p * vec2(0.75, 1.0)));
  col = mix(deep, col, 0.45 + 0.55 * vig);
  col = mix(base, col, smoothstep(0.0, 0.22, uv.y));

  // pontilhado para evitar banding no gradiente escuro
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 255.0;

  gl_FragColor = vec4(col, 1.0);
}
`;

// gerador determinístico, para o desenho ser sempre o mesmo
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Ruído de valor periódico com interpolação quíntica, em 16 bits (R = alto, G = baixo). */
function noiseTexture() {
  const rand = mulberry32(7);
  const lattice = new Float32Array(CELLS * CELLS).map(() => rand());
  const at = (x: number, y: number) => lattice[((y + CELLS) % CELLS) * CELLS + ((x + CELLS) % CELLS)];
  const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
  const data = new Uint8Array(TEX * TEX * 4);
  for (let y = 0; y < TEX; y++) {
    const gy = ((y + 0.5) / TEX) * CELLS;
    const iy = Math.floor(gy);
    const sy = fade(gy - iy);
    for (let x = 0; x < TEX; x++) {
      const gx = ((x + 0.5) / TEX) * CELLS;
      const ix = Math.floor(gx);
      const sx = fade(gx - ix);
      const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * sx;
      const b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * sx;
      const v = Math.round((a + (b - a) * sy) * 65535);
      const i = (y * TEX + x) * 4;
      data[i] = v >> 8;
      data[i + 1] = v & 255;
      data[i + 3] = 255;
    }
  }
  return data;
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export function SilkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Criar o contexto WebGL pode custar centenas de ms (sobe o processo de GPU):
    // espera o navegador ficar ocioso para não atrasar a hidratação nem o primeiro toque.
    let cleanup: (() => void) | undefined;
    let cancelled = false;
    const run = () => {
      if (!cancelled) cleanup = initSilk(canvas, setReady, setFailed);
    };
    const idle = "requestIdleCallback" in window;
    const handle = idle ? window.requestIdleCallback(run, { timeout: 1500 }) : window.setTimeout(run, 300);
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      cleanup?.();
    };
  }, []);

  return (
    // 100vh e preso ao topo: no celular 100vh é a altura com a
    // barra de endereço recolhida, que não muda quando ela aparece ou some; com a
    // barra visível o pé do fundo só fica escondido atrás dela
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-0 h-screen">
      {/* gradiente de base: aparece enquanto o WebGL carrega e fica sozinho se ele falhar */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,#183a78_0%,#0d2248_45%,#091a38_80%)]" />
      {failed ? null : (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full transition-opacity duration-[2000ms] ease-out"
          style={{ opacity: ready ? 1 : 0 }}
        />
      )}
    </div>
  );
}

function initSilk(
  canvas: HTMLCanvasElement,
  setReady: (v: boolean) => void,
  setFailed: (v: boolean) => void,
): (() => void) | undefined {
  {
    const gl = canvas.getContext("webgl", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
      // recusa o contexto quando só haveria renderização por software (muito lenta)
      failIfMajorPerformanceCaveat: true,
    });
    if (!gl) {
      setFailed(true);
      return;
    }

    // Sem GPU (SwiftShader, llvmpipe, "Microsoft Basic Render"…) o shader roda na
    // CPU e trava a página por segundos: nesses casos fica o gradiente estático.
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setFailed(true);
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // toque: sem relevo (custo) e com a relação de scroll do toque (ver o topo)
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG(4, !coarse, coarse ? LIFT_TOUCH : LIFT_FINE));
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      setFailed(true);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setFailed(true);
      return;
    }
    gl.useProgram(prog);

    // textura de ruído
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TEX, TEX, 0, gl.RGBA, gl.UNSIGNED_BYTE, noiseTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

    // triângulo que cobre a tela inteira
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {
      noise: gl.getUniformLocation(prog, "uNoise"),
      time: gl.getUniformLocation(prog, "uTime"),
      res: gl.getUniformLocation(prog, "uRes"),
      mouse: gl.getUniformLocation(prog, "uMouse"),
      mouseVel: gl.getUniformLocation(prog, "uMouseVel"),
      scroll: gl.getUniformLocation(prog, "uScroll"),
      scrollVel: gl.getUniformLocation(prog, "uScrollVel"),
    };
    gl.uniform1i(u.noise, 0);

    // estado
    // orçamento de pixels do canvas (é ampliado por CSS; a seda é suave)
    // (~1,5 ms por quadro a 420 mil pixels numa GPU integrada Intel Iris Xe)
    let budget = coarse ? 260_000 : 720_000;
    let w = 0;
    let h = 0;
    // tamanho do canvas em pixels CSS (100vh de altura)
    let cssW = 1;
    let cssH = 1;
    const mouse = { x: 0.6, y: 0.1, tx: 0.6, ty: 0.1, vel: 0 };
    // scrollY e o tamanho guardados por eventos: lê-los a cada quadro força layout síncrono
    let scrollY = window.scrollY;
    let lastScroll = scrollY;
    let scrollVel = 0;
    let lastScrollAt = 0;
    // toque: deslocamento lento do campo no lugar do scroll (0,06 por segundo,
    // ou 0,001 por quadro a 60 fps)
    let drift = 0;
    let visible = true;
    let raf = 0;
    let start = performance.now();
    let first = true;
    // medição de FPS para baixar a resolução se o aparelho não acompanhar
    let sampleFrames = 0;
    let sampleStart = 0;
    let lastFrame = 0;

    // Mede o próprio canvas, não a janela: no celular a janela muda de altura quando a
    // barra de endereço aparece ou some, o canvas (100vh) não. Só realoca quando o
    // tamanho em pixels muda de fato (girar o aparelho, outro orçamento de pixels):
    // realocar apaga o quadro e mudar a proporção muda a escala do desenho.
    const resize = () => {
      cssW = Math.max(1, canvas.clientWidth);
      cssH = Math.max(1, canvas.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const scale = Math.min(dpr, Math.sqrt(budget / (cssW * cssH)));
      const nw = Math.max(1, Math.round(cssW * scale));
      const nh = Math.max(1, Math.round(cssH * scale));
      if (nw === w && nh === h) return;
      w = nw;
      h = nh;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      if (reduce) draw(18);
    };

    // o canvas começa no topo da tela, então clientX/clientY valem direto nele
    const toP = (cx: number, cy: number) => ({
      x: ((cx - cssW / 2) / cssH) * 1.35,
      y: (-(cy - cssH / 2) / cssH) * 1.35,
    });

    const onPointer = (e: PointerEvent) => {
      const p = toP(e.clientX, e.clientY);
      mouse.vel = Math.min(1, mouse.vel + Math.hypot(p.x - mouse.tx, p.y - mouse.ty) * 1.6);
      mouse.tx = p.x;
      mouse.ty = p.y;
    };

    // Um dedo que pousa não "correu" do toque anterior até ali: muda o alvo sem somar
    // velocidade. Sem isso o primeiro movimento de cada arrasto (o navegador cancela o
    // ponteiro logo depois, quando a rolagem começa) contava como um gesto rapidíssimo
    // e a seda dava um puxão a cada scroll.
    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const p = toP(e.clientX, e.clientY);
      mouse.tx = p.x;
      mouse.ty = p.y;
    };

    function draw(time: number) {
      gl!.uniform1f(u.time, time);
      gl!.uniform2f(u.res, w, h);
      gl!.uniform2f(u.mouse, mouse.x, mouse.y);
      gl!.uniform1f(u.mouseVel, mouse.vel);
      gl!.uniform1f(u.scroll, coarse ? drift : scrollY / cssH);
      gl!.uniform1f(u.scrollVel, scrollVel);
      gl!.drawArrays(gl!.TRIANGLES, 0, 3);
      if (first) {
        first = false;
        setReady(true);
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        lastFrame = 0;
        return;
      }
      const dt = lastFrame ? Math.min(0.05, (now - lastFrame) / 1000) : 0;
      // FPS: amostras de ~1 s; abaixo de ~40 fps reduz o orçamento de pixels.
      // No toque, rolar ocupa a thread principal e não a GPU: julgar o FPS no meio do
      // gesto baixava a resolução (ou congelava a seda) sem ganho nenhum
      if (coarse && now - lastScrollAt < 400) {
        sampleFrames = 0;
        sampleStart = 0;
      } else if (lastFrame && now - lastFrame < 250) {
        if (!sampleStart) sampleStart = now;
        sampleFrames++;
        const span = now - sampleStart;
        if (span > 1000) {
          const fps = (sampleFrames * 1000) / span;
          if (fps < 40 && budget > 60_000) {
            budget = Math.max(60_000, budget * 0.6);
            resize();
          } else if (fps < 24) {
            // nem na menor resolução o aparelho acompanha: congela no quadro atual
            cancelAnimationFrame(raf);
            window.removeEventListener("pointermove", onPointer);
            window.removeEventListener("pointerdown", onPointerDown);
            return;
          }
          sampleFrames = 0;
          sampleStart = 0;
        }
      }
      lastFrame = now;

      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;
      mouse.vel *= 0.94;
      if (coarse) {
        // o evento de scroll soma, o quadro só amortece (em
        // segundos, igual a 60 ou 120 Hz) e o campo deriva no tempo, não no scroll
        scrollVel *= Math.exp(-2.2 * dt);
        drift += dt * 0.06;
      } else {
        const dv = Math.abs(scrollY - lastScroll) / cssH;
        lastScroll = scrollY;
        scrollVel += (Math.min(1, dv * 25) - scrollVel) * 0.08;
      }
      draw((now - start) / 1000 + 12);
    };

    // só renderiza enquanto alguma área com fundo transparente está na tela
    const areas = document.querySelectorAll("[data-silk]");
    const onScreen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) onScreen.add(e.target);
          else onScreen.delete(e.target);
        }
        visible = onScreen.size > 0 || areas.length === 0;
      },
      { rootMargin: "10% 0px" },
    );
    areas.forEach((a) => io.observe(a));

    const onScroll = () => {
      const y = window.scrollY;
      if (coarse) {
        // cada evento soma a distância rolada (220 px enchem a escala)
        scrollVel = Math.min(1, scrollVel + Math.abs(y - scrollY) / 220);
        lastScrollAt = performance.now();
      }
      scrollY = y;
    };

    const onLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
    };
    canvas.addEventListener("webglcontextlost", onLost);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (reduce) {
      draw(18);
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("pointerdown", onPointerDown, { passive: true });
      start = performance.now();
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("webglcontextlost", onLost);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
      gl.deleteTexture(tex);
    };
  }
}
