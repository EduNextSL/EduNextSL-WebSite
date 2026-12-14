import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { api } from "../api";
import { Empty, ErrorState, Loading, PageHero, Pagination, TutorTile } from "../ui";
import { useData, useTitle } from "../hooks";

export default function TutorsPage() {
  useTitle("Tutors");
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(q);

  useEffect(() => {
    if (search.trim() === q) return;
    const timer = window.setTimeout(() => setParams(search.trim() ? { q: search.trim() } : {}, { replace: true }), 350);
    return () => window.clearTimeout(timer);
  }, [search, q, setParams]);

  const tutors = useData((signal) => api.tutors({ q, page, page_size: 12 }, signal), `${q}#${page}`);

  return (
    <>
      <PageHero
        eyebrow="Meet the teachers"
        title="Learn from verified Sierra Leonean tutors"
        actions={<Link to="/become-a-tutor" className="ws-btn ws-btn-light">Become a tutor</Link>}
      >
        <p>Every tutor is reviewed by EduNext SL before they can publish a course. Find the right teacher for your subject.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          <form className="ws-filters ws-filters-2" role="search" onSubmit={(event) => event.preventDefault()}>
            <label className="ws-field">
              Search tutors
              <input type="search" value={search} placeholder="Name or subject" onChange={(event) => setSearch(event.target.value)} />
            </label>
          </form>
          {tutors.error ? (
            <ErrorState message={tutors.error} onRetry={tutors.retry} />
          ) : !tutors.data ? (
            <Loading label="Loading tutors" />
          ) : tutors.data.count === 0 ? (
            <Empty title={q ? "No tutors match your search" : "Our tutors are preparing their first courses"}>
              <Link to="/become-a-tutor" className="ws-btn ws-btn-outline">Teach on EduNext SL</Link>
            </Empty>
          ) : (
            <>
              <div className="ws-grid">{tutors.data.results.map((tutor) => <TutorTile key={tutor.id} tutor={tutor} />)}</div>
              <Pagination page={tutors.data.page} totalPages={tutors.data.total_pages}
                onPage={(next) => setParams({ ...(q ? { q } : {}), page: String(next) })} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
