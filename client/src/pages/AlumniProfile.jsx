import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { Alert, Badge, Card, PageLoader } from "../components/ui";
import RequestMentorshipButton from "../components/mentorship/RequestMentorshipButton";
import { employmentLabel } from "../utils/employment";

/**
 * One alumnus's public profile → GET /alumni/:userId
 * (an AlumniCard plus linkedin_url, employment_status, bio and achievements).
 * The phone number is never sent here; only admins see it.
 *
 * `userId` comes from the URL (/alumni/:userId) via useParams().
 */
export default function AlumniProfile() {
  const { userId } = useParams();
  const { data: alumnus, loading, error } = useApi(`/alumni/${userId}`);
  // A student can only request mentors from their own college
  const { user } = useAuth();
  const { data: me } = useApi(user.role === "student" ? "/profiles/me" : null);
  const myCollegeId = me?.profile?.institution?.id;

  if (loading) return <PageLoader />;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Alert>{error.status === 404 ? "This alumni profile does not exist." : error.message}</Alert>
        <Link to="/alumni" className="mt-4 inline-block text-sm font-semibold text-brand-dark hover:underline">
          ← Back to directory
        </Link>
      </div>
    );
  }

  const details = [
    { label: "College", value: alumnus.institution?.name },
    { label: "Branch", value: alumnus.branch },
    { label: "Graduated", value: alumnus.graduation_year },
    { label: "Currently", value: employmentLabel(alumnus.employment_status) },
    { label: "Company", value: alumnus.current_company },
    { label: "Job title", value: alumnus.job_title },
    { label: "Industry", value: alumnus.industry },
    { label: "Location", value: alumnus.location },
  ].filter((d) => d.value);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link to="/alumni" className="text-sm font-semibold text-brand-dark hover:underline">
        ← Back to directory
      </Link>

      <Card className="mt-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">{alumnus.full_name}</h1>
              {alumnus.is_verified && <Badge variant="verified">Verified Alumni</Badge>}
            </div>
            {(alumnus.job_title || alumnus.current_company) && (
              <p className="mt-1 font-semibold text-ink/80">
                {[alumnus.job_title, alumnus.current_company].filter(Boolean).join(" at ")}
              </p>
            )}
            <p className="mt-2 text-sm">
              {alumnus.available_for_mentoring
                ? "Open to mentoring students"
                : "Not taking mentees right now"}
            </p>
          </div>
          {(user.role !== "student" || me) && (
            <RequestMentorshipButton alumnus={alumnus} myCollegeId={myCollegeId} className="sm:shrink-0" />
          )}
        </div>

        <dl className="mt-6 grid gap-x-6 gap-y-3 border-t border-dashed border-line pt-6 sm:grid-cols-2">
          {details.map((d) => (
            <div key={d.label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-body/70">{d.label}</dt>
              <dd className="text-sm text-ink">{d.value}</dd>
            </div>
          ))}
        </dl>

        {alumnus.bio && (
          <div className="mt-6 border-t border-dashed border-line pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-body/70">About</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-ink">{alumnus.bio}</p>
          </div>
        )}

        {alumnus.achievements && (
          <div className="mt-6 border-t border-dashed border-line pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-body/70">Achievements</h2>
            <p className="mt-2 whitespace-pre-line text-sm text-ink">{alumnus.achievements}</p>
          </div>
        )}

        {alumnus.interests?.length > 0 && (
          <div className="mt-6 border-t border-dashed border-line pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-body/70">Interests</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {alumnus.interests.map((i) => (
                <li key={i}>
                  <Badge>{i}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        {alumnus.skills?.length > 0 && (
          <div className="mt-6 border-t border-dashed border-line pt-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-body/70">Skills and expertise</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {alumnus.skills.map((s) => (
                <li key={s.id}>
                  <Badge>{s.name}</Badge>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Only allow http(s) links: a "javascript:" URL here would run code on click */}
        {/^https?:\/\//i.test(alumnus.linkedin_url || "") && (
          <a
            href={alumnus.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-block text-sm font-semibold text-brand-dark hover:underline"
          >
            View LinkedIn profile ↗
          </a>
        )}
      </Card>
    </div>
  );
}
