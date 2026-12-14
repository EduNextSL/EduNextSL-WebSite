import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Footer from "../components/Footer";
import Header from "../components/Header";
import ChatWidget from "./ChatWidget";
import "./site.css";

/** Header, page and footer for every website page except the legal pages (they have their own). */
export default function Layout() {
  const { pathname, hash } = useLocation();

  // A new page starts at the top; a link to a section (/#contact) scrolls to it.
  useEffect(() => {
    if (hash) {
      document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  // Fade sections in as they scroll into view (the home page's `.reveal` sections).
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add("is-visible")),
      { threshold: 0.15 },
    );
    document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <div className="ws-site">
      <a href="#main" className="ws-skip">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ChatWidget />
    </div>
  );
}
