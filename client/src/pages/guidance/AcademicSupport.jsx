import { Link } from "react-router-dom";
import PostPreviewList from "../../components/forum/PostPreviewList";

/**
 * Academic support (problem statement: "Build an Engagement Platform …
 * Academic support").
 *
 * Students ask about subjects, labs, projects and exams; seniors who studied
 * the same branch answer. Built on the discussion forum's "academics" category
 * → GET /posts?category=academics, and POST /posts from /forum/new.
 */
export default function AcademicSupport() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <p className="eyebrow">Engagement platform</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">Academic support</h1>
          <p className="mt-2 max-w-2xl">
            Stuck on a subject, a lab or a project? Ask the seniors who studied the same branch, and help juniors
            with what you already know.
          </p>
        </div>
        <Link
          to="/forum/new?category=academics"
          className="rounded-full bg-brand px-6 py-3 font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          Ask an academic question
        </Link>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="academic-questions">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="academic-questions" className="font-display text-2xl font-bold">Recent questions</h2>
            <Link to="/forum?category=academics" className="font-semibold text-brand-dark hover:underline">
              See all →
            </Link>
          </div>
          <div className="mt-4">
            <PostPreviewList
              category="academics"
              limit={8}
              emptyTitle="No academic questions yet"
              emptyMessage="Ask about a subject, a lab or a project, and seniors will answer."
            />
          </div>
        </section>

        <aside className="flex flex-col gap-5">
          <div className="panel p-6">
            <h2 className="font-display text-xl font-bold">Find a senior from your branch</h2>
            <p className="mt-2 text-sm">
              Search the alumni directory by college, branch or skill, then ask them for help.
            </p>
            <Link to="/alumni" className="mt-4 inline-block font-semibold text-brand-dark hover:underline">
              Open the alumni directory →
            </Link>
          </div>
          <div className="panel p-6">
            <h2 className="font-display text-xl font-bold">Good questions get answers</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              <li>Name the subject and your semester.</li>
              <li>Say what you have tried already.</li>
              <li>One question per post.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
