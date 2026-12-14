import { Link, useParams } from "react-router-dom";

import { api, type TutorDetail } from "../api";
import { CourseTile, ErrorState, Loading, NotFound } from "../ui";
import { initials } from "../format";
import { useData, useTitle } from "../hooks";

function Tutor({ tutor }: { tutor: TutorDetail }) {
  useTitle(tutor.name);
  return (
    <>
      <section className="ws-hero">
        <div className="ws-wrap" style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
          <span className="ws-avatar" aria-hidden="true" style={{ width: 104, height: 104, fontSize: 36, marginBottom: 0 }}>{initials(tutor.name)}</span>
          <div>
            <nav className="ws-crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link> <span aria-hidden="true">›</span> <Link to="/tutors">Tutors</Link> <span aria-hidden="true">›</span> <span aria-current="page">{tutor.name}</span></nav>
            <h1 style={{ margin: "0 0 6px" }}>{tutor.name}</h1>
            <div className="ws-hero-meta" style={{ marginTop: 0 }}>
              {tutor.subject && <span>{tutor.subject}</span>}
              {tutor.qualification && <span>{tutor.qualification}</span>}
              {tutor.experience_years > 0 && <span>{tutor.experience_years} years teaching</span>}
            </div>
          </div>
        </div>
      </section>
      <section className="ws-section">
        <div className="ws-wrap">
          {tutor.bio && (
            <div className="ws-block" style={{ maxWidth: 800 }}>
              <h2 className="ws-h2">About {tutor.name.split(" ")[0]}</h2>
              <p className="ws-prose">{tutor.bio}</p>
            </div>
          )}
          <h2 className="ws-h2">Courses by {tutor.name}</h2>
          <div className="ws-grid" style={{ marginTop: 18 }}>
            {tutor.courses.map((course) => <CourseTile key={course.id} course={course} />)}
          </div>
        </div>
      </section>
    </>
  );
}

export default function TutorDetailPage() {
  const { tutorId = "" } = useParams();
  const tutor = useData((signal) => api.tutor(tutorId, signal), tutorId);
  if (tutor.missing) return <NotFound what="Tutor" back="/tutors" backLabel="See all tutors" />;
  if (tutor.error) return <div className="ws-section"><div className="ws-wrap"><ErrorState message={tutor.error} onRetry={tutor.retry} /></div></div>;
  if (!tutor.data) return <div className="ws-section"><div className="ws-wrap"><Loading label="Loading tutor" cards={3} /></div></div>;
  return <Tutor tutor={tutor.data} />;
}
