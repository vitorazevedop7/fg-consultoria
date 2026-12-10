import { BrandIntro } from "@/components/BrandIntro";
import { Effects } from "@/components/Effects";
import { SilkBackground } from "@/components/SilkBackground";
import { Header } from "@/components/Header";
import { ContactDialog } from "@/components/ContactDialog";
import { Hero } from "@/components/sections/Hero";
import { Manifesto } from "@/components/sections/Manifesto";
import { Clients } from "@/components/sections/Clients";
import { About } from "@/components/sections/About";
import { Method } from "@/components/sections/Method";
import { Services } from "@/components/sections/Services";
import { Cases } from "@/components/sections/Cases";
import { Leadership } from "@/components/sections/Leadership";
import { Footer } from "@/components/sections/Footer";
import { contact, intro } from "@/content/site";
import { INTRO_SCRIPT } from "@/lib/intro";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "FG Consultoria",
  alternateName: "Fontenelle & Giannetti",
  url: "https://fgconsultoria.com",
  description:
    "Consulting in strategic management, corporate performance, M&A, restructuring and digital transformation.",
  email: contact.email,
  telephone: `+${contact.whatsappNumber}`,
  areaServed: "BR",
  founder: { "@type": "Person", name: contact.person, jobTitle: contact.role },
  sameAs: [contact.linkedin],
};

export default function Home() {
  return (
    <>
      {/* decide a abertura antes do primeiro paint (ver src/lib/intro.ts); o palco vem logo em
          seguida para a cortina existir em qualquer quadro pintado durante o carregamento */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <BrandIntro line={intro.line} />
      <a
        href="#main-content"
        className="sr-only z-[100] bg-white px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SilkBackground />
      <Header />
      <main id="main-content">
        <Hero />
        <Manifesto />
        <Clients />
        <About />
        <Method />
        <Services />
        <Cases />
        <Leadership />
      </main>
      <Footer />
      <ContactDialog />
      <Effects />
    </>
  );
}
