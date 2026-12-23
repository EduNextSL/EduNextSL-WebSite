import { useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, AlarmClock, BarChart3, Briefcase, CalendarDays, Clock, MapPin, Monitor, Star, UserRound, Users } from "lucide-react";

import type { CourseCard, OpportunityCard, TutorCard } from "./api";
import { CourseMedia, VideoDialog } from "./courseVisuals";
import { OpportunityBanner } from "./opportunityVisuals";
import { fileUrl } from "./config";
import { applicationState, deadlineInfo, initials, offerLabel, priceLabel, timeLeft } from "./format";
import { useTitle } from "./hooks";

const crumbNames: Record<string, string> = {
  courses: "Courses", tutors: "Tutors", "past-papers": "Past papers", opportunities: "Opportunities", "become-a-tutor": "Become a tutor",
  news: "News", contact: "Contact us",
};

export function PageHero({ eyebrow, title, children, actions }: { eyebrow: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  const here = crumbNames[useLocation().pathname.split("/")[1]] ?? title;
  return (
    <section className="ws-hero">
      <div className="ws-wrap">
        <nav className="ws-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> <span aria-hidden="true">›</span> <span aria-current="page">{here}</span></nav>
        <p className="ws-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <div className="ws-hero-text">{children}</div>}
        {actions && <div className="ws-hero-actions">{actions}</div>}
      </div>
    </section>
  );
}

export function Loading({ label = "Loading…", cards = 6 }: { label?: string; cards?: number }) {
  return (
    <div role="status" aria-label={label} className="ws-grid">
      {Array.from({ length: cards }, (_, index) => <div key={index} className="ws-card ws-skeleton" aria-hidden="true" />)}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="ws-notice ws-notice-error">
      <p>{message}</p>
      <button type="button" className="ws-btn ws-btn-outline" onClick={onRetry}>Try again</button>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="ws-notice">
      <p className="ws-notice-title">{title}</p>
      {children}
    </div>
  );
}

export function NotFound({ what, back, backLabel }: { what: string; back: string; backLabel: string }) {
  useTitle(`${what} not found`);
  return (
    <section className="ws-section">
      <div className="ws-wrap ws-center">
        <p className="ws-eyebrow">Not found</p>
        <h1 className="ws-h1-dark">This {what.toLowerCase()} is not available</h1>
        <p className="ws-muted">It may have closed, or been taken down by EduNext SL.</p>
        <Link to={back} className="ws-btn">{backLabel}</Link>
      </div>
    </section>
  );
}

export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (page: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="ws-pagination" aria-label="Pages">
      <button type="button" className="ws-btn ws-btn-outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span>Page {page} of {totalPages}</span>
      <button type="button" className="ws-btn ws-btn-outline" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}

export function Rating({ average, count }: { average: number | null; count: number }) {
  if (average === null || count === 0) return <span className="ws-new">New</span>;
  return (
    <span className="ws-rating" aria-label={`Rated ${average.toFixed(1)} out of 5 by ${count} ${count === 1 ? "student" : "students"}`}>
      <Star size={14} fill="currentColor" aria-hidden="true" /> {average.toFixed(1)} <span className="ws-muted">({count})</span>
    </span>
  );
}

export function CourseTile({ course }: { course: CourseCard }) {
  const [playing, setPlaying] = useState(false);
  const href = `/courses/${course.id}`;
  const { average, count } = course.rating;
  const applications = applicationState(course);
  const rated = average !== null && count > 0;
  const by = course.tutor?.name || course.tutor_name || course.provider || "EduNext SL";
  return (
    <article className="ws-card ws-course">
      <div className="ws-course-media"><CourseMedia course={course} onPlay={() => setPlaying(true)} /></div>
      <div className="ws-course-body">
        <h3>
          <Link to={href} className="ws-stretch" aria-label={`${course.title}, ${course.course_type_label}${course.bestseller ? ", bestseller" : ""}${applications === "closed" ? ", applications closed" : ""}. View details and enrolment.`}>{course.title}</Link>
        </h3>
        <p className="ws-course-summary">{course.subtitle || course.summary}</p>
        <div className="ws-course-by">
          <p className="ws-course-tutor"><UserRound size={15} aria-hidden="true" /> <span>{by}</span></p>
          <p className="ws-course-rating">
            {rated ? (
              <span aria-label={`Rated ${average.toFixed(1)} out of 5 by ${count} ${count === 1 ? "student" : "students"}`}>
                <strong>{average.toFixed(1)}</strong> <Star size={14} fill="currentColor" className="ws-star" aria-hidden="true" /> <span className="ws-muted">({count.toLocaleString("en-GB")})</span>
              </span>
            ) : (
              <span className="ws-course-new">New course</span>
            )}
          </p>
        </div>
        <p className="ws-course-facts">
          {course.duration && <span><Clock size={15} aria-hidden="true" /> {course.duration}</span>}
          <span><Users size={15} aria-hidden="true" /> {course.student_count.toLocaleString("en-GB")} enrolled</span>
          {course.level && <span><BarChart3 size={15} aria-hidden="true" /> {course.level}</span>}
        </p>
      </div>
      <div className="ws-course-foot">
        <span className={`ws-course-price${course.is_free ? " ws-free" : ""}`}><PriceTag course={course} short /></span>
        <span className={`ws-enrol${applications === "closed" ? " ws-enrol-closed" : ""}`} aria-hidden="true">{applications === "closed" ? "Closed" : applications === "soon" ? "Opens soon" : "Enrol"} <ArrowRight size={16} /></span>
      </div>
      <VideoDialog course={playing ? course : null} onClose={() => setPlaying(false)} />
    </article>
  );
}

/** The tutor's photo, or their initials when they have none or it cannot load. */
export function TutorAvatar({ tutor, className, style }: { tutor: Pick<TutorCard, "name" | "photo">; className: string; style?: CSSProperties }) {
  const src = fileUrl(tutor.photo);
  const [failed, setFailed] = useState<string | null>(null);
  if (src && failed !== src) {
    return (
      <span className={`${className} ws-avatar-photo`} style={style}>
        <img src={src} alt={`${tutor.name}`} loading="lazy" onError={() => setFailed(src)} />
      </span>
    );
  }
  return <span className={className} style={style} aria-hidden="true">{initials(tutor.name)}</span>;
}

export function TutorTile({ tutor }: { tutor: TutorCard }) {
  return (
    <article className="ws-card ws-tutor">
      <TutorAvatar tutor={tutor} className="ws-avatar" />
      <h3><Link to={`/tutors/${tutor.id}`}>{tutor.name}</Link></h3>
      {tutor.subject && <p className="ws-eyebrow-dark">{tutor.subject}</p>}
      {tutor.qualification && <p className="ws-small ws-muted">{tutor.qualification}</p>}
      <p className="ws-small ws-tutor-stats">
        {tutor.experience_years > 0 && <span>{tutor.experience_years} {tutor.experience_years === 1 ? "year" : "years"} teaching</span>}
        <span>{tutor.course_count} {tutor.course_count === 1 ? "course" : "courses"}</span>
      </p>
      <Link to={`/tutors/${tutor.id}`} className="ws-tutor-link" aria-label={`View ${tutor.name}'s profile`}>View profile <ArrowRight size={15} aria-hidden="true" /></Link>
    </article>
  );
}

export function OpportunityTile({ item }: { item: OpportunityCard }) {
  const deadline = deadlineInfo(item.deadline);
  const workMode = item.work_mode && item.work_mode !== "not_applicable" ? item.work_mode_label : "";
  return (
    <article className="op-card">
      <OpportunityBanner item={item} className="op-card-banner" />
      <div className="op-card-body">
        <div className="op-chips">
          <span className="op-chip">{item.category_label}</span>
          {item.featured && <span className="op-chip op-chip-gold"><Star size={13} aria-hidden="true" /> Featured</span>}
        </div>
        <h3>
          <Link to={`/opportunities/${item.id}`} className="ws-stretch" aria-label={`${item.title}, view details`}>{item.title}</Link>
        </h3>
        {item.organisation && <p className="op-org">{item.organisation}</p>}
        <ul className="op-facts">
          {item.location && <li><MapPin size={15} aria-hidden="true" /><span><span className="ws-sr">Location: </span>{item.location}</span></li>}
          {workMode && <li><Monitor size={15} aria-hidden="true" /><span><span className="ws-sr">Work mode: </span>{workMode}</span></li>}
          <li>
            <CalendarDays size={15} aria-hidden="true" />
            <span><strong>Deadline:</strong> {deadline.date}{deadline.soon && <span className="op-soon">{deadline.text}</span>}</span>
          </li>
          {item.application_method_label && <li><Briefcase size={15} aria-hidden="true" /><span><span className="ws-sr">How to apply: </span>{item.application_method_label}</span></li>}
        </ul>
        <p className="op-view" aria-hidden="true">View details <ArrowRight size={16} /></p>
      </div>
    </article>
  );
}

/** The price. With a discount: the new price, the old one crossed out, how much is off and the time left. */
export function PriceTag({ course, short = false }: {
  course: Pick<CourseCard, "is_free" | "price" | "currency" | "discount">;
  /** On a card: "6 days left", so the price stays beside Enrol. */
  short?: boolean;
}) {
  if (!course.discount) return <>{priceLabel(course)}</>;
  const left = timeLeft(course.discount.ends_at);
  return (
    <span className="ws-offer">
      <span className="ws-offer-price">
        {offerLabel(course)} <s><span className="ws-sr">instead of </span>{priceLabel(course)}</s>
        {course.discount.percent > 0 && <span> {course.discount.percent}% off</span>}
      </span>
      {left && <span className="ws-left"><AlarmClock size={15} aria-hidden="true" /> {short ? left.replace(" at this price!", "") : left}</span>}
    </span>
  );
}
