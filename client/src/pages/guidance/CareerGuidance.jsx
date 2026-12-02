import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import useApi from "../../hooks/useApi";
import { Alert, EmptyState, Spinner } from "../../components/ui";
import EventCard from "../../components/events/EventCard";
import PostPreviewList from "../../components/forum/PostPreviewList";

/**
 * Career guidance sessions (problem statement: "Build an Engagement Platform …
 * Career guidance sessions").
 *
 * Brings together everything that guides a student's career:
 *   – upcoming career guidance sessions hosted by alumni
 *     → GET /events?type=career_session&when=upcoming
 *   – a mentor, and a way to ask for guidance in the forum
 *   – the latest career questions → GET /posts?category=careers
 */
export default function CareerGuidance() {
  const { user } = useAuth();
  const { data, loading, error } = useApi("/events?type=career_session&when=upcoming&limit=6");
  const canHost = user.role === "alumni" || user.role === "admin";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <p className="eyebrow">Engagement platform</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Career guidance sessions</h1>
          <p className="mt-2 max-w-2xl">
            Alumni share how they chose their path, what to learn next and how to prepare. Join a session, get a
            mentor, or ask your question.
          </p>
        </div>
        {canHost && (
          <Link
            to="/events/new?type=career_session"
            className="rounded-full bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            Host a session
          </Link>
        )}
      </div>

      <section className="mt-10" aria-labelledby="upcoming-sessions">
        <h2 id="upcoming-sessions" className="font-display text-2xl font-bold">Upcoming sessions</h2>
        <div className="mt-4">
          {loading && !data ? (
            <div className="flex justify-center py-10">
              <Spinner size="lg" />
            </div>
          ) : error ? (
            <Alert>{error.message}</Alert>
          ) : data?.items.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No sessions scheduled yet"
              message="New career guidance sessions from alumni will show up here."
            />
          )}
        </div>
      </section>

      <section className="mt-12 grid gap-5 md:grid-cols-2" aria-label="More ways to get guidance">
        {user.role === "student" && (
          <Link to="/dashboard" className="panel group flex flex-col gap-2 p-6 press">
            <span className="font-display text-xl font-bold">Get a mentor</span>
            <span>See the alumni suggested for your skills and goal, and send a mentorship request.</span>
            <span className="mt-auto pt-2 font-semibold text-brand-dark">Your suggested mentors →</span>
          </Link>
        )}
        <Link to="/forum/new?category=careers" className="panel group flex flex-col gap-2 p-6 press">
          <span className="font-display text-xl font-bold">Ask for career guidance</span>
          <span>Post your question in the discussion forum. Alumni and seniors answer.</span>
          <span className="mt-auto pt-2 font-semibold text-brand-dark">Ask a question →</span>
        </Link>
      </section>

      <section className="mt-12" aria-labelledby="career-questions">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="career-questions" className="font-display text-2xl font-bold">Latest career questions</h2>
          <Link to="/forum?category=careers" className="font-semibold text-brand-dark hover:underline">
            See all →
          </Link>
        </div>
        <div className="mt-4">
          <PostPreviewList
            category="careers"
            emptyTitle="No career questions yet"
            emptyMessage="Be the first to ask the alumni for career guidance."
          />
        </div>
      </section>
    </div>
  );
}
