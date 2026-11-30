import { Link } from "react-router-dom";
import { Icon } from "../../components/layout/Navbar";

// Icon and pastel colour for each page a tile can link to
const LOOK = {
  "/alumni": ["people", "bg-sky"],
  "/admin/alumni": ["table", "bg-sky"],
  "/mentorship/requests": ["inbox", "bg-peach"],
  "/mentorship/incoming": ["inbox", "bg-peach"],
  "/events": ["calendar", "bg-lavender"],
  "/jobs": ["briefcase", "bg-lime"],
  "/forum": ["chat", "bg-mint"],
  "/profile/edit": ["user", "bg-pink"],
  "/admin/users": ["user", "bg-pink"],
  "/admin/institutions": ["home", "bg-peach"],
};

/** A clickable card on a dashboard that links to another page. */
export default function DashboardTile({ to, title, text }) {
  const [icon, bg] = LOOK[to] || ["home", "bg-lavender"];
  return (
    <Link to={to} className="sticker group flex h-full items-start gap-4 bg-card p-5 press">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-ink text-ink transition-transform group-hover:-rotate-6 ${bg}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 font-display text-lg font-bold text-ink">
          {title}
          <span className="text-brand opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true">→</span>
        </span>
        <span className="mt-1 block text-sm">{text}</span>
      </span>
    </Link>
  );
}

/**
 * The big coloured greeting at the top of each dashboard.
 * `children` go on the right (a badge or a main action).
 */
export function DashboardHero({ eyebrow, title, text, bg = "bg-peach", children }) {
  return (
    <div className={`sticker relative overflow-hidden px-6 py-8 shadow-brut-lg sm:px-10 ${bg}`}>
      <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-2 border-ink/15 bg-card/40" aria-hidden="true" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold leading-none sm:text-5xl">{title}</h1>
          {text && <p className="mt-3 max-w-xl text-ink/80">{text}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
