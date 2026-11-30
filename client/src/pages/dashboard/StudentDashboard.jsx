import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { Alert } from "../../components/ui";
import DashboardTile, { DashboardHero } from "./DashboardTile";
import SuggestedMentors from "../../components/alumni/SuggestedMentors";
import RequestMentorshipButton from "../../components/mentorship/RequestMentorshipButton";

/**
 * Student home page.
 *
 * – If the student has no profile yet, nudge them to create one,
 *   because mentor suggestions need their skills and career goal.
 * – Quick links to the main student features.
 * – AI mentor suggestions with score and reasons.
 */
export default function StudentDashboard() {
  const { user } = useAuth();
  const { data } = useApi("/profiles/me");
  const hasProfile = Boolean(data?.profile);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <DashboardHero
        eyebrow="Student dashboard"
        title={<>Hi, {user.full_name.split(" ")[0]} <span aria-hidden="true">👋</span></>}
        text="Your seniors are one message away. Find a mentor, ask the forum, or grab an opening."
        bg="bg-peach"
      >
        <Link to="/alumni" className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-marigold px-5 py-2.5 font-bold text-ink shadow-brut-sm press">
          Find a mentor <span aria-hidden="true">↗</span>
        </Link>
      </DashboardHero>

      {data && !hasProfile && (
        <Alert variant="info" className="mt-6">
          Your profile is empty.{" "}
          <Link to="/profile/edit" className="font-semibold underline">
            Add your skills and career goal
          </Link>{" "}
          to get mentor suggestions.
        </Alert>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardTile to="/alumni" title="Alumni directory" text="Search alumni by college, branch, company or skill." />
        <DashboardTile to="/mentorship/requests" title="My requests" text="Track the mentorship requests you have sent." />
        <DashboardTile to="/events" title="Events" text="Join webinars, meetups and career sessions." />
        <DashboardTile to="/jobs" title="Jobs" text="Apply for jobs, internships and referrals." />
        <DashboardTile to="/forum" title="Forum" text="Ask questions about careers, academics and placements." />
        <DashboardTile to="/profile/edit" title="Edit profile" text="Keep your skills and goals up to date." />
      </div>

      <SuggestedMentors
        renderAction={(match) => <RequestMentorshipButton alumnus={match.alumni} className="w-full" />}
      />
    </div>
  );
}
