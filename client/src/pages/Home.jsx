import { Link } from "react-router-dom";
import { Reveal } from "../components/ui";
import { Icon } from "../components/layout/Navbar";

/**
 * Landing page — the first thing a visitor sees.
 *
 * 1. Hero: headline, the two sign-up paths, and a sticker card showing what
 *    an AI mentor match looks like.
 * 2. A scrolling ticker band.
 * 3. How it works: three numbered steps.
 * 4. What you can do: one tile per feature.
 * 5. A band for alumni, then a final call to action.
 *
 * Fully static (no API calls), so it loads instantly.
 */

const TICKER = ["Find a mentor", "Ask the forum", "Get referred", "Join a meetup", "Give back", "Crack placements"];

const STEPS = [
  { n: "01", title: "Make your profile", text: "Add your college, branch, skills and the job you're aiming for.", bg: "bg-lavender" },
  { n: "02", title: "Get matched", text: "AlumSetu suggests verified alumni who fit your skills and goals, and says why.", bg: "bg-lime" },
  { n: "03", title: "Learn from seniors", text: "Request mentorship, join their webinars and apply to the jobs they share.", bg: "bg-pink" },
];

const FEATURES = [
  { icon: "people", title: "Alumni directory", text: "Search by college, branch, company or skill.", bg: "bg-sky", tilt: "hover:-rotate-1" },
  { icon: "inbox", title: "Mentorship", text: "Ask a senior for guidance and track every request.", bg: "bg-peach", tilt: "hover:rotate-1" },
  { icon: "chat", title: "Forum", text: "Careers, academics, placements. No question is too small.", bg: "bg-mint", tilt: "hover:-rotate-1" },
  { icon: "calendar", title: "Events", text: "Webinars, meetups and career sessions hosted by alumni.", bg: "bg-lavender", tilt: "hover:rotate-1" },
  { icon: "briefcase", title: "Jobs and referrals", text: "Openings posted by verified alumni. Apply in a click.", bg: "bg-lime", tilt: "hover:-rotate-1" },
  { icon: "shield", title: "Verified and safe", text: "Every alumnus is checked by the college. Abusive posts are blocked.", bg: "bg-pink", tilt: "hover:rotate-1" },
];

function MatchSticker() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Floating stickers */}
      <span
        className="absolute -right-1 -top-6 z-10 flex h-24 w-24 animate-float items-center justify-center rounded-full border-2 border-ink bg-pink text-center font-display text-sm font-extrabold leading-tight text-ink shadow-brut-sm [--tilt:12deg] sm:-right-6"
        aria-hidden="true"
      >
        AI
        <br />
        matched ✷
      </span>
      <span
        className="absolute -left-3 bottom-24 z-10 animate-float rounded-xl border-2 border-ink bg-lime px-3 py-1.5 text-sm font-bold text-ink shadow-brut-sm [--tilt:-8deg] [animation-delay:1.2s] sm:-left-8"
        aria-hidden="true"
      >
        verified ✓
      </span>

      <div className="sticker rotate-2 bg-lavender p-5 shadow-brut-lg transition-transform duration-300 hover:rotate-0 sm:p-6">
        {/* Right padding keeps the label clear of the "AI matched" badge */}
        <p className="eyebrow flex items-center gap-2 pr-20 sm:pr-16">
          <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-ink bg-lime" />
          Current mood: placement season
        </p>

        <div className="mt-4 rounded-2xl border-2 border-ink bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-marigold font-display text-lg font-extrabold text-ink">
              RM
            </span>
            <div className="min-w-0">
              <p className="font-display text-lg font-bold text-ink">Rahul Meena</p>
              <p className="truncate text-sm">Data Engineer · GEC Ajmer, 2021</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm font-bold text-ink">
              <span>Match score</span>
              <span>87%</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper">
              <div className="h-full w-[87%] rounded-full bg-brand" />
            </div>
          </div>
          <ul className="mt-3 space-y-1 text-sm">
            <li>✓ 3 shared skills: Python, SQL, Spark</li>
            <li>✓ Same branch (CSE)</li>
          </ul>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-card px-4 py-3">
          <div className="flex -space-x-2" aria-hidden="true">
            {[["bg-pink", "P"], ["bg-lime", "A"], ["bg-sky", "+9"]].map(([bg, t]) => (
              <span key={t} className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink text-xs font-bold text-ink ${bg}`}>
                {t}
              </span>
            ))}
          </div>
          <p className="text-sm font-bold text-ink">seniors from your college</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
        <div className="animate-pop-in">
          <p className="eyebrow inline-flex items-center gap-2 rounded-full border-2 border-ink bg-card px-3 py-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-pink ring-2 ring-ink" />
            Rajasthan&apos;s technical colleges
          </p>
          <h1 className="mt-6 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            Your seniors
            <br />
            <span className="text-brand">
              have the <span className="scribble">map.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed">
            AlumSetu connects students with verified alumni for mentorship, jobs, events and honest career
            advice. One bridge, every college.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-marigold px-6 py-3 font-bold text-ink shadow-brut press"
            >
              Join as a student <span aria-hidden="true">↗</span>
            </Link>
            <Link
              to="/register?role=alumni"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-card px-6 py-3 font-bold text-ink shadow-brut press"
            >
              I&apos;m an alumnus <span aria-hidden="true">→</span>
            </Link>
          </div>
          <p className="mt-5 text-sm">
            Already on AlumSetu?{" "}
            <Link to="/login" className="font-bold text-brand-dark underline underline-offset-4">
              Log in
            </Link>
          </p>
        </div>

        <MatchSticker />
      </section>

      {/* ── Ticker ── */}
      <div className="-rotate-1 overflow-hidden border-y-2 border-ink bg-lime py-3" aria-hidden="true">
        <div className="flex w-max animate-marquee">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="eyebrow flex items-center gap-6 whitespace-nowrap px-3 text-sm">
              {t} <span className="text-brand">✷</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── How it works ── */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <p className="eyebrow">Three steps. Zero awkward cold DMs.</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">How it works</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={i * 120}>
              <div className={`sticker h-full p-6 press ${s.bg}`}>
                <p className="font-display text-4xl font-extrabold text-brand">{s.n}</p>
                <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                <p className="mt-2">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section className="mx-auto max-w-6xl px-4 pb-20">
        <Reveal>
          <p className="eyebrow">Everything in one place</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">What you can do</h2>
        </Reveal>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <Link
                to="/register"
                className={`sticker group flex h-full flex-col gap-3 bg-card p-6 transition-transform duration-200 ${f.tilt} press`}
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-ink text-ink transition-transform group-hover:-rotate-6 ${f.bg}`}>
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="text-xl font-bold">{f.title}</h3>
                <p>{f.text}</p>
                <span className="mt-auto pt-2 text-sm font-bold text-brand-dark">
                  Try it <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── For alumni ── */}
      <section className="border-y-2 border-ink bg-ink">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="eyebrow !text-lime">For alumni</p>
            <h2 className="mt-3 font-display text-4xl font-extrabold !text-white sm:text-5xl">
              Ten minutes a week can change a junior&apos;s career.
            </h2>
            <p className="mt-4 max-w-xl text-white/80">
              Answer a forum question, host a webinar, or share a referral. Get your verified badge from your college.
            </p>
          </Reveal>
          <Reveal delay={150} className="md:justify-self-end">
            <Link
              to="/register?role=alumni"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-lime px-6 py-3 font-bold text-ink shadow-[4px_4px_0_0_var(--color-marigold)] transition-transform hover:-translate-y-0.5"
            >
              Join as an alumnus <span aria-hidden="true">↗</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Final call to action ── */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Reveal>
          <div className="sticker relative overflow-hidden bg-marigold px-6 py-12 text-center shadow-brut-lg sm:px-12">
            <span className="absolute -left-6 -top-6 h-24 w-24 rounded-full border-2 border-ink bg-pink" aria-hidden="true" />
            <span className="absolute -bottom-8 -right-4 h-28 w-28 rotate-12 rounded-3xl border-2 border-ink bg-lavender" aria-hidden="true" />
            <h2 className="relative font-display text-4xl font-extrabold sm:text-5xl">Ready to cross the bridge?</h2>
            <p className="relative mx-auto mt-3 max-w-md text-ink/80">
              It&apos;s free for every student and alumnus of Rajasthan&apos;s technical colleges.
            </p>
            <Link
              to="/register"
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-brand px-7 py-3 font-bold text-white shadow-brut press"
            >
              Create my account <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
