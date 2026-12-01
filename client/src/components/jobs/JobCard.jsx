import { Link } from "react-router-dom";
import { Badge, Card } from "../ui";
import { formatDate } from "../../utils/format";

/**
 * Shared constants for jobs. Values must match the backend (docs/API.md, Jobs).
 */
export const JOB_TYPES = [
  { value: "job", label: "Full-time job" },
  { value: "internship", label: "Internship" },
  { value: "referral", label: "Referral" },
];

export const jobTypeLabel = (value) => JOB_TYPES.find((t) => t.value === value)?.label || value;

/** Colours for an application's status (always shown with the word too). */
export const STATUS_STYLES = {
  applied: "bg-dusk text-ink",
  shortlisted: "bg-brand text-white hover:bg-brand-dark hover:border-brand-dark",
  selected: "bg-sage text-green-900",
  rejected: "bg-red-100 text-red-900",
};

export function StatusPill({ status }) {
  return (
    <span className={`inline-flex rounded-full border-[1.5px] border-line px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLES[status] || ""}`}>
      {status}
    </span>
  );
}

// Tag colour for each job type
const TYPE_BG = { job: "bg-sage", internship: "bg-sun", referral: "bg-sand" };

/** One job in the list. The whole card opens the job. */
export default function JobCard({ job }) {
  return (
    <Card className={`relative flex h-full flex-col gap-2 press ${job.is_open ? "" : "opacity-70"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-full border-[1.5px] border-line px-2.5 py-0.5 text-xs font-bold text-ink ${TYPE_BG[job.type] || "bg-dusk"}`}>
          {jobTypeLabel(job.type)}
        </span>
        {!job.is_open && <Badge>Closed</Badge>}
        <span className="font-display text-xl text-brand transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
      </div>

      <Link
        to={`/jobs/${job.id}`}
        className="font-display text-xl font-bold leading-tight text-ink after:absolute after:inset-0 hover:text-brand-dark"
      >
        {job.title}
      </Link>
      <p className="text-sm font-semibold text-ink">
        {job.company}
        {job.location && <span className="font-normal"> · {job.location}</span>}
      </p>
      <p className="mt-auto pt-2 text-xs">
        Posted by {job.posted_by?.full_name}
        {job.deadline && <> · Apply by {formatDate(job.deadline)}</>}
      </p>
    </Card>
  );
}
