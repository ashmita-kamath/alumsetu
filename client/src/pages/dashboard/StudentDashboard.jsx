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
 *   because mentor suggestions need their skills, interests and career goal.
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
        bg="bg-sand"
      >
        <Link to="/alumni" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark">
          Find a mentor <span aria-hidden="true">↗</span>
        </Link>
      </DashboardHero>

      {data && !hasProfile && (
        <Alert variant="info" className="mt-6">
          Your profile is empty.{" "}
          <Link to="/profile/edit" className="font-semibold underline">
            Add your skills, interests and career goal
          </Link>{" "}
          to get mentor suggestions.
        </Alert>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardTile to="/alumni" title="Alumni directory" text="Search alumni by college, branch, company or skill." />
        <DashboardTile to="/mentorship/requests" title="Mentorship program" text="Track the mentorship requests you have sent." />
        <DashboardTile to="/career-guidance" title="Career guidance sessions" text="Sessions by alumni, and answers to your career questions." />
        <DashboardTile to="/academic-support" title="Academic support" text="Help with subjects, labs and projects from seniors." />
        <DashboardTile to="/events" title="Interaction events" text="Alumni meetups, online webinars and panel discussions." />
        <DashboardTile to="/jobs" title="Placement assistance" text="Apply for jobs, internships and referrals." />
        <DashboardTile to="/forum" title="Discussion forum" text="Talk with students and alumni." />
        <DashboardTile to="/profile/edit" title="Edit profile" text="Keep your skills, interests and goals up to date." />
      </div>

      <SuggestedMentors
        renderAction={(match) => <RequestMentorshipButton alumnus={match.alumni} className="w-full" />}
      />
    </div>
  );
}
