/**
 * AlumSetu logo: a jharokha (arch) in terracotta, sandstone and blue pottery,
 * plus the word mark. The SVG matches public/favicon.svg.
 */
export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden="true">
        <path d="M4 37V18C4 9 11 3 20 3s16 6 16 15v19z" fill="var(--color-brand)" />
        <path d="M10 37V20c0-6 4.5-10 10-10s10 4 10 10v17z" fill="var(--color-paper)" />
        <path d="M14 37V22c0-3.5 2.6-6 6-6s6 2.5 6 6v15z" fill="var(--color-indigo)" />
      </svg>
      <span className="font-display text-2xl font-bold tracking-tight text-ink">AlumSetu</span>
    </span>
  );
}
