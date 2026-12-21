import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

import { appLink } from "../site/config";
import "../site/theme.css";

/** Pages, and sections of the home page (`/#about`). */
const links = [
  { to: "/", label: "Home" },
  { to: "/#about", label: "About Us" },
  { to: "/courses", label: "Courses" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/news", label: "News" },
  { to: "/contact", label: "Contact Us" },
];

function isActive(to: string, pathname: string, hash: string) {
  const [path, section] = to.split("#");
  if (section) return pathname === "/" && hash === `#${section}`;
  if (path === "/") return pathname === "/" && !["#about", "#services"].includes(hash);
  return pathname === path || pathname.startsWith(`${path}/`);
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname, hash } = useLocation();

  return (
    <header className="th-header">
      <div className="th-wrap th-nav-inner">
        <Link to="/" className="th-logo" aria-label="EduNext SL home">
          <span className="th-logo-tile"><img src="/brandmark.png" alt="" width="40" height="40" /></span>
          <span className="th-logo-text"><span>EduNext SL</span><small>Learning &amp; Careers</small></span>
        </Link>

        <nav aria-label="Main">
          <ul
            id="site-menu"
            className={`th-links${open ? " th-open" : ""}`}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            {links.map((link) => {
              const active = isActive(link.to, pathname, hash);
              return (
                <li key={link.to}>
                  <Link to={link.to} className={active ? "active" : undefined} aria-current={active ? "page" : undefined}>{link.label}</Link>
                </li>
              );
            })}
            <li className="th-mobile-only th-menu-actions">
              <a href={appLink.login} className="th-btn th-btn-line">Log in</a>
              <a href={appLink.register} className="th-btn">Get Started</a>
            </li>
          </ul>
        </nav>

        <div className="th-actions-nav">
          <a href={appLink.login} className="th-login">Log in</a>
          <a href={appLink.register} className="th-btn th-btn-sm th-nav-cta">Get Started</a>
          <button
            type="button"
            className="th-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
