import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "./Logo";

/**
 * Footer with the logo, a one-line tagline and a few links.
 * Sticks to the bottom because MainLayout uses min-h-screen + flex.
 * Login/Register links are only shown to visitors who are logged out.
 */
export default function Footer() {
  const { user } = useAuth();
  const linkClass = "font-semibold text-ink underline-offset-4 hover:text-brand-dark hover:underline";

  return (
    <footer className="mt-12 border-t border-line bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-body">
            पूर्व छात्र · छात्र · एक सेतु. Built for Rajasthan&apos;s technical colleges.
          </p>
        </div>

        <div className="flex flex-col gap-2 text-sm sm:items-end">
          <nav className="flex gap-5">
            {user ? (
              <>
                <Link to="/alumni" className={linkClass}>Alumni directory</Link>
                <Link to="/forum" className={linkClass}>Forum</Link>
              </>
            ) : (
              <>
                <Link to="/login" className={linkClass}>Log in</Link>
                <Link to="/register" className={linkClass}>Register</Link>
              </>
            )}
          </nav>
          <p className="text-xs text-body/80">&copy; {new Date().getFullYear()} AlumSetu · SIH 2024 · Technical Education Department, Govt. of Rajasthan</p>
        </div>
      </div>
      <div className="print-strip-clay" aria-hidden="true" />
    </footer>
  );
}
