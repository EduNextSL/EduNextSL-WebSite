import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock,
  Code2,
  FileText,
  Globe2,
  List,
  Monitor,
  Paperclip,
  PlayCircle,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";

import { api, type CourseCard, type CourseDetail, type CourseInstructor } from "../api";
import { appLink } from "../config";
import { CourseReviews } from "../CourseReviews";
import { CourseMedia, CourseThumb, Stars, VideoDialog } from "../courseVisuals";
import { applicationState, dateLabel, enrolledLabel, lessonStart, offerLabel, priceLabel } from "../format";
import { useData, useTitle } from "../hooks";
import { CourseTile, ErrorState, NotFound, PriceTag, TutorAvatar } from "../ui";

const LESSON: Record<string, LucideIcon> = {
  video: PlayCircle,
  article: FileText,
  resource: Paperclip,
  quiz: CircleHelp,
  coding_exercise: Code2,
};

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;
const monthYear = (value: string) => new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const kindPlural = (label: string) => (label.endsWith("s") ? `${label}es` : `${label}s`);

function RatingLine({ course: c }: { course: CourseDetail }) {
  const { average, count } = c.rating;
  return (
    <p className="ud-rating-line">
      {average !== null && count > 0 ? (
        <span className="ud-rating" aria-label={`Rated ${average.toFixed(1)} out of 5`}>
          <strong>{average.toFixed(1)}</strong> <Stars value={average} />
          <span className="ud-rating-count">({plural(count, "rating")})</span>
        </span>
      ) : (
        <span className="ud-new">New course</span>
      )}
      <span>{enrolledLabel(c.student_count)}</span>
    </p>
  );
}

function Bullets({ id, title, items }: { id: string; title: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={id} className="ud-section">
      <h2 id={id}>{title}</h2>
      <ul className="ud-bullets">{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  );
}

function Course({ course: c }: { course: CourseDetail }) {
  useTitle(c.title);
  const [open, setOpen] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [playing, setPlaying] = useState(false);
  const lessons = c.outline.reduce((total, section) => total + section.lessons.length, 0);
  const quizzes = c.outline.flatMap((section) => section.lessons).filter((lesson) => lesson.type === "quiz").length;
  const allOpen = c.outline.length > 0 && open.size === c.outline.length;
  const applications = applicationState(c);
  const { applications_open_at: opens, applications_close_at: closes } = c.schedule ?? {};
  const live = c.course_type === "live_class";
  const when = c.schedule?.date ? dateLabel(c.schedule.date) : "";
  const time = c.schedule?.start_time ? `${c.schedule.start_time.slice(0, 5)}${c.schedule.end_time ? `–${c.schedule.end_time.slice(0, 5)}` : ""}` : "";
  const paragraphs = c.description.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const madeByEduNext = Boolean(c.provider);

  const toggle = (index: number) =>
    setOpen((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });

  const includes: { icon: LucideIcon; text: string }[] = [
    ...(c.duration ? [{ icon: Clock, text: `${c.duration} of learning` }] : []),
    { icon: Monitor, text: live ? "Live online class" : "Self-paced, learn on any device" },
    ...(when ? [{ icon: CalendarDays, text: [when, time].filter(Boolean).join(", ") }] : []),
    ...(lessons ? [{ icon: List, text: `${plural(c.outline.length, "module")}, ${plural(lessons, "lesson")}` }] : []),
    ...(quizzes ? [{ icon: CircleHelp, text: plural(quizzes, "quiz", "quizzes") }] : []),
    ...(c.has_certificate === false ? [] : [{ icon: Award, text: "Certificate of completion" }]),
  ];

  const tutorLink = c.tutor ? <Link to={`/tutors/${c.tutor.id}`}>{c.tutor.name}</Link> : c.tutor_name || null;

  return (
    <div className="ud">
      {/* Dark top band */}
      <section className="ud-band" aria-labelledby="course-title">
        <div className="ws-wrap">
          <div className="ud-col">
            <nav aria-label="Breadcrumb">
              <ol className="ud-crumbs">
                <li><Link to="/courses">Courses</Link></li>
                <li aria-hidden="true"><ChevronRight size={14} /></li>
                <li><Link to={`/courses?type=${c.course_type}`}>{kindPlural(c.course_type_label)}</Link></li>
                {c.category && (
                  <>
                    <li aria-hidden="true"><ChevronRight size={14} /></li>
                    <li><Link to={`/courses?category=${encodeURIComponent(c.category)}`}>{c.category}</Link></li>
                  </>
                )}
              </ol>
            </nav>
            <h1 id="course-title">{c.title}</h1>
            {(c.subtitle || c.summary) && <p className="ud-lead">{c.subtitle || c.summary}</p>}
            <div className="ud-badges">
              {c.bestseller && <span className="ud-badge ud-badge-best">Bestseller</span>}
              <span className="ud-badge">{c.course_type_label}</span>
              {c.is_free && <span className="ud-badge ud-badge-free">Free</span>}
            </div>
            <RatingLine course={c} />
            <p className="ud-by">
              {madeByEduNext ? (
                tutorLink ? <>Created by <strong>EduNext Tutor</strong> {tutorLink}</> : <>Created by <strong>EduNext SL</strong></>
              ) : (
                <>Created by {tutorLink}</>
              )}
            </p>
            <ul className="ud-facts">
              {c.updated_at && <li><CalendarDays size={16} aria-hidden="true" /> Last updated {monthYear(c.updated_at)}</li>}
              {c.language && <li><Globe2 size={16} aria-hidden="true" /> {c.language}</li>}
              {c.level && <li><BarChart3 size={16} aria-hidden="true" /> {c.level}</li>}
            </ul>
          </div>
        </div>
      </section>

      {/* Side card: floats over the band and stays in view on large screens */}
      <div className="ud-rail">
        <div className="ws-wrap ud-rail-wrap">
          <aside className="ud-side" aria-label="Enrolment">
            <CourseMedia course={c} caption="Preview this course" onPlay={() => setPlaying(true)} />
            <div className="ud-side-body">
              <p className="ud-price"><PriceTag course={c} /></p>
              {applications === "closed" ? (
                <p className="ud-apply ud-apply-closed"><strong>Applications closed</strong> This course is not accepting new students.</p>
              ) : applications === "soon" ? (
                <p className="ud-apply"><strong>Not open yet</strong> Applications open {lessonStart(opens!)}.</p>
              ) : (
                <>
                  <a href={appLink.course(c.id)} className="lp-btn ud-cta">{c.is_free ? "Enrol for free" : "Enrol in the app"} <ArrowRight size={17} aria-hidden="true" /></a>
                  {closes && <p className="ud-note">Applications close {lessonStart(closes)}.</p>}
                </>
              )}
              <a href={appLink.register} className="lp-btn lp-btn-line ud-cta">Create a free account</a>
              {applications === "open" && <p className="ud-note">{c.is_free ? "You enrol in the EduNext SL app: log in, or create a free account first." : "You pay and enrol in the EduNext SL app: log in, or create a free account first. The app tells you if online payment is not open yet."}</p>}
              <h2>This course includes:</h2>
              <ul className="ud-includes">
                {includes.map(({ icon: Icon, text }) => <li key={text}><Icon size={16} aria-hidden="true" /> {text}</li>)}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <div className="ud-body-bg">
      <div className="ws-wrap ud-body">
        <div className="ud-col">
          {c.objectives.length > 0 && (
            <section aria-labelledby="learn-title" className="ud-learn">
              <h2 id="learn-title">What you'll learn</h2>
              <ul>{c.objectives.map((item) => <li key={item}><Check size={17} aria-hidden="true" /> {item}</li>)}</ul>
            </section>
          )}

          {c.outline.length > 0 && (
            <section aria-labelledby="content-title" className="ud-section">
              <div className="ud-content-head">
                <div>
                  <h2 id="content-title">Course content</h2>
                  <p>{[plural(c.outline.length, "module"), plural(lessons, "lesson"), c.duration].filter(Boolean).join(" · ")}</p>
                </div>
                <button type="button" className="ud-link-btn" onClick={() => setOpen(allOpen ? new Set() : new Set(c.outline.map((_, i) => i)))}>
                  {allOpen ? "Collapse all modules" : "Expand all modules"}
                </button>
              </div>
              <div className="ud-modules">
                {c.outline.map((section, index) => {
                  const expanded = open.has(index);
                  return (
                    <div key={`${section.title}-${index}`} className="ud-module">
                      <h3>
                        <button type="button" aria-expanded={expanded} aria-controls={`module-${index}`} onClick={() => toggle(index)}>
                          <ChevronDown size={18} className={expanded ? "ud-open" : ""} aria-hidden="true" />
                          <span className="ud-module-title">{section.title}</span>
                          <span className="ud-count">{plural(section.lessons.length, "lesson")}</span>
                        </button>
                      </h3>
                      <ul id={`module-${index}`} hidden={!expanded}>
                        {section.lessons.map((lesson, position) => {
                          const Icon = LESSON[lesson.type] ?? FileText;
                          return (
                            <li key={`${lesson.title}-${position}`}>
                              <Icon size={16} aria-hidden="true" />
                              <span className="ud-lesson">
                                {lesson.title}
                                {lesson.starts_at && <small className="ud-lesson-start">Starts {lessonStart(lesson.starts_at)}</small>}
                              </span>
                              <span className="ud-count">{lesson.type_label}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          <Bullets id="requirements-title" title="Requirements" items={c.requirements} />

          {paragraphs.length > 0 && (
            <section aria-labelledby="description-title" className="ud-section">
              <h2 id="description-title">Description</h2>
              <div className="ud-prose">{paragraphs.map((p) => <p key={p}>{p}</p>)}</div>
            </section>
          )}

          <Bullets id="audience-title" title="Who this course is for" items={c.target_audience} />

          <Instructor course={c} />
          <CourseReviews courseId={c.id} />
          {c.instructor && <MoreByTutor current={c} tutor={c.instructor} />}
          <Related current={c} />
        </div>
      </div>
      </div>
      <VideoDialog course={playing ? c : null} onClose={() => setPlaying(false)} />
    </div>
  );
}

/** "Instructor": the tutor's public profile, with their photo (or initials when they have none). */
function Instructor({ course: c }: { course: CourseDetail }) {
  const [more, setMore] = useState(false);
  const t = c.instructor;
  if (!t) {
    return (
      <section aria-labelledby="instructor-title" className="ud-section">
        <h2 id="instructor-title">Instructor</h2>
        <p className="ud-muted">{c.tutor?.name || c.tutor_name || "The tutor for this course will be announced soon."}</p>
      </section>
    );
  }
  const long = t.bio.length > 360;
  const headline = [t.subject && `${t.subject} tutor`, t.qualification].filter(Boolean).join(" · ");
  const stats: { icon: LucideIcon; text: string }[] = [
    ...(t.rating.average !== null && t.rating.count > 0 ? [{ icon: Star, text: `${t.rating.average.toFixed(1)} tutor rating` }, { icon: Award, text: plural(t.rating.count, "rating") }] : []),
    ...(t.student_count > 0 ? [{ icon: Users, text: plural(t.student_count, "student") }] : []),
    { icon: BookOpen, text: plural(t.course_count, "course") },
    ...(t.experience_years > 0 ? [{ icon: Clock, text: `${plural(t.experience_years, "year")} of teaching` }] : []),
  ];
  return (
    <section aria-labelledby="instructor-title" className="ud-section">
      <h2 id="instructor-title">Instructor</h2>
      <h3 className="ud-tutor-name"><Link to={`/tutors/${t.id}`}>{t.name}</Link></h3>
      {headline && <p className="ud-tutor-headline">{headline}</p>}
      <div className="ud-tutor">
        <TutorAvatar tutor={t} className="ud-tutor-avatar" />
        <ul className="ud-tutor-stats">
          {stats.map(({ icon: Icon, text }) => <li key={text}><Icon size={15} aria-hidden="true" /> {text}</li>)}
        </ul>
      </div>
      {t.bio && (
        <>
          <p className={`ud-prose ud-bio${long && !more ? " ud-bio-short" : ""}`}>{t.bio}</p>
          {long && (
            <button type="button" className="ud-link-btn" aria-expanded={more} onClick={() => setMore(!more)}>
              {more ? "Show less" : "Show more"} <ChevronDown size={16} className={more ? "ud-open" : ""} aria-hidden="true" />
            </button>
          )}
        </>
      )}
    </section>
  );
}

/** "More courses by …": the tutor's other published courses, as cards. Left out if none. */
function MoreByTutor({ current, tutor }: { current: CourseCard; tutor: CourseInstructor }) {
  const rows = useData((signal) => api.courses({ tutor: tutor.id, page_size: 4 }, signal), `by-${tutor.id}`);
  const others = rows.data?.results.filter((course) => course.id !== current.id).slice(0, 3) ?? [];
  if (!others.length) return null;
  return (
    <section aria-labelledby="by-title" className="ud-section">
      <h2 id="by-title">More courses by <Link to={`/tutors/${tutor.id}`}>{tutor.name}</Link></h2>
      <div className="ud-cards">{others.map((course) => <CourseTile key={course.id} course={course} />)}</div>
    </section>
  );
}

/** "More courses you may like": other published courses, same subject first. Optional. */
function Related({ current }: { current: CourseDetail }) {
  const all = useData((signal) => api.courses({ page_size: 12 }, signal), "related");
  if (!all.data) return null;
  const tutorId = current.tutor?.id;
  const others = all.data.results.filter((course) => course.id !== current.id && (!tutorId || course.tutor?.id !== tutorId));
  const related = [
    ...others.filter((course) => course.category && course.category === current.category),
    ...others.filter((course) => !course.category || course.category !== current.category),
  ].slice(0, 4);
  if (!related.length) return null;
  return (
    <section aria-labelledby="related-title" className="ud-section">
      <h2 id="related-title">More courses you may like</h2>
      <ul className="ud-related">
        {related.map((course) => (
          <li key={course.id}>
            <article className="ud-related-card">
              <CourseThumb course={course} />
              <div className="ud-related-body">
                <h3>
                  <Link to={`/courses/${course.id}`} className="ws-stretch" aria-label={`${course.title}, ${course.course_type_label}. View details.`}>{course.title}</Link>
                </h3>
                <ul className="ud-chips">
                  <li className="ud-chip-kind">{course.course_type_label}</li>
                  {course.duration && <li><Clock size={14} aria-hidden="true" /> {course.duration}</li>}
                  {course.level && <li>{course.level}</li>}
                  <li className={course.is_free ? "ud-chip-free" : ""}>{offerLabel(course) ?? priceLabel(course)}</li>
                </ul>
              </div>
              <span className="ud-related-go" aria-hidden="true">View details <ArrowRight size={16} /></span>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Skeleton() {
  return (
    <div className="ud" role="status">
      <span className="ws-sr">Loading course</span>
      <div className="ud-band ud-band-skel" aria-hidden="true"><div className="ws-wrap"><div className="ud-col"><div className="ud-skel ud-skel-a" /><div className="ud-skel ud-skel-b" /><div className="ud-skel ud-skel-c" /></div></div></div>
      <div className="ws-wrap ud-body" aria-hidden="true"><div className="ud-col"><div className="ud-skel ud-skel-box" /></div></div>
    </div>
  );
}

export default function CourseDetailPage() {
  const { courseId = "" } = useParams();
  const course = useData((signal) => api.course(courseId, signal), courseId);
  // Opening another course (e.g. from "More courses you may like") starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [courseId]);
  if (course.missing) return <NotFound what="Course" back="/courses" backLabel="See all courses" />;
  if (course.error) return <div className="ws-section"><div className="ws-wrap"><ErrorState message={course.error} onRetry={course.retry} /></div></div>;
  if (!course.data) return <Skeleton />;
  return <Course key={course.data.id} course={course.data} />;
}
