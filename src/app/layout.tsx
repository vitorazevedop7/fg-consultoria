import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { siteUrl } from "@/content/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const description =
  "Strategy consulting to accelerate growth and maximize value. Strategic planning, corporate performance, M&A, restructuring and digital transformation for more than 30 years.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "FG Consultoria — Strategic Management, Performance & M&A",
  description,
  applicationName: "FG Consultoria",
  alternates: { canonical: "/" },
  authors: [{ name: "FG Consultoria", url: siteUrl }],
  formatDetection: { telephone: false, email: false, address: false },
  keywords: [
    "strategy consulting",
    "strategic management",
    "corporate performance",
    "M&A",
    "mergers and acquisitions",
    "corporate restructuring",
    "strategic planning",
    "due diligence",
    "digital transformation",
    "Brazil",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "FG Consultoria",
    title: "FG Consultoria — Strategy that creates value.",
    description,
  },
  twitter: {
    card: "summary_large_image",
    title: "FG Consultoria — Strategy that creates value.",
    description,
  },
  // Prévias (SITE_NOINDEX=1) ficam fora dos buscadores para não competir com o site oficial.
  robots: process.env.SITE_NOINDEX === "1" ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: "#091a38",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrains.variable} antialiased`}
    >
      <body className="min-h-svh bg-ink text-white">
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}.line-mask>span{transform:none!important}[data-rule]{transform:none!important}`}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
