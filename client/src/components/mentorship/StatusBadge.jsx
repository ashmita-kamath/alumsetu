/**
 * Coloured pill for a mentorship request status.
 * The status is written out in words, so it is not shown by colour alone.
 */
const STYLES = {
  pending: "bg-marigold text-ink",
  accepted: "bg-mint text-green-900",
  declined: "bg-red-100 text-red-900",
  completed: "bg-lavender text-ink",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold capitalize ${
        STYLES[status] || "bg-lavender text-ink"
      }`}
    >
      {status}
    </span>
  );
}
