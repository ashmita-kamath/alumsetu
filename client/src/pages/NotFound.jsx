import { Link } from "react-router-dom";

/**
 * 404 Not Found page.
 *
 * Rendered when a URL doesn't match any declared routes.
 * Provides a clean fallback and a clear way to navigate back to Home.
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-heading text-6xl font-bold text-brand-dark">404</p>
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">Page Not Found</h1>
      <p className="mt-2 text-sm text-body">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-full border-2 border-brand bg-brand px-5 py-2.5 text-sm font-semibold text-white press hover:bg-brand-dark hover:border-brand-dark"
      >
        Back to Home
      </Link>
    </div>
  );
}
