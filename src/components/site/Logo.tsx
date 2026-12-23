import Link from "next/link";

export function Logo({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5 rounded-lg" aria-label="ScamDecoder home">
      <span
        className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-[11px] transition-transform duration-200 group-hover:-rotate-3 ${
          dark ? "bg-paper-light text-ink" : "bg-ink text-paper-light"
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="h-[23px] w-[23px]" fill="none">
          <path d="M7 12.5V9.8A2.8 2.8 0 0 1 9.8 7h2.7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M19.5 7h2.7A2.8 2.8 0 0 1 25 9.8v2.7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M25 19.5v2.7a2.8 2.8 0 0 1-2.8 2.8h-2.7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12.5 25H9.8A2.8 2.8 0 0 1 7 22.2v-2.7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M11 16h10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" opacity="0.92" />
          <circle cx="16" cy="16" r="2.2" fill={dark ? "#e24a2a" : "#d9f36b"} />
        </svg>
      </span>
      <span
        className={`text-[18px] font-extrabold leading-none tracking-[-0.035em] ${dark ? "text-paper-light" : "text-ink"}`}
      >
        Scam<span className={dark ? "text-lime" : "text-signal"}>Decoder</span>
      </span>
    </Link>
  );
}
