"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#samples", label: "Sample cases" },
  { href: "/#trust", label: "Why trust it" },
  { href: "/methodology", label: "Method" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-line/70 bg-paper/88 backdrop-blur-xl">
      <div className="container-x flex h-[70px] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-7 min-[900px]:flex" aria-label="Primary navigation">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[13.5px] font-semibold text-ink-soft/78 transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/analyze" className="btn-primary whitespace-nowrap !min-h-[42px] !px-4 !py-2.5 !text-[13.5px] sm:!px-5">
            <span className="sm:hidden">Analyze</span>
            <span className="hidden sm:inline">Open analyzer</span>
            <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} />
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line bg-paper-light text-ink min-[900px]:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="border-t border-line bg-paper-light min-[900px]:hidden">
          <nav className="container-x flex flex-col py-3" aria-label="Mobile navigation">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center justify-between border-b border-line/60 text-[15px] font-semibold text-ink last:border-b-0"
              >
                {link.label}
                <ArrowUpRight className="h-4 w-4 text-muted" />
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
