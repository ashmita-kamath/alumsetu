import { Link } from "react-router-dom";
import { Icon } from "../../components/layout/Navbar";

// Icon and soft tint for each page a tile can link to
const LOOK = {
  "/alumni": ["people", "bg-sky"],
  "/admin/alumni": ["table", "bg-sky"],
  "/mentorship/requests": ["inbox", "bg-sand"],
  "/mentorship/incoming": ["inbox", "bg-sand"],
  "/events": ["calendar", "bg-dusk"],
  "/jobs": ["briefcase", "bg-sun"],
  "/forum": ["chat", "bg-sage"],
  "/career-guidance": ["compass", "bg-sky"],
  "/academic-support": ["book", "bg-sun"],
  "/profile/edit": ["user", "bg-clay"],
  "/admin/users": ["user", "bg-clay"],
};

/** A clickable card on a dashboard that links to another page. */
export default function DashboardTile({ to, title, text }) {
  const [icon, bg] = LOOK[to] || ["home", "bg-dusk"];
  return (
    <Link to={to} className="panel group flex h-full items-start gap-4 bg-card p-5 press">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-indigo transition-transform group-hover:scale-110 ${bg}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 font-display text-lg font-bold text-ink">
          {title}
          <span className="text-brand opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true">→</span>
        </span>
        <span className="mt-1 block">{text}</span>
      </span>
    </Link>
  );
}

/**
 * The greeting at the top of each dashboard: a tinted card with a
 * block-print strip on top and a faint jharokha arch on the right.
 * `children` go on the right (a badge or a main action).
 */
export function DashboardHero({ eyebrow, title, text, bg = "bg-sand", children }) {
  return (
    <div className={`panel relative overflow-hidden shadow-soft ${bg}`}>
      <div className="print-strip" aria-hidden="true" />
      <span className="arch absolute -bottom-6 right-8 hidden h-44 w-32 border-[10px] border-card/60 md:block" aria-hidden="true" />
      <div className="relative flex flex-col gap-6 px-6 py-8 sm:px-10 md:flex-row md:items-end md:justify-between md:pr-52">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">{title}</h1>
          {text && <p className="mt-3 max-w-xl text-ink/80">{text}</p>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
      </div>
    </div>
  );
}
