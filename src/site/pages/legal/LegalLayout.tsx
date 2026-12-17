import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { CalendarDays, ChevronRight, LifeBuoy, Mail, Phone, type LucideIcon } from "lucide-react";

import { appLink } from "../../config";
import { useContact } from "../../contact";
import { useTitle } from "../../hooks";

export type LegalSection = { id: string; title: string; body: ReactNode };

const DOCUMENTS = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms and Conditions" },
  { to: "/data-deletion", label: "Data deletion" },
];

/** Highlights the section being read in "On this page". */
function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0] ?? "");
  useEffect(() => {
    const seen = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => seen.set(entry.target.id, entry.isIntersecting));
        const first = ids.find((id) => seen.get(id));
        if (first) setCurrent(first);
      },
      { rootMargin: "-90px 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [ids]);
  return current;
}

/**
 * The shared page for the legal documents: title band, a switcher between the documents,
 * "On this page" (sticky on large screens, folded on small ones), numbered section cards and a
 * contact box.
 */
export default function LegalLayout({
  icon: Icon,
  title,
  updated,
  intro,
  sections,
  numbered = true,
  children,
}: {
  icon: LucideIcon;
  title: string;
  updated?: string;
  intro: ReactNode;
  sections: LegalSection[];
  numbered?: boolean;
  children?: ReactNode;
}) {
  const contact = useContact();
  useTitle(title);
  const ids = sections.map((section) => section.id);
  const [idsKey] = useState(() => ids);
  const current = useCurrentSection(idsKey);

  const contents = (
    <ol className="lg-toc-list">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a href={`#${section.id}`} aria-current={current === section.id ? "location" : undefined}>
            {numbered && <span className="lg-toc-n">{index + 1}</span>}
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className="lg">
      <section className="lg-hero" aria-labelledby="legal-title">
        <div className="ws-wrap">
          <nav aria-label="Breadcrumb">
            <ol className="lg-crumbs">
              <li><Link to="/">Home</Link></li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li>Legal</li>
              <li aria-hidden="true"><ChevronRight size={14} /></li>
              <li aria-current="page">{title}</li>
            </ol>
          </nav>
          <div className="lg-hero-row">
            <span className="lg-hero-icon" aria-hidden="true"><Icon size={28} /></span>
            <div>
              <h1 id="legal-title">{title}</h1>
              {updated && <p className="lg-updated"><CalendarDays size={15} aria-hidden="true" /> Last updated {updated}</p>}
            </div>
          </div>
          <div className="lg-intro">{intro}</div>
          <nav aria-label="Legal documents" className="lg-docs">
            {DOCUMENTS.map((doc) => <NavLink key={doc.to} to={doc.to} end>{doc.label}</NavLink>)}
          </nav>
        </div>
      </section>

      <div className="ws-wrap lg-body">
        <aside className="lg-toc" aria-label="On this page">
          <p className="lg-toc-title">On this page</p>
          {contents}
        </aside>
        <details className="lg-toc-mobile">
          <summary>On this page</summary>
          {contents}
        </details>

        <div className="lg-main">
          {children}
          {sections.map((section, index) => (
            <section key={section.id} id={section.id} className="lg-section" aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>
                {numbered && <span className="lg-n" aria-hidden="true">{index + 1}</span>}
                {section.title}
              </h2>
              <div className="lg-text">{section.body}</div>
            </section>
          ))}

          <section className="lg-help" aria-labelledby="legal-help">
            <span className="lg-help-icon" aria-hidden="true"><LifeBuoy size={24} /></span>
            <div>
              <h2 id="legal-help">Questions about this page?</h2>
              <p>Contact the EduNext SL team. We are happy to explain anything here.</p>
              <ul className="lg-help-links">
                {contact.email && <li><Mail size={16} aria-hidden="true" /> <a href={`mailto:${contact.email}`}>{contact.email}</a></li>}
                <li><Phone size={16} aria-hidden="true" /> <a href={contact.phoneHref}>{contact.phone}</a></li>
                <li><LifeBuoy size={16} aria-hidden="true" /> <a href={appLink.support}>Help Centre</a> (after logging in)</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/** The support email as a link (or "our support team" if none is configured). */
export function SupportEmail() {
  const contact = useContact();
  return contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : <>our support team</>;
}
