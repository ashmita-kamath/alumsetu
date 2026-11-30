import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { Alert, Card, Spinner } from "../../components/ui";
import DashboardTile, { DashboardHero } from "./DashboardTile";

/**
 * Admin home → GET /admin/stats.
 *
 * Shows platform numbers as cards. The two that need action
 * (pending verifications, pending reports) link straight to their queue
 * and are highlighted when something is waiting.
 */
const STAT_CARDS = [
  { key: "students", label: "Students", bg: "bg-peach" },
  { key: "alumni", label: "Alumni", bg: "bg-sky" },
  { key: "verified_alumni", label: "Verified alumni", bg: "bg-mint" },
  { key: "mentorships", label: "Mentorship requests", bg: "bg-lavender" },
  { key: "events", label: "Events", bg: "bg-pink" },
  { key: "jobs", label: "Jobs posted", bg: "bg-lime" },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const { data: stats, loading, error } = useApi("/admin/stats");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <DashboardHero eyebrow={`Signed in as ${user.full_name}`} title="Admin dashboard" text="Verify alumni, keep the forum safe and track every alumnus." bg="bg-sky" />

      {error && <Alert className="mt-6">{error.message}</Alert>}

      {/* Needs attention */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <ActionCard to="/admin/verifications" label="Verifications waiting" value={stats?.pending_verifications} loading={loading} />
        <ActionCard to="/admin/reports" label="Reports waiting" value={stats?.pending_reports} loading={loading} />
      </div>

      {/* Platform numbers */}
      <h2 className="mt-12 font-display text-2xl font-extrabold">Platform at a glance</h2>
      <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {STAT_CARDS.map((s) => (
          <Card key={s.key} className={`p-4 ${s.bg}`}>
            <dt className="eyebrow !text-[0.65rem] !tracking-[0.12em]">{s.label}</dt>
            <dd className="mt-2 font-display text-4xl font-extrabold text-ink">
              {loading ? <Spinner size="sm" /> : stats?.[s.key] ?? "–"}
            </dd>
          </Card>
        ))}
      </dl>

      <h2 className="mt-12 font-display text-2xl font-extrabold">Manage</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardTile to="/admin/alumni" title="Alumni database" text="Contact details, batch and employment of every alumnus. Download as CSV." />
        <DashboardTile to="/admin/users" title="Users" text="Search accounts and suspend or re-activate them." />
        <DashboardTile to="/admin/institutions" title="Colleges" text="See the college list and add new colleges." />
        <DashboardTile to="/forum" title="Forum" text="Read discussions; hidden posts are visible to you." />
        <DashboardTile to="/events" title="Events" text="See and manage all events." />
        <DashboardTile to="/jobs" title="Jobs" text="See and remove job posts." />
      </div>
    </div>
  );
}

/** A big number that links to a queue. Turns marigold when something is waiting. */
function ActionCard({ to, label, value, loading }) {
  const waiting = value > 0;
  return (
    <Link to={to} className="group block">
      <div className={`sticker p-6 press ${waiting ? "bg-marigold" : "bg-card"}`}>
        <p className="flex items-center gap-2 text-sm font-bold text-ink">
          {waiting && <span className="h-2.5 w-2.5 animate-pulse rounded-full border border-ink bg-pink" aria-hidden="true" />}
          {label}
        </p>
        <p className="mt-1 font-display text-5xl font-extrabold text-ink">{loading ? <Spinner /> : value ?? "–"}</p>
        <p className="mt-2 text-sm font-bold text-ink underline-offset-4 group-hover:underline">
          {waiting ? "Review now →" : "Open queue →"}
        </p>
      </div>
    </Link>
  );
}
