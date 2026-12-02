import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "./Logo";

/**
 * Top navigation bar visible on every page, plus a bottom tab bar on phones.
 *
 * – Desktop (≥ 1280 px): logo, pill links (the current page is filled dark),
 *   the user's initials (links to their profile) and a log-out button.
 * – Phones, tablets and small laptops: logo + hamburger menu with every link. Logged-in users
 *   also get a bottom tab bar with their five most used pages.
 *
 * The links depend on who is logged in (from AuthContext):
 * – Visitor: Home, Login, Register
 * – Student and alumni: Dashboard, Alumni, Mentorship, Career guidance, Academic support,
 *   Events, Placements, Forum (the problem statement's engagement platform)
 * – Admin:   Dashboard, Verifications, Reports, Alumni database, Users, Forum
 */

// Outline icons (24×24, stroke = currentColor)
const ICONS = {
  home: "M2.25 12l8.954-8.955a1.126 1.126 0 011.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25",
  people: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  chat: "M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM2.25 12c0 4.556 4.03 8.25 9 8.25a9.764 9.764 0 002.555-.337A5.972 5.972 0 0015.75 21a5.969 5.969 0 004.282-1.802c.18-.184.267-.45.212-.705a4.5 4.5 0 01-.233-2.01A8.06 8.06 0 0021.75 12c0-4.556-4.03-8.25-9-8.25s-9 3.694-9 8.25z",
  calendar: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  briefcase: "M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0",
  inbox: "M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M2.25 13.5l2.18-6.54A2.25 2.25 0 016.565 5.25h10.87a2.25 2.25 0 012.134 1.71l2.18 6.54M2.25 13.5v4.25A2.25 2.25 0 004.5 20h15a2.25 2.25 0 002.25-2.25V13.5",
  compass: "M9 20.25l-6-3V3.75l6 3m0 13.5l6-3m-6 3V6.75m6 10.5l6 3V6.75l-6-3m0 13.5V3.75m0 0l-6 3",
  book: "M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25",
  shield: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  flag: "M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5",
  table: "M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5c-.621 0-1.125.504-1.125 1.125m8.625-1.125c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125M12 10.875v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 10.875c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125M13.125 12h7.5m-7.5 0c-.621 0-1.125.504-1.125 1.125M20.625 12c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m-17.25 0h7.5M12 14.625v-1.5m0 1.5c0 .621-.504 1.125-1.125 1.125M12 14.625c0 .621.504 1.125 1.125 1.125m-2.25 0c.621 0 1.125.504 1.125 1.125m0 1.5v-1.5m0 0c0-.621.504-1.125 1.125-1.125m0 0h7.5",
  user: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
  logout: "M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9",
};

export function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={ICONS[name]} />
    </svg>
  );
}

// `tab: true` puts the link in the phone tab bar too (max five per role)
const LINKS_BY_ROLE = {
  student: [
    { to: "/dashboard", label: "Dashboard", short: "Home", icon: "home", tab: true },
    { to: "/alumni", label: "Alumni", icon: "people" },
    { to: "/mentorship/requests", label: "Mentorship", icon: "inbox", tab: true },
    { to: "/career-guidance", label: "Career guidance", short: "Guidance", icon: "compass", tab: true },
    { to: "/academic-support", label: "Academic support", icon: "book" },
    { to: "/events", label: "Events", icon: "calendar" },
    { to: "/jobs", label: "Placements", icon: "briefcase", tab: true },
    { to: "/forum", label: "Forum", icon: "chat", tab: true },
  ],
  alumni: [
    { to: "/dashboard", label: "Dashboard", short: "Home", icon: "home", tab: true },
    { to: "/alumni", label: "Alumni", icon: "people" },
    { to: "/mentorship/incoming", label: "Mentorship", icon: "inbox", tab: true },
    { to: "/career-guidance", label: "Career guidance", short: "Guidance", icon: "compass", tab: true },
    { to: "/academic-support", label: "Academic support", icon: "book" },
    { to: "/events", label: "Events", icon: "calendar" },
    { to: "/jobs", label: "Placements", icon: "briefcase", tab: true },
    { to: "/forum", label: "Forum", icon: "chat", tab: true },
  ],
  admin: [
    { to: "/dashboard", label: "Dashboard", short: "Home", icon: "home", tab: true },
    { to: "/admin/verifications", label: "Verifications", short: "Verify", icon: "shield", tab: true },
    { to: "/admin/reports", label: "Reports", icon: "flag", tab: true },
    { to: "/admin/alumni", label: "Alumni database", short: "Alumni", icon: "table", tab: true },
    { to: "/admin/users", label: "Users", icon: "user", tab: true },
    { to: "/forum", label: "Forum", icon: "chat" },
  ],
};

const GUEST_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/login", label: "Log in" },
];

function initials(name = "") {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  // Close the phone menu whenever the page changes
  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    // A full page load (not navigate) to the home page. It also throws
    // away any data the previous user had loaded into memory. With
    // navigate(), the protected page's guard would see "no user" first
    // and send us to /login instead.
    window.location.assign("/");
  };

  const items = user ? LINKS_BY_ROLE[user.role] || [] : GUEST_LINKS;
  const tabs = items.filter((l) => l.tab);

  const pillClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-1.5 text-[15px] font-semibold transition-colors ${
      isActive ? "bg-indigo text-white" : "text-body hover:bg-sand hover:text-ink"
    }`;
  const menuClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-lg font-semibold ${
      isActive ? "bg-indigo text-white" : "text-ink hover:bg-sand"
    }`;

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper/95 backdrop-blur">
        <div className="print-strip" aria-hidden="true" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to={user ? "/dashboard" : "/"} className="group shrink-0" aria-label="AlumSetu home">
            <Logo />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {items.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={pillClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {!user && (
              <Link
                to="/register"
                className="hidden rounded-full bg-brand px-5 py-2 font-semibold text-white transition-colors hover:bg-brand-dark sm:inline-flex"
              >
                Join free
              </Link>
            )}
            {user && (
              <>
                {user.role !== "admin" ? (
                  <Link
                    to="/profile/edit"
                    title={`${user.full_name}: edit profile`}
                    className="hidden h-10 w-10 items-center justify-center rounded-full bg-marigold text-sm font-bold text-ink press xl:flex"
                  >
                    {initials(user.full_name)}
                  </Link>
                ) : (
                  <span className="hidden rounded-full bg-dusk px-3 py-1 text-sm font-semibold text-indigo xl:inline">
                    Admin
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="hidden h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-ink text-ink transition-colors hover:bg-sand xl:flex"
                >
                  <Icon name="logout" />
                </button>
              </>
            )}

            {/* Phone menu button */}
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-ink text-ink transition-colors hover:bg-sand xl:hidden"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h10" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Phone menu */}
        {menuOpen && (
          <nav className="animate-pop-in border-t border-line px-4 pb-5 pt-3 xl:hidden" aria-label="Menu">
            <div className="grid gap-1">
              {items.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className={menuClass}>
                  {l.icon && <Icon name={l.icon} />}
                  {l.label}
                </NavLink>
              ))}
              {!user && (
                <Link to="/register" className="mt-2 rounded-full bg-brand px-3 py-2.5 text-center font-semibold text-white hover:bg-brand-dark">
                  Join free
                </Link>
              )}
              {user && (
                <>
                  {user.role !== "admin" && (
                    <NavLink to="/profile/edit" className={menuClass}>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-marigold text-xs font-bold text-ink">
                        {initials(user.full_name)}
                      </span>
                      {user.full_name}
                    </NavLink>
                  )}
                  <button type="button" onClick={handleLogout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-lg font-semibold text-brand-dark">
                    <Icon name="logout" />
                    Log out
                  </button>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Phone tab bar for logged-in users */}
      {user && tabs.length > 0 && (
        <nav
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden"
          aria-label="Quick links"
        >
          <div className="mx-auto grid max-w-md" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
            {tabs.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                className={({ isActive }) =>
                  `mx-0.5 flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-xs font-semibold transition-colors ${
                    isActive ? "bg-brand text-white" : "text-body hover:text-ink"
                  }`
                }
              >
                <Icon name={t.icon} className="h-5 w-5" />
                {t.short || t.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
