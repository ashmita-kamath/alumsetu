/**
 * Coloured pill for a mentorship request status.
 * The status is written out in words, so it is not shown by colour alone.
 */
const STYLES = {
  pending: "bg-brand text-white hover:bg-brand-dark hover:border-brand-dark",
  accepted: "bg-sage text-green-900",
  declined: "bg-red-100 text-red-900",
  completed: "bg-dusk text-ink",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border-[1.5px] border-line px-2.5 py-0.5 text-xs font-bold capitalize ${
        STYLES[status] || "bg-dusk text-ink"
      }`}
    >
      {status}
    </span>
  );
}
