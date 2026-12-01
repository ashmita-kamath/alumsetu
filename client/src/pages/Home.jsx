import { Link } from "react-router-dom";
import { Reveal } from "../components/ui";
import { Icon } from "../components/layout/Navbar";

/**
 * Landing page — the first thing a visitor sees ("Rajasthan Heritage" look).
 *
 * 1. Hero: headline, the two sign-up paths, and a jharokha (arch) frame
 *    showing what an AI mentor match looks like.
 * 2. Three steps across the bridge, numbered in Devanagari.
 * 3. What you can do: one tile per feature.
 * 4. A band for alumni, then a final call to action.
 *
 * Fully static (no API calls), so it loads instantly.
 */

const STEPS = [
  { n: "१", title: "Make your profile", text: "Your college, branch, skills and the job you're aiming for." },
  { n: "२", title: "Get matched", text: "Verified alumni who fit your skills and goals, and the reasons why." },
  { n: "३", title: "Learn and grow", text: "Mentorship, alumni webinars and the jobs they share." },
];

const FEATURES = [
  { icon: "chat", title: "Discussion forums", text: "Students and alumni talk about careers, academics and placements.", bg: "bg-sage" },
  { icon: "inbox", title: "Mentorship programs", text: "AI suggests alumni who match your skills and goals. Request a mentor.", bg: "bg-clay" },
  { icon: "compass", title: "Career guidance sessions", text: "Alumni share real-world insight and career advice.", bg: "bg-sky" },
  { icon: "briefcase", title: "Placement assistance", text: "Jobs, internships and referrals from verified alumni.", bg: "bg-sand" },
  { icon: "book", title: "Academic support", text: "Help with subjects, labs and projects from seniors.", bg: "bg-sun" },
  { icon: "calendar", title: "Interaction events", text: "Alumni meetups, online webinars and panel discussions.", bg: "bg-dusk" },
];

function MatchArch() {
  return (
    <div className="mx-auto w-full max-w-[420px]">
      <div className="arch flex flex-col gap-4 border-[6px] border-marigold bg-indigo px-6 pb-6 pt-20 shadow-soft-lg sm:px-7">
        <p className="text-center font-display text-2xl text-paper">Your mentor match</p>
        <div className="flex flex-col gap-3.5 rounded-2xl bg-card p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marigold font-bold text-ink">RM</span>
            <div className="min-w-0">
              <p className="text-lg font-bold text-ink">Rahul Meena</p>
              <p className="truncate">Data Engineer · GEC Ajmer</p>
            </div>
          </div>
          <div className="flex justify-between font-semibold text-ink">
            <span>Match</span>
            <span className="text-brand-dark">87%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-sand">
            <div className="h-full w-[87%] rounded-full bg-brand" />
          </div>
          <p>Python · SQL · Spark · same branch</p>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* ── Hero ── */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 pt-12 lg:grid-cols-[1.15fr_1fr] lg:pt-16">
        <div className="animate-pop-in">
          <p className="text-base font-semibold tracking-[0.08em] text-indigo" lang="hi">
            पूर्व छात्र · छात्र · एक सेतु
          </p>
          <h1 className="mt-4 font-display text-5xl font-bold leading-[1.02] sm:text-6xl">
            A bridge between <em className="text-brand">seniors</em> and the students who follow
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed">
            For the technical colleges of Rajasthan, from Jodhpur to Kota. Find a mentor, join a meetup, get referred.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/register" className="rounded-full bg-brand px-7 py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark">
              Join as a student
            </Link>
            <Link
              to="/register?role=alumni"
              className="rounded-full bg-indigo px-7 py-3.5 font-semibold text-white transition-colors hover:bg-[#162c4f]"
            >
              I&apos;m an alumnus
            </Link>
          </div>
          <p className="mt-5">
            Already on AlumSetu?{" "}
            <Link to="/login" className="font-semibold text-brand-dark underline underline-offset-4">
              Log in
            </Link>
          </p>
        </div>

        <MatchArch />
      </section>

      {/* ── How it works ── */}
      <section className="border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="mt-2 font-display text-4xl font-bold">Three steps across the bridge</h2>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 120}>
                <div className="arch flex h-full flex-col gap-2 border-[1.5px] border-line bg-paper px-6 pb-7 pt-12 text-center">
                  {/* Mukta has Devanagari digits; Fraunces does not */}
                  <span className="font-body text-5xl font-bold leading-none text-brand" lang="hi" aria-hidden="true">{s.n}</span>
                  <h3 className="text-xl font-bold">{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <Reveal>
          <p className="eyebrow">The engagement platform</p>
          <h2 className="mt-2 font-display text-4xl font-bold">What you can do</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 100}>
              <Link to="/register" className="panel group flex h-full flex-col gap-3 p-6 press">
                <span className={`flex h-12 w-12 items-center justify-center rounded-full text-indigo ${f.bg}`}>
                  <Icon name={f.icon} className="h-6 w-6" />
                </span>
                <h3 className="text-xl font-bold">{f.title}</h3>
                <p>{f.text}</p>
                <span className="mt-auto pt-1 font-semibold text-brand-dark">
                  Explore <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── For alumni ── */}
      <section className="bg-indigo">
        <div className="print-strip" aria-hidden="true" />
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-16 md:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="eyebrow !text-marigold">For alumni</p>
            <h2 className="mt-2 font-display text-4xl font-bold !text-paper">
              Ten minutes a week can change a junior&apos;s career.
            </h2>
            <p className="mt-4 max-w-xl text-paper/85">
              Answer a forum question, host a webinar, or share a referral. Your college gives you a verified badge.
            </p>
          </Reveal>
          <Reveal delay={150} className="md:justify-self-end">
            <Link
              to="/register?role=alumni"
              className="inline-flex rounded-full bg-marigold px-7 py-3.5 font-semibold text-ink transition-colors hover:bg-sun"
            >
              Join as an alumnus
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ── Final call to action ── */}
      <section className="mx-auto max-w-3xl px-4 py-20">
        <Reveal>
          <div className="arch border-[1.5px] border-line bg-card px-6 pb-12 pt-20 text-center shadow-soft sm:px-12">
            <h2 className="font-display text-4xl font-bold sm:text-5xl">Ready to cross the bridge?</h2>
            <p className="mx-auto mt-3 max-w-md">
              It&apos;s free for every student and alumnus of Rajasthan&apos;s technical colleges.
            </p>
            <Link
              to="/register"
              className="mt-8 inline-flex rounded-full bg-brand px-8 py-3.5 font-semibold text-white transition-colors hover:bg-brand-dark"
            >
              Create my account
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
