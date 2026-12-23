import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="no-print relative overflow-hidden bg-ink text-paper-light">
      <div className="bg-grid-dark pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-x relative py-14 lg:py-16">
        <div className="grid gap-10 border-b border-white/10 pb-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Logo dark />
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-paper-light/65">
              Don&apos;t guess. Decode. Paste the message that feels off, see the scammer&apos;s playbook, and get a
              calm plan for what to do next.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[12.5px] text-paper-light/72">
              <ShieldCheck className="h-4 w-4 text-lime" />
              Decision aid, not a guarantee. No message is stored.
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            <div>
              <p className="eyebrow text-paper-light/40">Product</p>
              <ul className="mt-4 space-y-3 text-[14px] text-paper-light/70">
                <li>
                  <Link href="/analyze" className="transition-colors hover:text-white">
                    Analyzer
                  </Link>
                </li>
                <li>
                  <Link href="/#samples" className="transition-colors hover:text-white">
                    Sample cases
                  </Link>
                </li>
                <li>
                  <Link href="/#how-it-works" className="transition-colors hover:text-white">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/methodology" className="transition-colors hover:text-white">
                    Method &amp; evaluation
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="eyebrow text-paper-light/40">Trust</p>
              <ul className="mt-4 space-y-3 text-[14px] text-paper-light/70">
                <li>No links opened</li>
                <li>No messages stored</li>
                <li>Works without an API key</li>
                <li>English &amp; हिंदी</li>
              </ul>
            </div>
            <div>
              <p className="eyebrow text-paper-light/40">Project</p>
              <ul className="mt-4 space-y-3 text-[14px] text-paper-light/70">
                <li>
                  <Link href="/methodology#limits" className="transition-colors hover:text-white">
                    Limitations
                  </Link>
                </li>
                {SITE.githubUrl ? (
                  <li>
                    <a
                      href={SITE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-white"
                    >
                      GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ) : null}
                <li>
                  <Link href="/analyze" className="transition-colors hover:text-white">
                    Try ScamDecoder
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-7 text-[12.5px] text-paper-light/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ScamDecoder · Built for {SITE.event} · {SITE.track}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.13em]">Four agents. Real evidence. One clear answer.</p>
        </div>
      </div>
    </footer>
  );
}
