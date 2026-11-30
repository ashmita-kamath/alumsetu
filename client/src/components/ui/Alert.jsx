/**
 * A coloured message box for form results.
 *
 * variant="error"   → red   (e.g. "Wrong email or password")
 * variant="success" → green (e.g. "Profile saved")
 * variant="info"    → navy  (e.g. "Your account is awaiting verification")
 *
 * role="alert" makes screen readers announce errors immediately.
 */
export default function Alert({ children, variant = "error", className = "" }) {
  if (!children) return null;

  const variants = {
    error: "bg-[#ffe1e1] text-red-900",
    success: "bg-mint text-green-900",
    info: "bg-lavender text-ink",
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={`rounded-xl border-2 border-ink px-4 py-3 text-sm font-medium shadow-brut-sm ${variants[variant]} ${className}`}
    >
      {children}
    </div>
  );
}
