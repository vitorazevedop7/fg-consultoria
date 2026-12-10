// All site content in one place. Copy adapted from the current site
// (fgconsultoria.com) and translated to English for the new structure.

export const siteUrl = "https://fgconsultoria.com";

export const contact = {
  person: "Alessandro Fontenelle",
  role: "Co-founder & Managing Partner",
  whatsappDisplay: "+55 31 99822-4905",
  whatsappNumber: "5531998224905",
  email: "alessandrofontenelle@fgconsultoria.com",
  linkedin: "https://www.linkedin.com/in/alessandro-fontenelle-6042a3/",
  linkedinDisplay: "/alessandro-fontenelle",
};

export const nav = [
  { label: "Services", href: "#services", hasMenu: true },
  { label: "Method", href: "#method" },
  { label: "Projects", href: "#cases" },
  { label: "About", href: "#about" },
  { label: "Leadership", href: "#leadership" },
];

/** Frase da abertura, sob o símbolo. */
export const intro = { line: "Strategy · Performance · M&A" };

export const hero = {
  eyebrow: "Strategic management & performance",
  lineThin: "Strategy that",
  lineBold: "creates value.",
  sub: "Strategy consulting to accelerate growth and maximize value. Deep analysis, disciplined execution and measurable results.",
  cta: "Explore our services",
  stats: [
    { value: "30+", label: "Years of experience" },
    { value: "BRL 3B+", label: "In M&A transactions" },
    { value: "USD 400M", label: "Industrial asset sale" },
    { value: "28", label: "Companies on record" },
  ],
};

// The manifesto is a single sentence; the keywords fill in as you scroll.
export const manifesto = {
  label: "Manifesto",
  keywords: ["Purpose", "Analysis", "Execution", "Results"],
  // Each part: its text and, for keywords, the index in `keywords`
  parts: [
    { text: "Every business has a" },
    { text: "purpose.", key: 0 },
    { text: "Ours is to drive yours, combining" },
    { text: "deep analysis,", key: 1 },
    { text: "disciplined execution", key: 2 },
    { text: "and a focus on" },
    { text: "measurable results.", key: 3 },
  ] as { text: string; key?: number }[],
};

export const clients = {
  label: "Proven experience",
  titleThin: "Where our people",
  titleBold: "have worked.",
  intro:
    "From multinationals and major banks to industrial and regional groups: companies where our professionals have built their track record.",
  rows: [
    [
      { slug: "microsoft", name: "Microsoft" },
      { slug: "volkswagen", name: "Volkswagen" },
      { slug: "kpmg", name: "KPMG" },
      { slug: "roland-berger", name: "Roland Berger" },
      { slug: "bradesco-seguros", name: "Bradesco Seguros" },
      { slug: "banco-do-brasil", name: "Banco do Brasil" },
      { slug: "bradesco", name: "Bradesco" },
      { slug: "banco-real", name: "Banco Real" },
      { slug: "usiminas", name: "Usiminas" },
      { slug: "usifast", name: "Usifast" },
      { slug: "real-seguros", name: "Real Seguros" },
      { slug: "lafarge", name: "Lafarge" },
    ],
    [
      { slug: "apodi", name: "Apodi" },
      { slug: "bravo-motors", name: "Bravo Motors" },
      { slug: "casa-racao", name: "Casa Ração" },
      { slug: "cedro", name: "Cedro" },
      { slug: "ciplan", name: "Ciplan" },
      { slug: "davi", name: "Davi" },
      { slug: "fitpart", name: "Fitpart" },
      { slug: "precon", name: "Precon" },
      { slug: "real-guindaste", name: "Real Guindaste" },
      { slug: "revemar", name: "Revemar" },
      { slug: "rva", name: "RVA" },
      { slug: "supremo", name: "Supremo" },
      { slug: "tempo", name: "Tempo" },
      { slug: "trans-aguiar", name: "Trans Aguiar" },
      { slug: "verace", name: "Verace" },
      { slug: "viver-minas", name: "Viver Minas" },
    ],
  ],
};

export const about = {
  label: "Who we are",
  titleThin: "30+ years driving",
  titleBold: "growth and transformation.",
  yearsLabel: "Years in the market",
  paragraphs: [
    "FG Consultoria has been in the market for more than three decades, fostering organizational development. We deliver projects in continuous improvement, corporate performance management, M&A advisory and fundraising.",
    "Hands-on experience in planning, investments, restructuring, M&A, business modeling and interim management for companies of every size and sector — Brazilian and multinational.",
    "Every project is tailored to maximize results, combining analytical depth with disciplined execution.",
  ],
  pillars: ["Performance", "M&A", "Restructuring", "Interim management"],
};

export const method = {
  label: "Our approach",
  title: "The FG method.",
  steps: [
    {
      n: "01",
      title: "Strategic planning",
      text: "An in-depth diagnosis of the business, setting direction, targets and priorities with a clear roadmap.",
    },
    {
      n: "02",
      title: "Process redesign",
      text: "Gaps and opportunities become simpler, more efficient and measurable processes.",
    },
    {
      n: "03",
      title: "Organizational structure",
      text: "Roles, approval levels and responsibilities designed to sustain the strategy.",
    },
    {
      n: "04",
      title: "Aligned support resources",
      text: "People, technology and KPIs aligned so the results last.",
    },
  ],
};

export const services = {
  label: "What we do",
  titleThin: "Organize. Transform.",
  titleBold: "Scale.",
  intro:
    "From structured analysis to consistent execution. Every service line reinforces sustainable value creation.",
  items: [
    {
      id: "diagnosis",
      short: "Diagnosis",
      title: "Strategic Diagnosis",
      text: "In-depth process analysis, identifying gaps and opportunities for improvement.",
      example: "Supply chain review at a manufacturer to cut costs.",
      tags: ["Processes", "Gaps", "Costs"],
    },
    {
      id: "planning",
      short: "Planning",
      title: "Strategic Planning",
      text: "Tailored roadmaps for growth and operational optimization.",
      example: "International expansion plan (scale-up).",
      tags: ["Roadmap", "Growth", "Scale-up"],
    },
    {
      id: "implementation",
      short: "Implementation",
      title: "Solution Implementation",
      text: "Hands-on execution focused on measurable results.",
      example: "ERP rollout at mid-sized companies.",
      tags: ["Execution", "ERP", "Results"],
    },
    {
      id: "digital-transformation",
      short: "Digital",
      title: "Digital Transformation",
      text: "Adopting emerging technologies for competitiveness and efficiency.",
      example: "AI and automation built into sales processes.",
      tags: ["AI", "Automation", "Efficiency"],
    },
    {
      id: "due-diligence",
      short: "Due Diligence",
      title: "Due Diligence",
      text: "Technical and financial analysis for mergers, acquisitions and restructurings.",
      example: "Synergy assessment in a retail M&A deal.",
      tags: ["M&A", "Synergies", "Valuation"],
    },
    {
      id: "change-management",
      short: "Change",
      title: "Change Management",
      text: "Training and cultural alignment to adopt new operating models.",
      example: "Agile management adoption program.",
      tags: ["Culture", "People", "Agile"],
    },
  ],
};

/**
 * FG Tech & Strategy Group, o braço de software e IA da FG (fgtechgroup.com). Pedido do cliente:
 * levar o visitante até lá — link no menu, no menu do celular, no rodapé e nos projetos.
 */
export const group = {
  name: "FG Tech & Strategy Group",
  short: "FG Tech",
  kicker: "Software & AI",
  href: "https://fgtechgroup.com/en",
};
const fgTech = group.href;

/**
 * Projetos e resultados, da lista oficial publicada em fgtechgroup.com (/pt/resultados e
 * /pt/portfolio), pedido do cliente em dez/2026. Lá cada resultado traz a mesma ressalva, mantida
 * em `note`: é experiência profissional anterior da equipe.
 * `value` com `from`/`to` mostra a evolução (o "para" em destaque).
 */
export const cases = {
  label: "Projects",
  titleThin: "Projects and",
  titleBold: "results.",
  intro:
    "What our team has delivered, with the numbers that matter. Clients are named only where they can be.",
  featured: [
    {
      area: "M&A",
      value: { to: "USD 500M" },
      metric: "Enterprise value",
      title: "International M&A transaction in the industrial sector",
      text: "Strategic and financial coordination of the deal. Parties kept confidential.",
    },
    {
      area: "Turnaround",
      value: { from: "9%", to: "42%" },
      metric: "EBITDA margin in two years, +33 pp",
      title: "Turnaround of an industrial company",
      text: "Financial recovery, cost rationalization and capital optimization.",
    },
    {
      area: "Restructuring",
      value: { from: "12M", to: "72M" },
      metric: "Annual revenue in BRL, in 14 months",
      title: "Strategic and operational restructuring of an industrial business",
      text: "Monthly output grew from 4,000 to 20,000 tonnes in the same period.",
    },
    {
      area: "Cost reduction",
      value: { to: "+216%" },
      metric: "Above target: BRL 15.2M saved vs BRL 4.8M",
      title: "SG&A reduction program at Lafarge Brasil",
      text: "Designed and executed as part of the restructuring of Lafarge Brasil.",
    },
    {
      area: "Strategy",
      value: { to: "USD 800M" },
      metric: "Planned investment over five years",
      title: "Business model and feasibility for a greenfield industrial complex",
      text: "Strategic structuring of a venture backed by private equity investors.",
    },
    {
      area: "Mining",
      value: { from: "250k", to: "1.2M" },
      metric: "Tonnes a year of output capacity",
      title: "A new mining company to supply a cement plant",
      text: "Set up and developed to feed the plant with limestone.",
    },
  ] as { area: string; value: { from?: string; to: string }; metric: string; title: string; text: string }[],
  moreTitle: "More results",
  more: [
    {
      area: "M&A and integration",
      items: [{ title: "Post-merger integration of Cimento Davi and Lafarge Brasil" }],
    },
    {
      area: "Strategy and investment",
      items: [
        { title: "New industrial plant, from project to environmental licensing", result: "USD 150M CAPEX · 750k t/year" },
        { title: "Hydroelectric power project", result: "24 MW · BRL 130M CAPEX" },
        {
          title: "Regional shared services center for Lafarge’s cement, gypsum and concrete businesses",
          result: "4 countries",
        },
        { title: "Feasibility studies and fundraising for mining and raw-material processing projects" },
      ],
    },
    {
      area: "Procurement",
      items: [{ title: "IT procurement consolidation at Usiminas Group", result: "20%+ cost reduction" }],
    },
    {
      area: "Technology",
      items: [
        { title: "Digital transformation with a new ERP and stronger internal controls" },
        { title: "Security asset management through automation and data quality", result: "23.4% fewer incorrect records" },
        { title: "Security monitoring with the alert backlog cleared", result: "1,000+ events in five days" },
      ],
    },
  ] as { area: string; items: { title: string; result?: string }[] }[],
  note: "Results from our team’s prior professional experience, as listed in FG’s institutional portfolio.",
  allResults: { label: "Full list of results", href: `${fgTech}/resultados` },
  software: {
    label: "Software",
    titleThin: "Built by",
    titleBold: "FG Tech & Strategy Group.",
    text: "FG’s technology arm turns the same analysis into software: AI platforms, automation, dashboards and cybersecurity systems.",
    items: [
      {
        title: "Strategic and financial consulting with AI",
        text: "Valuation, restructuring, investment risk and cost of capital, automated with 10+ external integrations.",
        href: `${fgTech}/portfolio/plataforma-consultoria-estrategica-ia`,
      },
      {
        title: "AI agents for business automation",
        text: "Management systems and intelligent agents for administrative and support processes.",
        href: `${fgTech}/portfolio/agentes-ia-automacao-empresarial`,
      },
      {
        title: "Executive BI dashboards",
        text: "KPIs from different systems consolidated into management and executive views.",
        href: `${fgTech}/portfolio/business-intelligence-dashboards-executivos`,
      },
      {
        title: "Global cybersecurity training",
        text: "Cloud platform with gamification, quizzes and AI-assisted learning across regions.",
        href: `${fgTech}/portfolio/plataforma-treinamento-ciberseguranca`,
      },
      {
        title: "Industrial (OT) cybersecurity systems",
        text: "Security for operational technology, supporting investigations, reports and decisions.",
        href: `${fgTech}/portfolio/automacao-ciberseguranca-industrial-ot`,
      },
      {
        title: "Travel expense API with OCR",
        text: "Receipts read automatically, with cost centers, allocation and an approval flow.",
        href: `${fgTech}/portfolio/api-reembolso-despesas-viagem-ocr`,
      },
    ],
    cta: { label: "All software projects", href: `${fgTech}/portfolio` },
  },
};

export const leadership = {
  label: "Leadership",
  firstName: "Alessandro",
  lastName: "Fontenelle.",
  role: "Co-founder & Managing Partner",
  // versões geradas por scripts/optimize-photo.mjs: <photo>-{480,768}.{avif,webp,jpg}
  photo: "/images/alessandro-fontenelle",
  bio: "Co-founder and Managing Partner of FG Consultoria e Gestão Estratégica, with more than 30 years of hands-on experience in strategic planning, investment feasibility, corporate restructuring, mergers and acquisitions, business modeling and interim management for small, mid-sized and large groups. He has held C-level positions at Brazilian and multinational companies across many industries.",
  educationLabel: "Education",
  education: [
    { school: "Rotterdam School of Management", course: "MBA · Netherlands" },
    { school: "MIT", course: "CTO · Chief Technology Officer" },
    { school: "MIT", course: "Leadership & Innovation" },
    { school: "UCR · USA", course: "Specialization in computer networks" },
    { school: "PUC Minas", course: "B.Sc. in Computer Science" },
    { school: "FDC", course: "Risk, Compliance and Governance" },
    { school: "FDC", course: "Financial Management (postgraduate)" },
    { school: "FDC", course: "Executive Development Program" },
    { school: "FDC", course: "Board Member Development Program" },
  ],
};

export const closing = {
  lineThin: "Bring us the challenge.",
  lineBold: "Let’s build.",
  text: "Strategy, performance and M&A. Tell us what needs to evolve in your business.",
  cta: "Start a conversation",
};

export const footer = {
  tagline: "Consulting in strategic management, corporate performance, M&A and transformation. More than three decades helping Brazilian and multinational companies grow.",
  rights: "All rights reserved",
};
