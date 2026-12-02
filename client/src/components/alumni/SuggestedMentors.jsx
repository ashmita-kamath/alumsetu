import { Link } from "react-router-dom";
import useApi from "../../hooks/useApi";
import { Alert, Spinner } from "../ui";
import AlumniCard from "./AlumniCard";

/**
 * "Suggested mentors" on the student dashboard → GET /matches?limit=5.
 *
 * The backend ranks verified alumni who are open to mentoring:
 *   score = 0.4 × skill overlap + 0.2 × shared interests + 0.2 × career path
 *         + 0.1 × same industry + 0.1 × same branch
 * and sends back human-readable `reasons`, which we show so the
 * student understands WHY each person was suggested.
 *
 * An empty list means the student has no skills, interests, career goal
 * or target industry yet, so we ask them to complete their profile.
 *
 * `renderAction(match)` lets the parent add a button to each card
 * (the dashboard uses it for "Request mentorship").
 */
export default function SuggestedMentors({ renderAction }) {
  const { data: matches, loading, error } = useApi("/matches?limit=5");

  return (
    <section className="mt-14" aria-labelledby="suggested-mentors">
      <p className="eyebrow flex items-center gap-2">
        <span className="rounded-full border-[1.5px] border-line bg-clay px-2 py-0.5 !tracking-normal">AI</span>
        Picked for you
      </p>
      <h2 id="suggested-mentors" className="mt-2 font-display text-3xl font-bold">
        Suggested mentors
      </h2>
      <p className="mt-1">Matched on your skills, interests, career path, industry and branch.</p>

      <div className="mt-4">
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner size="lg" />
          </div>
        ) : error ? (
          <Alert>{error.message}</Alert>
        ) : matches.length === 0 ? (
          <Alert variant="info">
            No suggestions yet.{" "}
            <Link to="/profile/edit" className="font-semibold underline">
              Complete your profile
            </Link>{" "}
            with your skills, interests and career goal to get mentor suggestions.
          </Alert>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <AlumniCard key={m.alumni.user_id} alumnus={m.alumni}>
                <MatchDetails match={m} />
                {renderAction && <div className="mt-4">{renderAction(m)}</div>}
              </AlumniCard>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Score bar + the list of reasons for one match. */
function MatchDetails({ match }) {
  const percent = Math.round(match.score * 100);

  return (
    <div className="rounded-xl border-[1.5px] border-line bg-paper p-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-ink">Match score</span>
        <span className="font-display text-lg font-bold text-brand-dark">{percent}%</span>
      </div>
      <div
        className="mt-1 h-3 overflow-hidden rounded-full border-[1.5px] border-line bg-card"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Match score"
      >
        <div className="h-full rounded-r-full bg-brand transition-[width] duration-700" style={{ width: `${percent}%` }} />
      </div>
      <ul className="mt-3 flex flex-col gap-1 text-sm">
        {match.reasons.map((r) => (
          <li key={r} className="flex gap-2">
            <span className="font-bold text-green-700" aria-hidden="true">
              ✓
            </span>
            {r}
          </li>
        ))}
      </ul>
    </div>
  );
}
