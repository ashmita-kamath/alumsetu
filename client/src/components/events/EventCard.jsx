import { Link } from "react-router-dom";
import { Badge, Card } from "../ui";
import { formatDateTime } from "../../utils/format";

/**
 * Shared constants for events. The values must match the backend
 * (see docs/API.md, Events).
 */
export const EVENT_TYPES = [
  { value: "meetup", label: "Meetup" },
  { value: "webinar", label: "Webinar" },
  { value: "panel", label: "Panel discussion" },
  { value: "career_session", label: "Career session" },
];

export const eventTypeLabel = (value) => EVENT_TYPES.find((t) => t.value === value)?.label || value;

/** "12 / 50 registered", or "12 registered" when there is no limit. */
export function seatsText(count, capacity) {
  return capacity ? `${count} / ${capacity} registered` : `${count} registered`;
}

// Card colour for each event type
const TYPE_BG = { meetup: "bg-pink", webinar: "bg-lavender", panel: "bg-sky", career_session: "bg-lime" };

/** One event in a list. The whole card opens the event. */
export default function EventCard({ event, extra }) {
  const full = event.capacity != null && event.registered_count >= event.capacity;

  return (
    <Card className="relative flex h-full flex-col gap-2 overflow-hidden !p-0 press">
      <div className={`flex items-center justify-between gap-2 border-b-2 border-ink px-5 py-3 ${TYPE_BG[event.type] || "bg-lavender"}`}>
        <span className="eyebrow !text-[0.7rem]">{eventTypeLabel(event.type)}</span>
        <span className="rounded-full border-2 border-ink bg-card px-2.5 py-0.5 text-xs font-bold text-ink">
          {event.mode === "online" ? "Online" : "In person"}
        </span>
      </div>

      <div className="flex flex-1 gap-4 px-5 pb-5 pt-2">
        <div className="mt-1 flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl border-2 border-ink bg-card shadow-brut-sm" aria-hidden="true">
          <span className="font-display text-2xl font-extrabold leading-none text-ink">{new Date(event.start_time).getDate()}</span>
          <span className="text-[0.65rem] font-bold uppercase tracking-wider text-brand-dark">
            {new Date(event.start_time).toLocaleString("en-IN", { month: "short" })}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      {full && <Badge className="w-fit !border-red-800/30 !bg-red-100 !text-red-900">Full</Badge>}
      <Link
        to={`/events/${event.id}`}
        className="font-display text-lg font-bold leading-tight text-ink after:absolute after:inset-0 hover:text-brand-dark"
      >
        {event.title}
      </Link>

      <p className="text-sm font-semibold text-ink">{formatDateTime(event.start_time)}</p>
      <p className="text-sm">
        By {event.organizer?.full_name}
        {event.registered_count != null && <> · {seatsText(event.registered_count, event.capacity)}</>}
      </p>

      {extra && <div className="relative z-10 mt-auto pt-2">{extra}</div>}
        </div>
      </div>
    </Card>
  );
}
