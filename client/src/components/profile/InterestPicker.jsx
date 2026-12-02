/**
 * Pick interests from a fixed list (GET /profile-options → interests).
 * Each interest is a toggle button; at most `max` can be chosen.
 * Shared interests between a student and an alumnus count towards the
 * AI mentor match, so a fixed list keeps the names identical.
 */
export default function InterestPicker({ options, value, onChange, max = 8 }) {
  const toggle = (interest) => {
    if (value.includes(interest)) onChange(value.filter((i) => i !== interest));
    else if (value.length < max) onChange([...value, interest]);
  };

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-semibold text-ink">Interests</legend>
      <p className="text-xs">
        Pick up to {max}. Students and alumni with the same interests are matched. {value.length}/{max} chosen.
      </p>
      <div className="mt-1 flex flex-wrap gap-2">
        {options.map((interest) => {
          const on = value.includes(interest);
          const full = !on && value.length >= max;
          return (
            <button
              key={interest}
              type="button"
              aria-pressed={on}
              disabled={full}
              onClick={() => toggle(interest)}
              className={`rounded-full border-[1.5px] px-3 py-1 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                on ? "border-indigo bg-indigo text-white" : "border-line bg-card text-ink hover:bg-sand"
              }`}
            >
              {on && <span aria-hidden="true">✓ </span>}
              {interest}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
