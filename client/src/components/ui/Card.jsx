/**
 * A card with a thick ink outline and a solid offset shadow ("sticker" style).
 * Add className="press" when the whole card is clickable, so it lifts on hover.
 *
 * Used everywhere: feature blocks on the landing page,
 * alumni cards in the directory, dashboard panels, etc.
 *
 * Pass className to override padding or width when needed.
 */
export default function Card({ children, className = "", ...rest }) {
  return (
    <div
      className={`sticker bg-card p-6 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
