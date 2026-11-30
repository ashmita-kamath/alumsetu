import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { Alert, Badge } from "../../components/ui";
import DashboardTile, { DashboardHero } from "./DashboardTile";
import VerificationCard from "../../components/verification/VerificationCard";

/**
 * Alumni home page.
 *
 * Shows whether the alumnus is verified. Only verified alumni appear
 * in mentor suggestions and can post jobs and events, so an unverified
 * alumnus gets a card to upload proof (VerificationCard).
 */
export default function AlumniDashboard() {
  const { user } = useAuth();
  const { data } = useApi("/profiles/me");
  const profile = data?.profile;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <DashboardHero
        eyebrow="Alumni dashboard"
        title={<>Hi, {user.full_name.split(" ")[0]} <span aria-hidden="true">👋</span></>}
        text="Thank you for giving back to your college community."
        bg="bg-mint"
      >
        {profile?.is_verified && <Badge variant="verified" className="border-2 !border-ink bg-card px-3 py-1 text-sm">Verified Alumni</Badge>}
        <Link to="/jobs/new" className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-marigold px-5 py-2.5 font-bold text-ink shadow-brut-sm press">
          Share a job <span aria-hidden="true">↗</span>
        </Link>
      </DashboardHero>

      {data && !profile && (
        <Alert variant="info" className="mt-6">
          Your profile is empty.{" "}
          <Link to="/profile/edit" className="font-semibold underline">
            Add your college, company and skills
          </Link>{" "}
          so students can find you.
        </Alert>
      )}

      {/* Unverified alumni with a profile can upload proof right here */}
      {profile && !profile.is_verified && <VerificationCard />}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardTile to="/mentorship/incoming" title="Mentorship requests" text="Accept or decline students who asked for your help." />
        <DashboardTile to="/alumni" title="Alumni directory" text="Reconnect with fellow alumni." />
        <DashboardTile to="/events" title="Events" text="Host or join meetups and webinars." />
        <DashboardTile to="/jobs" title="Jobs" text="Share openings and review applicants." />
        <DashboardTile to="/forum" title="Forum" text="Answer student questions and share advice." />
        <DashboardTile to="/profile/edit" title="Edit profile" text="Update your company, role and mentoring status." />
      </div>
    </div>
  );
}
