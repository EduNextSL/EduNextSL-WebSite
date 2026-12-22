import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, Briefcase, CheckCircle2, ClipboardCheck, FileText, GraduationCap, HeartHandshake,
  Laptop, LifeBuoy, Lightbulb, MonitorSmartphone, Quote, Rocket, Sparkles, UserPlus,
} from "lucide-react";

import studentsLaptop from "../../assets/images/download.jpg";
import studentCampus from "../../assets/images/Zainab Central University.jpg";
import { api, type Figures } from "../api";
import { appLink } from "../config";
import { useContact } from "../contact";
import { Stars } from "../courseVisuals";
import { initials } from "../format";
import { useData, useTitle } from "../hooks";
import { Reveal } from "../motion";
import TeamCarousel from "../TeamCarousel";
import { faq } from "../faq";
import { loadTeam } from "../team";
import { testimonials } from "../testimonials";
import { CourseTile, Empty, ErrorState, Loading, OpportunityTile } from "../ui";

/* ---------- Hero ---------- */

function Hero({ figures }: { figures: Figures | null }) {
  const course = useData((signal) => api.courses({ page_size: 1 }, signal), "hero-course");
  const first = course.data?.results[0];
  return (
    <section className="lp-hero" aria-labelledby="hero-title">
      <div className="lp-wrap lp-hero-grid">
        <div className="lp-hero-copy">
          <p className="lp-eyebrow"><Sparkles size={15} aria-hidden="true" /> Online learning for students in Sierra Leone</p>
          <h1 id="hero-title">Learn Today. <span>Build Your Future.</span> Achieve More.</h1>
          <p className="lp-hero-text">
            Your journey to academic excellence and career success starts here. Access quality learning resources,
            discover opportunities and develop the skills you need to succeed.
          </p>
          <div className="lp-actions">
            <a href={appLink.register} className="lp-btn lp-btn-lg">Get Started <ArrowRight size={18} aria-hidden="true" /></a>
            <Link to="/courses" className="lp-btn lp-btn-line lp-btn-lg">Explore Courses</Link>
          </div>
          <ul className="lp-hero-points">
            <li><CheckCircle2 size={18} aria-hidden="true" /> Free to create an account</li>
            <li><CheckCircle2 size={18} aria-hidden="true" /> Learn on any device</li>
          </ul>
        </div>

        <div className="lp-hero-visual">
          <div className="lp-hero-photo">
            <img src={studentsLaptop} alt="Two students with their backpacks and a laptop, ready to learn" width="736" height="736" fetchPriority="high" />
          </div>
          {first && (
            <Link to={`/courses/${first.id}`} className="lp-float lp-float-course">
              <span className="lp-float-icon"><BookOpen size={20} aria-hidden="true" /></span>
              <span>
                <small>Latest course</small>
                <strong>{first.title}</strong>
                <em>{first.tutor?.name || first.tutor_name || first.provider || "EduNext SL"}</em>
              </span>
            </Link>
          )}
          {figures && figures.opportunities > 0 && (
            <Link to="/opportunities" className="lp-float lp-float-opps">
              <span className="lp-float-icon lp-float-icon-gold"><Briefcase size={20} aria-hidden="true" /></span>
              <span>
                <strong>{figures.opportunities.toLocaleString("en-GB")} open {figures.opportunities === 1 ? "opportunity" : "opportunities"}</strong>
                <small>Scholarships, internships and jobs</small>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Highlights: real figures only, otherwise what the platform offers ---------- */

const promises = [
  { icon: MonitorSmartphone, title: "Learn anywhere", text: "On your phone, tablet or laptop" },
  { icon: FileText, title: "Real past papers", text: "From universities in Sierra Leone" },
  { icon: GraduationCap, title: "Checked tutors", text: "Qualified before they teach" },
  { icon: Briefcase, title: "Real opportunities", text: "Reviewed before they are published" },
];

function Highlights({ figures }: { figures: Figures | null }) {
  const counts = figures
    ? ([
        { icon: BookOpen, value: figures.courses, label: figures.courses === 1 ? "Published course" : "Published courses" },
        { icon: GraduationCap, value: figures.tutors, label: figures.tutors === 1 ? "Verified tutor" : "Verified tutors" },
        { icon: FileText, value: figures.past_papers, label: figures.past_papers === 1 ? "Past paper" : "Past papers" },
        { icon: Briefcase, value: figures.opportunities, label: figures.opportunities === 1 ? "Open opportunity" : "Open opportunities" },
      ].filter((item) => item.value > 0))
    : [];
  // Figures are shown only when there are some; until then the section describes the platform instead.
  const items = counts.length >= 2
    ? counts.map(({ icon, value, label }) => ({ icon, title: value.toLocaleString("en-GB"), text: label }))
    : promises;

  return (
    <section className={`lp-wrap lp-highlights lp-highlights--${items.length}`} aria-label="EduNext SL at a glance">
      {items.map(({ icon: Icon, title, text }, i) => (
        <Reveal key={text} delay={i * 70} className="lp-highlight">
          <span className="lp-icon"><Icon size={22} aria-hidden="true" /></span>
          <span><strong>{title}</strong>{text}</span>
        </Reveal>
      ))}
    </section>
  );
}

/* ---------- Services ---------- */

const services = [
  { icon: Laptop, title: "Online Learning", text: "Full courses, nano courses, masterclasses and live classes from EduNext SL and verified tutors.", to: "/courses", cta: "Browse courses" },
  { icon: FileText, title: "Past Examination Papers", text: "Practise with real past papers from universities in Sierra Leone, organised by programme and year.", to: "/past-papers", cta: "See past papers" },
  { icon: ClipboardCheck, title: "Assignment Support", text: "Courses include assignments that tutors mark, so you get a score and written feedback on your work.", to: "/courses", cta: "Find a course" },
  { icon: GraduationCap, title: "Scholarships", text: "Scholarships checked by EduNext SL, with clear eligibility, requirements and deadlines.", to: "/opportunities?category=scholarships", cta: "View scholarships" },
  { icon: Briefcase, title: "Internships and Career Opportunities", text: "Internships and jobs you can apply for with your EduNext SL profile, and follow to the offer.", to: "/opportunities?category=internships", cta: "View internships" },
  { icon: Lightbulb, title: "Skills Development", text: "Short nano courses that build one practical skill at a time, at your own pace.", to: "/courses?type=nano", cta: "Build a skill" },
];

function Services() {
  return (
    <section className="lp-section" id="services" aria-labelledby="services-title">
      <div className="lp-wrap">
        <Heading id="services-title" kicker="Our services" title="Everything you need to learn and grow" text="One account for your studies, your exams and your next step." />
        <div className="lp-services">
          {services.map(({ icon: Icon, title, text, to, cta }, i) => (
            <Reveal key={title} delay={(i % 3) * 80}>
              <Link to={to} className="lp-service">
                <span className="lp-icon lp-icon-lg"><Icon size={26} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{text}</p>
                <span className="lp-more">{cta} <ArrowRight size={16} aria-hidden="true" /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Courses and opportunities from the backend ---------- */

function Heading({ id, kicker, title, text, link }: { id: string; kicker: string; title: string; text: string; link?: { to: string; label: string } }) {
  return (
    <div className={`lp-heading${link ? " lp-heading-row" : ""}`}>
      <div>
        <p className="lp-kicker">{kicker}</p>
        <h2 id={id}>{title}</h2>
        <p className="lp-sub">{text}</p>
      </div>
      {link && <Link to={link.to} className="lp-btn lp-btn-line">{link.label} <ArrowRight size={16} aria-hidden="true" /></Link>}
    </div>
  );
}

function Courses() {
  const courses = useData((signal) => api.courses({ page_size: 6 }, signal), "home-courses");
  return (
    <section className="lp-section lp-soft" aria-labelledby="courses-title">
      <div className="lp-wrap">
        <Heading id="courses-title" kicker="Explore courses" title="Start learning today" text="Published courses from EduNext SL and our verified tutors." link={{ to: "/courses", label: "View all courses" }} />
        {courses.error ? (
          <ErrorState message={courses.error} onRetry={courses.retry} />
        ) : !courses.data ? (
          <Loading label="Loading courses" cards={3} />
        ) : courses.data.results.length === 0 ? (
          <Empty title="New courses are on their way"><p className="ws-muted">Create your free account and we will let you know when courses are published.</p></Empty>
        ) : (
          <div className="ws-grid lp-grid-3 lp-swipe">
            {courses.data.results.map((course, i) => <Reveal key={course.id} delay={(i % 3) * 80}><CourseTile course={course} /></Reveal>)}
          </div>
        )}
      </div>
    </section>
  );
}

function Opportunities() {
  const items = useData((signal) => api.opportunities({ page_size: 3 }, signal), "home-opportunities");
  return (
    <section className="lp-section lp-soft" aria-labelledby="opportunities-title">
      <div className="lp-wrap">
        <Heading id="opportunities-title" kicker="Featured opportunities" title="Scholarships, internships and jobs" text="Open opportunities checked by EduNext SL. Apply in the app with your profile." link={{ to: "/opportunities", label: "View all opportunities" }} />
        {items.error ? (
          <ErrorState message={items.error} onRetry={items.retry} />
        ) : !items.data ? (
          <Loading label="Loading opportunities" cards={3} />
        ) : items.data.results.length === 0 ? (
          <Empty title="No open opportunities right now"><p className="ws-muted">New opportunities are added regularly. Check back soon.</p></Empty>
        ) : (
          <div className="ws-grid lp-grid-3 lp-swipe">
            {items.data.results.map((item, i) => <Reveal key={item.id} delay={(i % 3) * 80}><OpportunityTile item={item} /></Reveal>)}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- How it works and why choose us ---------- */

const steps = [
  { icon: UserPlus, title: "Create your account", text: "Sign up for free in a few minutes." },
  { icon: BookOpen, title: "Explore resources and opportunities", text: "Find courses, past papers, scholarships and internships." },
  { icon: Laptop, title: "Learn, practise and develop", text: "Study at your pace, complete assignments and practise past papers." },
  { icon: Rocket, title: "Build your future", text: "Apply for opportunities and take your next academic or career step." },
];

function HowItWorks() {
  return (
    <section className="lp-section" aria-labelledby="how-title">
      <div className="lp-wrap">
        <Heading id="how-title" kicker="How EduNext SL works" title="Four steps to get started" text="From sign-up to your next opportunity." />
        <ol className="lp-steps">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 90} className="lp-step">
                <span className="lp-step-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className="lp-icon lp-icon-lg"><Icon size={26} aria-hidden="true" /></span>
                <h3><span className="ws-sr">Step {i + 1}: </span>{title}</h3>
                <p>{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <div className="lp-center"><a href={appLink.register} className="lp-btn lp-btn-lg">Create your free account <ArrowRight size={18} aria-hidden="true" /></a></div>
      </div>
    </section>
  );
}

const reasons = [
  { icon: MonitorSmartphone, title: "Accessible digital learning", text: "Learn online on the device you already have, whenever suits you." },
  { icon: HeartHandshake, title: "Academic support", text: "Tutors who mark your work and help you understand where to improve." },
  { icon: Lightbulb, title: "Practical skills development", text: "Short courses and masterclasses focused on skills you can use." },
  { icon: FileText, title: "Learning resources", text: "Past papers and study materials organised by university and programme." },
  { icon: Briefcase, title: "Career opportunities", text: "Scholarships, internships and jobs reviewed before they are published." },
  { icon: GraduationCap, title: "Student-focused experience", text: "Built around the needs of students in Sierra Leone." },
];

function WhyChoose() {
  return (
    <section className="lp-section" id="about" aria-labelledby="about-title">
      <div className="lp-wrap lp-why">
        <Reveal className="lp-why-photo">
          <img src={studentCampus} alt="A smiling student on a university campus" loading="lazy" width="810" height="1080" />
        </Reveal>
        <div>
          <p className="lp-kicker">About EduNext SL</p>
          <h2 id="about-title">Why choose EduNext SL?</h2>
          <p className="lp-sub">
            EduNext SL is an online learning platform for students in Sierra Leone. We bring courses, past papers,
            tutors and opportunities together so you can prepare with confidence and plan your future.
          </p>
          <ul className="lp-reasons">
            {reasons.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="lp-icon"><Icon size={20} aria-hidden="true" /></span>
                <span><strong>{title}</strong>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------- Our team (from Admin → Our Team; hidden while nobody is listed) ---------- */

function OurTeam() {
  const team = useData(() => loadTeam(), "team").data ?? [];
  if (team.length === 0) return null;
  return (
    <section className="lp-section lp-team-section" id="team" aria-labelledby="team-title">
      <div className="lp-wrap">
        <Heading
          id="team-title"
          kicker="Our team"
          title="The people behind EduNext SL"
          text="A Sierra Leonean team working to help every student learn, prepare and find their next opportunity."
        />
        <TeamCarousel members={team} />
      </div>
    </section>
  );
}

/* ---------- What students say: real feedback from course ratings, and any stories added by hand ---------- */

function Testimonials() {
  const feedback = useData((signal) => api.feedback(signal), "home-feedback");
  const rows = feedback.data?.results ?? [];
  const stories = feedback.data?.stories ?? [];
  if (testimonials.length === 0 && stories.length === 0 && rows.length === 0) return null;
  return (
    <section className="lp-section" aria-labelledby="testimonials-title">
      <div className="lp-wrap">
        <Heading id="testimonials-title" kicker="Student feedback" title="What students say" text="In their own words." />
        <div className="ws-grid lp-grid-3">
          {testimonials.map((item) => (
            <figure className="lp-testimonial" key={item.name}>
              <Quote size={28} aria-hidden="true" />
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                {item.photo && <img src={item.photo} alt="" loading="lazy" />}
                <span><strong>{item.name}</strong>{item.detail}</span>
              </figcaption>
            </figure>
          ))}
          {stories.map((item) => (
            <figure className="lp-testimonial" key={item.id}>
              <Quote size={28} aria-hidden="true" />
              <blockquote>{item.quote}</blockquote>
              <figcaption>
                <span className="lp-feedback-avatar" aria-hidden="true">{initials(item.name)}</span>
                <span><strong>{item.name}</strong>{item.detail}</span>
              </figcaption>
            </figure>
          ))}
          {rows.map((item) => (
            <figure className="lp-testimonial" key={item.id}>
              <Quote size={28} aria-hidden="true" />
              <p className="lp-feedback-stars"><Stars value={item.rating} size={16} /><span className="ws-sr">{item.rating} out of 5</span></p>
              <blockquote>{item.comment}</blockquote>
              <figcaption>
                <span className="lp-feedback-avatar" aria-hidden="true">{initials(item.student)}</span>
                <span><strong>{item.student}</strong><Link to={`/courses/${item.course.id}`}>{item.course.title}</Link></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */


function Faq() {
  const { phone, phoneHref } = useContact();
  return (
    <section className="lp-section lp-soft" aria-labelledby="faq-title">
      <div className="lp-wrap lp-faq-grid">
        <div>
          <p className="lp-kicker">FAQ</p>
          <h2 id="faq-title">Frequently asked questions</h2>
          <p className="lp-sub">Can't find what you are looking for? We're happy to help.</p>
          <div className="lp-help">
            <LifeBuoy size={22} aria-hidden="true" />
            <span>
              <strong>Need help?</strong>
              Call <a href={phoneHref}>{phone}</a> or <a href={appLink.support}>visit the Help Centre</a>.
            </span>
          </div>
        </div>
        <div className="lp-faq">
          {faq(phone).map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Page ---------- */

export default function HomePage() {
  useTitle("");
  const figures = useData((signal) => api.figures(signal), "figures");
  return (
    <div className="lp">
      <Hero figures={figures.data ?? null} />
      <Highlights figures={figures.data ?? null} />
      <Services />
      <Courses />
      <HowItWorks />
      <WhyChoose />
      <OurTeam />
      <Opportunities />
      <Testimonials />
      <Faq />
    </div>
  );
}
