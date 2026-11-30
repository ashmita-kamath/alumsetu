import { Link } from "react-router-dom";
import { Badge, Card } from "../ui";

/**
 * One alumnus in the directory grid or in mentor suggestions.
 * `alumnus` is the AlumniCard object from docs/API.md.
 *
 * The verified badge uses an icon + the word "Verified", so it does
 * not rely on colour alone.
 */
// Each person gets the same pastel every time, picked from their name
const AVATAR_COLOURS = ["bg-pink", "bg-lime", "bg-sky", "bg-peach", "bg-lavender", "bg-mint", "bg-marigold"];
function avatarColour(name = "") {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLOURS[hash % AVATAR_COLOURS.length];
}

export default function AlumniCard({ alumnus, children }) {
  const role = [alumnus.job_title, alumnus.current_company].filter(Boolean).join(" at ");

  return (
    <Card className="group flex h-full flex-col gap-3 transition-transform duration-200 hover:-translate-y-1 hover:shadow-brut-lg">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-lg font-extrabold text-ink transition-transform group-hover:-rotate-6 ${avatarColour(alumnus.full_name)}`}
          aria-hidden="true"
        >
          {alumnus.full_name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <Link
            to={`/alumni/${alumnus.user_id}`}
            className="font-display text-lg font-bold leading-tight text-ink underline-offset-4 hover:text-brand-dark hover:underline"
          >
            {alumnus.full_name}
          </Link>
          {role && <p className="line-clamp-2 text-sm font-semibold text-ink/80">{role}</p>}
        </div>
        {alumnus.is_verified && <Badge variant="verified">Verified</Badge>}
      </div>

      <p className="text-sm">
        {alumnus.institution?.name}
        <br />
        {alumnus.branch} · Class of {alumnus.graduation_year}
        {alumnus.location && <> · {alumnus.location}</>}
      </p>

      {alumnus.skills?.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Skills">
          {alumnus.skills.slice(0, 6).map((s) => (
            <li key={s.id}>
              <Badge>{s.name}</Badge>
            </li>
          ))}
          {alumnus.skills.length > 6 && (
            <li>
              <Badge>+{alumnus.skills.length - 6}</Badge>
            </li>
          )}
        </ul>
      )}

      {/* Optional extra content, e.g. match reasons on the dashboard */}
      {children && <div className="mt-auto">{children}</div>}
    </Card>
  );
}
