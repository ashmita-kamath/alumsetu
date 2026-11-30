/**
 * Reusable button with four visual variants.
 *
 * variant="primary"   → marigold, ink outline and shadow (main action)
 * variant="secondary" → light card, ink outline and shadow
 * variant="accent"    → violet with white text (one standout action per page)
 * variant="ghost"     → no background, violet text (links / low emphasis)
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
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

  // Outlined variants get the sticker shadow and the lift/press effect
  const outlined = "border-2 border-ink shadow-brut-sm press";
  const variants = {
    primary: `${outlined} bg-marigold text-ink`,
    secondary: `${outlined} bg-card text-ink hover:bg-lavender`,
    accent: `${outlined} bg-brand text-white`,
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
