/**
 * Multi-line text box with a label. Same look as Input.
 *
 * – label: shown above the box
 * – error: if truthy, shown in red below the box
 * – All other props (rows, value, onChange…) go to the native <textarea>.
 */
export default function Textarea({ label, error, id, className = "", rows = 4, ...rest }) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-bold text-ink">
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        className={`w-full rounded-xl border-[1.5px] bg-card px-3.5 py-2.5 text-ink placeholder:text-body/50 transition-colors focus:border-brand focus:outline-none ${
          error ? "border-red-600" : "border-line-strong"
        }`}
        {...rest}
      />
      {error && <p className="text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}
