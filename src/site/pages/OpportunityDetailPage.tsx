import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, CalendarDays, Clock, LogIn, MapPin, Monitor, Star } from "lucide-react";

import { api, type OpportunityDetail } from "../api";
import { appLink, fileUrl } from "../config";
import { calendarDate, deadlineInfo } from "../format";
import { useData, useTitle } from "../hooks";
import { ErrorState, NotFound } from "../ui";

const NOT_PROVIDED = "Not provided for this opportunity.";

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="op-fact">
      <span aria-hidden="true">{icon}</span>
      <div>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}

/** Plain text from the listing: line breaks kept, long words wrap; blank says so. */
function TextSection({ id, title, text }: { id: string; title: string; text: string }) {
  const body = text.trim();
  return (
    <section className="op-box" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p className={body ? "op-text" : "op-text op-empty"}>{body || NOT_PROVIDED}</p>
    </section>
  );
}

/** The banner across the top of the header; left out if there is none or it cannot load. */
function Banner({ path }: { path: string | null }) {
  const [failed, setFailed] = useState(false);
  const src = fileUrl(path);
  if (!src || failed) return null;
  return <img className="op-detail-banner" src={src} alt="" onError={() => setFailed(true)} />;
}

function Opportunity({ item }: { item: OpportunityDetail }) {
  useTitle(item.title);
  const deadline = deadlineInfo(item.deadline);
  const workMode = item.work_mode && item.work_mode !== "not_applicable" ? item.work_mode_label : "Not stated";
  // A scholarship is not work, and where it is held is optional.
  const scholarship = item.category === "scholarships";
  const viaEduNext = item.application_method === "edunext";

  return (
    <div className="op-page">
      <div className="ws-wrap">
        <Link to="/opportunities" className="op-back"><ArrowLeft size={16} aria-hidden="true" /> Back to opportunities</Link>

        <article aria-labelledby="opportunity-title">
          <header className="op-box op-header">
            <Banner path={item.banner_url} />
            <div className="op-header-body">
              <div className="op-chips">
                <span className="op-chip">{item.category_label}</span>
                {item.featured && <span className="op-chip op-chip-gold"><Star size={13} aria-hidden="true" /> Featured</span>}
                {item.source_label && <span className="op-chip op-chip-grey">Listed by {item.source_label}</span>}
              </div>
              <h1 id="opportunity-title">{item.title}</h1>
              {item.organisation && <p className="op-header-org">{item.organisation}</p>}
              <dl className="op-fact-grid">
                {(item.location || !scholarship) && <Fact icon={<MapPin size={18} />} label={scholarship ? "Place of study" : "Location"}>{item.location || "Not stated"}</Fact>}
                {!scholarship && <Fact icon={<Monitor size={18} />} label="Work mode">{workMode}</Fact>}
                <Fact icon={<Briefcase size={18} />} label="How to apply">{item.application_method_label || "See below"}</Fact>
                <Fact icon={<CalendarDays size={18} />} label="Opening date">{item.opening_date ? calendarDate(item.opening_date) : "Open now"}</Fact>
                <Fact icon={<Clock size={18} />} label="Deadline">
                  {deadline.date}
                  <span className={deadline.soon ? "op-soon" : "op-later"}>{deadline.text}</span>
                </Fact>
              </dl>
            </div>
          </header>

          <div className="op-grid">
            <div className="op-main">
              <TextSection id="op-about" title="About this opportunity" text={item.description} />
              <TextSection id="op-requirements" title="Requirements" text={item.requirements} />
              <TextSection id="op-eligibility" title="Eligibility" text={item.eligibility} />
            </div>

            <aside className="op-box op-apply" aria-labelledby="how-to-apply">
              <h2 id="how-to-apply">How to apply</h2>
              <p>
                {viaEduNext
                  ? "Apply on EduNext SL with an optional cover letter and documents from your profile. You can apply once, and follow your application in My Applications."
                  : "Log in to EduNext SL to see the application details for this opportunity."}
              </p>
              <a href={appLink.opportunity(item.id)} className="lp-btn op-apply-btn">
                <LogIn size={17} aria-hidden="true" /> {viaEduNext ? "Log in to apply" : "Log in to see how to apply"}
              </a>
              <a href={appLink.register} className="lp-btn lp-btn-line op-apply-btn">Create a free account</a>
              <p className="op-apply-note">Creating an account is free.</p>
            </aside>
          </div>
        </article>
      </div>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="op-page" role="status">
      <span className="ws-sr">Loading opportunity</span>
      <div className="ws-wrap" aria-hidden="true">
        <div className="op-box op-skel op-skel-head" />
        <div className="op-grid"><div className="op-box op-skel op-skel-main" /><div className="op-box op-skel op-skel-side" /></div>
      </div>
    </div>
  );
}

export default function OpportunityDetailPage() {
  const { opportunityId = "" } = useParams();
  const item = useData((signal) => api.opportunity(opportunityId, signal), opportunityId);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [opportunityId]);
  if (item.missing) return <NotFound what="Opportunity" back="/opportunities" backLabel="See open opportunities" />;
  if (item.error) return <div className="ws-section"><div className="ws-wrap"><ErrorState message={item.error} onRetry={item.retry} /></div></div>;
  if (!item.data) return <Skeleton />;
  return <Opportunity item={item.data} />;
}
