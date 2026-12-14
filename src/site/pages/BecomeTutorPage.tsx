import { Link } from "react-router-dom";
import { BadgeCheck, BarChart3, Users, Wallet } from "lucide-react";

import { appLink } from "../config";
import { PageHero } from "../ui";
import { useTitle } from "../hooks";

const BENEFITS = [
  { icon: Users, title: "Reach students nationwide", text: "Teach verified students from universities and schools across Sierra Leone, online." },
  { icon: Wallet, title: "Earn from your courses", text: "Set a price for your courses and follow your earnings in the Tutor Portal." },
  { icon: BarChart3, title: "Tools to teach well", text: "Build lessons, set assignments and quizzes, run live classes and grade submissions in one place." },
  { icon: BadgeCheck, title: "A trusted badge", text: "Every tutor is reviewed by EduNext SL, so students know your courses meet our standard." },
];

export default function BecomeTutorPage() {
  useTitle("Become a tutor");
  return (
    <>
      <PageHero
        eyebrow="Teach on EduNext SL"
        title="Share what you know with the next generation"
        actions={<a href={appLink.tutorSignup} className="ws-btn ws-btn-light">Apply to teach</a>}
      >
        <p>EduNext SL works with qualified teachers, lecturers and professionals to build courses for Sierra Leonean students.</p>
      </PageHero>
      <section className="ws-section">
        <div className="ws-wrap">
          <div className="ws-grid">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <article key={title} className="ws-card ws-step" style={{ counterIncrement: "none" }}>
                <Icon size={30} aria-hidden="true" color="#30305f" />
                <h3 style={{ marginTop: 12 }}>{title}</h3>
                <p className="ws-muted">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          <h2 className="ws-h2">How to join</h2>
          <p className="ws-muted" style={{ marginBottom: 24 }}>Apply online in a few minutes. You don't need to contact us first.</p>
          <div className="ws-steps">
            <article className="ws-card ws-step"><h3>Create your tutor account</h3><p>Sign up as a tutor and tell us your subject, qualification and teaching experience. Your account is ready straight away.</p></article>
            <article className="ws-card ws-step"><h3>We review your application</h3><p>Our team checks your details. Follow the progress in your Tutor Portal; you'll get an email and a notification with the decision.</p></article>
            <article className="ws-card ws-step"><h3>Build your first course</h3><p>Once you're approved, create your course in the Tutor Portal and submit it. When it is approved, it appears on this website for students.</p></article>
          </div>
          <p style={{ marginTop: 28, display: "flex", flexWrap: "wrap", gap: 12 }}>
            <a href={appLink.tutorSignup} className="ws-btn">Apply to teach</a>
            <Link to="/tutors" className="ws-btn ws-btn-outline">Meet our tutors</Link>
          </p>
          <p className="ws-muted" style={{ marginTop: 16 }}>Questions before you apply? <a href="/#contact">Contact our team</a>.</p>
        </div>
      </section>
    </>
  );
}
