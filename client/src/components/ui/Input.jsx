/**
 * Styled text input with a label.
 *
 * – label: shown above the input
 * – error: if truthy, shown in red below the input
 * – All other props (type, placeholder, value, onChange…) are
 *   forwarded to the native <input>.
 */
export default function Input({
  label,
  error,
  id,
  className = "",
  ...rest
}) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-bold text-ink">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full rounded-xl border-[1.5px] bg-card px-3.5 py-2.5 text-ink placeholder:text-body/50 transition-colors focus:border-brand focus:outline-none ${
          error ? "border-red-600" : "border-line-strong"
        }`}
        {...rest}
      />
      {error && <p className="text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}
