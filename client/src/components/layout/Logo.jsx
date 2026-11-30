/**
 * AlumSetu logo: a small bridge ("setu") sticker plus the word mark.
 * The SVG matches public/favicon.svg.
 */
export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0 -rotate-6 transition-transform group-hover:rotate-0" aria-hidden="true">
        <rect x="6" y="6" width="54" height="54" rx="14" fill="var(--color-ink)" />
        <rect x="3" y="3" width="54" height="54" rx="14" fill="var(--color-marigold)" stroke="var(--color-ink)" strokeWidth="4" />
        <path d="M13 40 Q30 14 47 40" fill="none" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" />
        <path d="M10 41 H50" stroke="var(--color-ink)" strokeWidth="5" strokeLinecap="round" />
        <path d="M22 41 V31 M30 41 V26 M38 41 V31" stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <span className="font-display text-2xl font-extrabold tracking-tight text-ink">
        Alum<span className="text-brand">Setu</span>
      </span>
    </span>
  );
}
