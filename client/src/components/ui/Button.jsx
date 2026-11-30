/**
 * Reusable pill button with four visual variants.
 *
 * variant="primary"   → terracotta, white text (main action)
 * variant="secondary" → thin dark outline on the page colour
 * variant="accent"    → blue-pottery indigo, white text
 * variant="ghost"     → no background, terracotta text (links / low emphasis)
 *
 * All sizes are the same so the UI stays consistent; the parent
 * controls width via className (e.g. "w-full").
 */
export default function Button({
  children,
  variant = "primary",
  type = "button",
  disabled = false,
  className = "",
  ...rest
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

  const variants = {
    primary: "border-[1.5px] border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark",
    secondary: "border-[1.5px] border-ink bg-transparent text-ink hover:bg-sand",
    accent: "border-[1.5px] border-indigo bg-indigo text-white hover:bg-[#162c4f]",
    ghost: "text-brand-dark underline-offset-4 hover:underline",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
