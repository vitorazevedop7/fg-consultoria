"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { method } from "@/content/site";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { SectionLabel } from "../ui";

type NodeDef = {
  id: string;
  title: string;
  sub: string;
  step: number; // etapa (0..3) a partir da qual o nó acende
  desc: string;
  icon: ReactNode;
};

const ic = "stroke-current fill-none";
const nodes: NodeDef[] = [
  {
    id: "diag", step: 0,
    title: "Diagnosis", sub: "Data · Processes",
    desc: "A deep read of processes, numbers and market to find gaps and opportunities.",
    icon: (<g className={ic}><circle cx="11" cy="11" r="7" /><path d="m16 16 6 6" /><path d="M8 11h6M11 8v6" opacity=".5" /></g>),
  },
  {
    id: "plan", step: 0,
    title: "Planning", sub: "Roadmap · Targets",
    desc: "Direction, targets and priorities organized into an actionable roadmap.",
    icon: (<g className={ic}><path d="M3 21V5M3 5h14l-3 4 3 4H3" /><circle cx="20" cy="20" r="1.5" opacity=".6" /></g>),
  },
  {
    id: "proc", step: 1,
    title: "Processes", sub: "Redesign",
    desc: "Processes redesigned for efficiency, control and lower costs.",
    icon: (<g className={ic}><rect x="2" y="3" width="7" height="6" /><rect x="15" y="15" width="7" height="6" /><path d="M9 6h6v9M5.5 9v9h9.5" /></g>),
  },
  {
    id: "estr", step: 2,
    title: "Structure", sub: "Roles · Authority",
    desc: "Roles, approval levels and an organizational structure that sustain the strategy.",
    icon: (<g className={ic}><rect x="9" y="2" width="6" height="5" /><path d="M12 7v4M4 11h16M4 11v4M12 11v4M20 11v4" /><rect x="1.5" y="15" width="5" height="5" /><rect x="9.5" y="15" width="5" height="5" /><rect x="17.5" y="15" width="5" height="5" /></g>),
  },
  {
    id: "res", step: 3,
    title: "Results", sub: "Value · EBITDA",
    desc: "Growth, efficiency and measurable value — built to last.",
    icon: (<g className={ic}><path d="M3 21h18" /><path d="M5 21v-5M10 21v-8M15 21v-11M20 21V6" /><path d="m3 11 6-5 4 3 7-6M16 3h4v4" opacity=".6" /></g>),
  },
  {
    id: "gov", step: 3,
    title: "Governance", sub: "KPIs · Rituals",
    desc: "KPIs and management rituals that keep execution on track.",
    icon: null,
  },
  {
    id: "mud", step: 3,
    title: "Change management", sub: "Culture · People",
    desc: "People and culture ready to adopt the new model.",
    icon: null,
  },
];

const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

type Box = { x: number; y: number; w: number; h: number };

/** Geometria do diagrama: a larga (tablet e desktop) e a compacta (celular). */
type Layout = {
  key: string;
  viewBox: string;
  box: Record<string, Box>;
  // conexões do fluxo principal (horizontais) e da camada de governança (verticais)
  links: { from: string; to: string; d: string; arrow: string }[];
  control: { from: string; d: string }[];
  exec: Box;
  govLabel: [number, number];
  execLabel: [number, number];
  labelClass: string;
  titleClass: string;
  titleDy: number;
  titleDySmall: number;
  icon: { dy: number; half: number; scale: number };
  showSub: boolean;
};

const wide: Layout = {
  key: "wide",
  viewBox: "0 0 1000 470",
  box: {
    diag: { x: 40, y: 230, w: 135, h: 130 },
    plan: { x: 295, y: 230, w: 110, h: 130 },
    proc: { x: 445, y: 230, w: 110, h: 130 },
    estr: { x: 595, y: 230, w: 110, h: 130 },
    res: { x: 825, y: 230, w: 135, h: 130 },
    gov: { x: 300, y: 64, w: 170, h: 64 },
    mud: { x: 530, y: 64, w: 170, h: 64 },
  },
  links: [
    { from: "diag", to: "plan", d: "M175 295H289", arrow: "M283 291l6 4-6 4" },
    { from: "plan", to: "proc", d: "M405 295H439", arrow: "M433 291l6 4-6 4" },
    { from: "proc", to: "estr", d: "M555 295H589", arrow: "M583 291l6 4-6 4" },
    { from: "estr", to: "res", d: "M705 295H819", arrow: "M813 291l6 4-6 4" },
  ],
  control: [
    { from: "gov", d: "M385 128V200" },
    { from: "mud", d: "M615 128V200" },
  ],
  exec: { x: 270, y: 200, w: 460, h: 190 },
  govLabel: [500, 40],
  execLabel: [500, 418],
  labelClass: "text-[9px]",
  titleClass: "text-[13px]",
  titleDy: 28,
  titleDySmall: 27,
  icon: { dy: 52, half: 14, scale: 1.17 },
  showSub: true,
};

// No celular os cinco nós ocupam a largura toda: o diagrama inteiro cabe na tela
// e os nomes continuam legíveis; o detalhe fica no texto abaixo.
const compact: Layout = {
  key: "compact",
  viewBox: "0 0 608 262",
  box: {
    diag: { x: 4, y: 143, w: 104, h: 80 },
    plan: { x: 128, y: 143, w: 104, h: 80 },
    proc: { x: 252, y: 143, w: 104, h: 80 },
    estr: { x: 376, y: 143, w: 104, h: 80 },
    res: { x: 500, y: 143, w: 104, h: 80 },
    gov: { x: 74, y: 24, w: 210, h: 44 },
    mud: { x: 324, y: 24, w: 210, h: 44 },
  },
  links: [
    { from: "diag", to: "plan", d: "M108 183H124", arrow: "M118 179l6 4-6 4" },
    { from: "plan", to: "proc", d: "M232 183H248", arrow: "M242 179l6 4-6 4" },
    { from: "proc", to: "estr", d: "M356 183H372", arrow: "M366 179l6 4-6 4" },
    { from: "estr", to: "res", d: "M480 183H496", arrow: "M490 179l6 4-6 4" },
  ],
  control: [
    { from: "gov", d: "M179 68V130" },
    { from: "mud", d: "M429 68V130" },
  ],
  exec: { x: 118, y: 130, w: 372, h: 106 },
  govLabel: [304, 14],
  execLabel: [304, 254],
  labelClass: "text-[11px]",
  titleClass: "text-[17px]",
  titleDy: 26,
  titleDySmall: 29,
  icon: { dy: 38, half: 12, scale: 1 },
  showSub: false,
};

const stepFromProgress = (p: number) => (p < 0.24 ? 0 : p < 0.48 ? 1 : p < 0.72 ? 2 : 3);

// traço de 1 px na tela em qualquer escala (o diagrama compacto é desenhado menor)
const hairline = { vectorEffect: "non-scaling-stroke" } as const;

function Diagram({
  layout: L,
  step,
  hovered,
  setHovered,
}: {
  layout: Layout;
  step: number;
  hovered: string | null;
  setHovered: (id: string | null) => void;
}) {
  const isOn = (id: string) => step >= byId[id].step;
  const dim = (id: string) => hovered !== null && hovered !== id;
  const titleId = `diagram-title-${L.key}`;
  const descId = `diagram-desc-${L.key}`;

  return (
    <svg viewBox={L.viewBox} className="h-full w-full" role="group" aria-labelledby={titleId} aria-describedby={descId}>
      <title id={titleId}>FG transformation model</title>
      <desc id={descId}>
        The diagnosis feeds disciplined execution (planning, processes and structure), which delivers results.
        Governance and change management support the entire execution.
      </desc>

      <text x={L.govLabel[0]} y={L.govLabel[1]} textAnchor="middle" className={`fill-white/55 font-mono ${L.labelClass} tracking-[0.3em] uppercase`}>
        Governance layer
      </text>

      {/* caixa da execução */}
      <rect
        x={L.exec.x}
        y={L.exec.y}
        width={L.exec.w}
        height={L.exec.h}
        fill="rgba(255,255,255,0.012)"
        stroke="rgba(255,255,255,0.1)"
        strokeDasharray="3 5"
        style={hairline}
      />
      <text x={L.execLabel[0]} y={L.execLabel[1]} textAnchor="middle" className={`fill-white/55 font-mono ${L.labelClass} tracking-[0.3em] uppercase`}>
        Disciplined execution
      </text>

      {/* governança → execução */}
      {L.control.map((c) => {
        const on = isOn(c.from);
        return (
          <g key={c.d} opacity={dim(c.from) ? 0.3 : 1} className="transition-opacity duration-500">
            <path d={c.d} stroke="rgba(255,255,255,0.12)" strokeDasharray="2 4" style={hairline} />
            {on ? <path d={c.d} stroke="rgba(255,255,255,0.6)" className="link-flow" style={hairline} /> : null}
          </g>
        );
      })}

      {/* fluxo principal */}
      {L.links.map((l) => {
        const on = isOn(l.from) && isOn(l.to);
        const faded = hovered !== null && hovered !== l.from && hovered !== l.to;
        return (
          <g key={l.d} opacity={faded ? 0.3 : 1} className="transition-opacity duration-500">
            <path d={l.d} stroke="rgba(255,255,255,0.12)" style={hairline} />
            {on ? (
              <>
                <path d={l.d} stroke="rgba(255,255,255,0.65)" className="link-flow" style={hairline} />
                <path d={l.arrow} fill="none" stroke="rgba(255,255,255,0.8)" style={hairline} />
                <circle r="2.6" fill="#ff5e00">
                  <animateMotion dur="1.8s" repeatCount="indefinite" path={l.d} />
                </circle>
              </>
            ) : null}
          </g>
        );
      })}

      {/* nós */}
      {nodes.map((n) => {
        const b = L.box[n.id];
        const on = isOn(n.id);
        const focus = hovered === n.id;
        const cx = b.x + b.w / 2;
        const small = n.icon === null;
        return (
          <g
            key={n.id}
            tabIndex={0}
            role="button"
            aria-describedby="diagram-readout"
            onMouseEnter={() => setHovered(n.id)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(n.id)}
            onBlur={() => setHovered(null)}
            // no toque não há hover: tocar no nó o inspeciona
            onClick={() => setHovered(n.id)}
            opacity={dim(n.id) ? 0.3 : 1}
            className="cursor-pointer outline-none transition-opacity duration-500"
            data-sound
          >
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              fill={focus ? "rgba(255,255,255,0.06)" : on ? "rgba(255,255,255,0.03)" : "rgba(9,26,56,0.9)"}
              stroke={focus ? "#ff7d33" : on ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.14)"}
              className="transition-all duration-500"
              style={hairline}
            />
            <text
              x={cx}
              y={b.y + (small ? L.titleDySmall : L.titleDy)}
              textAnchor="middle"
              className={`${L.titleClass} transition-colors duration-500 ${on ? "fill-white" : "fill-white/55"}`}
            >
              {n.title}
            </text>
            {n.icon ? (
              <g
                transform={`translate(${cx - L.icon.half} ${b.y + L.icon.dy}) scale(${L.icon.scale})`}
                className={`transition-colors duration-500 ${on ? "text-white/85" : "text-white/20"}`}
                strokeWidth="1"
              >
                {n.icon}
              </g>
            ) : null}
            {L.showSub ? (
              <>
                <rect
                  x={b.x + 10}
                  y={b.y + b.h - (small ? 24 : 28)}
                  width={b.w - 20}
                  height="16"
                  fill="rgba(255,255,255,0.035)"
                  stroke="rgba(255,255,255,0.08)"
                />
                <text
                  x={cx}
                  y={b.y + b.h - (small ? 13 : 17)}
                  textAnchor="middle"
                  className={`font-mono text-[7.5px] tracking-[0.16em] uppercase transition-colors duration-500 ${on ? "fill-brand-soft" : "fill-white/55"}`}
                >
                  {n.sub}
                </text>
              </>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}

export function Method() {
  const diagramRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [step, setStep] = useState(0);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    const diagram = diagramRef.current;
    if (!diagram) return;
    const setBar = (p: number) => {
      // chega ao fim junto com a última etapa, antes do fim do trecho
      if (barRef.current) barRef.current.style.transform = `scaleY(${Math.min(1, p * 1.12)})`;
    };

    // A seção não prende mais a página: o diagrama acende etapa por etapa enquanto
    // sobe na tela, no ritmo do scroll, e já está completo antes de chegar ao meio.
    const mm = gsap.matchMedia();
    mm.add({ all: "all", reduce: "(prefers-reduced-motion: reduce)" }, (ctx) => {
      if ((ctx.conditions as Record<string, boolean>).reduce) {
        setStep(3);
        setBar(1);
        return;
      }
      const update = (p: number) => {
        setStep(stepFromProgress(p));
        setBar(p);
      };
      const st = ScrollTrigger.create({
        trigger: diagram,
        start: "top 90%",
        end: "center 55%",
        onRefresh: (self) => update(self.progress),
        onUpdate: (self) => update(self.progress),
      });
      update(st.progress);
    });
    return () => mm.revert();
  }, []);

  const current = hovered ? byId[hovered] : null;
  const readout = current
    ? current.title
    : step === 3
      ? "Connected model"
      : method.steps[step].title;

  return (
    <section
      id="method"
      aria-label={method.label}
      className="relative z-10 border-t border-white/[0.06] bg-ink py-24 md:py-40"
    >
      <div className="container-x">
        <SectionLabel n="03">{method.label}</SectionLabel>
        <h2 data-observe className="mt-5 text-[clamp(2.4rem,5vw,5.2rem)] leading-[1] font-light tracking-[-0.04em]">
          <span className="line-mask">
            <span>{method.title}</span>
          </span>
        </h2>
      </div>

      <div className="container-x mt-10 grid grid-cols-1 gap-10 md:mt-14 md:grid-cols-12 md:gap-8">
        {/* etapas: todas abertas; a linha e o número acendem junto com o diagrama */}
        <ol className="relative self-center md:col-span-4 md:pr-6">
          <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-white/10">
            <span ref={barRef} className="absolute inset-0 origin-top bg-white/80" style={{ transform: "scaleY(0)" }} />
          </span>
          {method.steps.map((s, i) => {
            const done = i <= step;
            return (
              <li key={s.n} className="pl-6">
                <p className="flex items-baseline gap-3 pt-2.5 pb-1.5">
                  <span className={`font-mono text-[10px] tracking-[0.12em] tabular transition-colors duration-500 ${done ? "text-white" : "text-white/55"}`}>
                    {s.n}
                  </span>
                  <span className={`text-[17px] tracking-tight transition-colors duration-500 md:text-[19px] ${done ? "text-white" : "text-white/55"}`}>
                    {s.title}
                  </span>
                </p>
                <p className="pb-3 pl-[34px] text-[14.5px] leading-relaxed text-white/60">{s.text}</p>
              </li>
            );
          })}
        </ol>

        {/* diagrama */}
        <div
          ref={diagramRef}
          className="relative flex min-w-0 flex-col border border-white/10 bg-white/[0.015] md:col-span-8 md:self-center"
        >
          <div className="flex items-start justify-between gap-6 px-5 pt-5 md:px-8 md:pt-7">
            <div>
              <p className="text-[19px] tracking-tight md:text-[22px]">
                <span className="text-white/55">FG</span> transformation model
              </p>
              <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[9.5px] tracking-[0.2em] text-white/55 uppercase">
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-white/50" />Governance</span>
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 bg-brand" />Execution</span>
              </p>
            </div>
            {/* largura fixa no celular: a troca de texto não pode mudar a quebra da legenda */}
            <span aria-live="polite" className="w-28 shrink-0 pt-1 text-right font-mono md:w-auto md:shrink text-[9.5px] tracking-[0.22em] text-white/75 uppercase">
              {readout}
            </span>
          </div>

          <div className="px-2 py-2 md:px-4 md:py-0">
            <div className="hidden aspect-[1000/470] md:block">
              <Diagram layout={wide} step={step} hovered={hovered} setHovered={setHovered} />
            </div>
            <div className="aspect-[608/262] md:hidden">
              <Diagram layout={compact} step={step} hovered={hovered} setHovered={setHovered} />
            </div>
          </div>

          <div className="flex items-end justify-between gap-6 px-5 pb-5 md:px-8 md:pb-7">
            {/* altura de três linhas reservada no celular: o texto do nó tocado não empurra a página */}
            <p
              id="diagram-readout"
              className="min-h-[4.875em] max-w-[46ch] font-mono text-[9.5px] leading-relaxed tracking-[0.2em] text-white/55 uppercase md:min-h-0"
              aria-live="polite"
            >
              {current ? (
                current.desc
              ) : (
                <>
                  <span className="pointer-coarse:hidden">Hover over or focus a step to inspect it</span>
                  <span className="hidden pointer-coarse:inline">Tap a step to inspect it</span>
                </>
              )}
            </p>
            <span className="flex shrink-0 gap-1.5 self-end pb-1" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`h-px w-4 transition-colors duration-500 ${i <= step ? "bg-white/80" : "bg-white/15"}`} />
              ))}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
