import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Logo } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found — FG Consultoria",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-svh flex-col bg-[radial-gradient(ellipse_at_70%_20%,#183a78_0%,#0d2248_45%,#091a38_80%)]">
      <div className="container-x flex h-[88px] items-center">
        <Link href="/">
          <Logo />
          <span className="sr-only">, home</span>
        </Link>
      </div>
      <div className="container-x flex flex-1 flex-col justify-center pb-24">
        <p className="label-mono flex items-center gap-3 text-white/55">
          <span className="h-px w-8 bg-brand" aria-hidden="true" />
          Error 404
        </p>
        <h1 className="mt-7 text-[clamp(2.6rem,7vw,7rem)] leading-[0.9] tracking-[-0.045em] uppercase">
          <span className="block font-thin">Page</span>
          <span className="block font-bold">
            not found<span className="text-brand">.</span>
          </span>
        </h1>
        <p className="mt-8 max-w-[48ch] text-[16px] leading-relaxed text-white/65">
          The page you are looking for does not exist or has moved.
        </p>
        <Link
          href="/"
          className="group mt-10 inline-flex h-12 w-fit items-center gap-4 bg-white px-6 text-[14px] font-medium text-ink transition-colors hover:bg-brand"
        >
          Back to home
          <ArrowUpRight />
        </Link>
      </div>
    </main>
  );
}
