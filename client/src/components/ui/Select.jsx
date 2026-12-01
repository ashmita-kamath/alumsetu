/**
 * Styled <select> dropdown with a label.
 *
 * – options: array of { value, label } objects
 * – placeholder: first disabled option (e.g. "Choose one…")
 * – error: validation message shown below
 */
export default function Select({
  label,
  options = [],
  placeholder,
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
      <select
        id={id}
        className={`w-full rounded-xl border-[1.5px] bg-card px-3.5 py-2.5 text-ink transition-colors focus:border-brand focus:outline-none ${
          error ? "border-red-600" : "border-line-strong"
        }`}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs font-semibold text-red-700">{error}</p>}
    </div>
  );
}
