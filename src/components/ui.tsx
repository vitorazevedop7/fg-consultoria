import type { CSSProperties, ReactNode } from "react";

export function ArrowUpRight({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      className={className}
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

/** Desenho do símbolo oficial: o "FG" em blocos de fgconsultoria.com, redesenhado em
 *  vetor a partir do PNG do site (548×380 px, medidas na mesma escala). */
export const MARK_VIEWBOX = "0 0 421 293";
export const MARK_PATHS = [
  "M0 0H167V42H89V102.5H147V137.5H89V293H0Z",
  "M221 0H421V42H295V259.5H343V137.5H318V102.5H421V281.5H410V293H202V13H221Z",
];

/**
 * Símbolo FG oficial. Herda a cor do texto (branco sobre o fundo escuro, como no rodapé oficial).
 * `trace` acrescenta o contorno usado para "desenhar" o símbolo (abertura, hover, rodapé): ver
 * `drawMark` em src/lib/drawMark.ts. Sem animação o contorno fica invisível.
 */
export function Mark({ className = "h-8", trace = false }: { className?: string; trace?: boolean }) {
  return (
    <svg
      viewBox={MARK_VIEWBOX}
      fill="currentColor"
      className={`aspect-[421/293] overflow-visible ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <g className="mark-base">
        {MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {trace && (
        <g className="mark-trace">
          {MARK_PATHS.map((d) => (
            <path key={d} d={d} pathLength={1000} />
          ))}
        </g>
      )}
    </svg>
  );
}

/**
 * Logo oficial da FG: símbolo + "FG Consultoria" + "Fontenelle & Giannetti", na mesma
 * composição do fgconsultoria.com (versão para fundo escuro). Não mudar: pedido do cliente.
 * `compact` (cabeçalho) abre espaço para o menu no tablet: só o símbolo de 768 a 959 px, sem
 * a assinatura de 960 a 1023 px, completo a partir de 1024 px.
 *
 * `data-brand-mark` / `data-brand-word` são os ganchos da abertura: o símbolo do palco voa
 * até o `data-brand-mark` do cabeçalho e a assinatura aparece depois. Num link com `group`,
 * passar o cursor "preenche" a assinatura (camada `brand-ink`).
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span data-brand-mark className="flex shrink-0">
        <Mark trace className="h-8 text-white" />
      </span>
      <span data-brand-word className={`flex flex-col leading-none ${compact ? "md:max-[960px]:sr-only" : ""}`}>
        <span className="text-[16px] font-semibold tracking-wide whitespace-nowrap text-white">FG Consultoria</span>{" "}
        <span
          className={`relative mt-1.5 text-[8.5px] tracking-[0.2em] whitespace-nowrap uppercase ${compact ? "md:max-lg:hidden" : ""}`}
        >
          <span className="block text-brand-200/70">Fontenelle &amp; Giannetti</span>
          <span aria-hidden="true" className="brand-ink absolute inset-0 text-brand-200">
            Fontenelle &amp; Giannetti
          </span>
        </span>
      </span>
    </span>
  );
}

/** Rótulo de seção no formato "01 / Nome" com linha que se desenha. */
export function SectionLabel({ n, children }: { n?: string; children: ReactNode }) {
  return (
    <div data-observe className="flex items-center gap-4">
      <span className="label-mono text-white/55">
        {n ? <span className="tabular">{n} / </span> : null}
        {children}
      </span>
      <span className="relative h-px max-w-[280px] flex-1 bg-white/10" aria-hidden="true">
        <span data-rule className="absolute inset-0 bg-white/40" />
      </span>
    </div>
  );
}

/** Título em duas linhas (fina + negrito) que sobem de dentro de uma máscara. */
export function SplitHeading({
  thin,
  bold,
  as: Tag = "h2",
  className = "",
  uppercase = true,
}: {
  thin: ReactNode;
  bold: ReactNode;
  as?: "h1" | "h2" | "h3";
  className?: string;
  uppercase?: boolean;
}) {
  return (
    <Tag
      data-observe
      className={`${uppercase ? "uppercase" : ""} leading-[0.92] tracking-[-0.035em] ${className}`}
    >
      <span className="line-mask">
        <span className="font-thin">{thin}</span>
      </span>
      <span className="line-mask">
        <span className="font-bold" style={{ "--line-delay": "110ms" } as CSSProperties}>
          {bold}
        </span>
      </span>
    </Tag>
  );
}
