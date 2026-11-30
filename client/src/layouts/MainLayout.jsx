import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";

/**
 * MainLayout wraps every public page with the Navbar on top
 * and Footer on the bottom.
 *
 * <Outlet /> is a React Router placeholder — it renders whatever
 * child route matched (Home, Alumni page, Login, etc.).
 *
 * The flex + min-h-screen trick pushes the footer to the bottom
 * even when page content is short.
 */
export default function MainLayout() {
  const { user } = useAuth();

  // Logged-in users have a tab bar at the bottom on phones. --tabbar is its
  // height, so the page content stays clear of it.
  return (
    <div className={`flex min-h-screen flex-col overflow-x-clip ${user ? "pb-[var(--tabbar)] [--tabbar:4.75rem] lg:[--tabbar:0px]" : "[--tabbar:0px]"}`}>
      <Navbar />

      {/* flex-1 makes this area grow to fill remaining space */}
      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}
