import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "../api";
import { appLink } from "../config";
import { CourseTile, Empty, ErrorState, Loading, PageHero, Pagination } from "../ui";
import { useData, useTitle } from "../hooks";

const PAGE_SIZE = 12;

export default function CoursesPage() {
  useTitle("Courses");
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const category = params.get("category") ?? "";
  const price = params.get("price") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(q);

  // Search as the visitor types, after a short pause.
  useEffect(() => {
    if (search.trim() === q) return;
    const timer = window.setTimeout(() => update({ q: search.trim() }), 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: !("page" in changes) });
  };

  const filters = useData((signal) => api.courseFilters(signal), "filters");
  const courses = useData(
    (signal) => api.courses({ q, type, category, price, page, page_size: PAGE_SIZE }, signal),
    JSON.stringify({ q, type, category, price, page }),
  );
  const filtered = Boolean(q || type || category || price);

  return (
    <>
      <PageHero
        eyebrow="Learn online"
        title="Courses for every stage of your studies"
        actions={<a href={appLink.register} className="ws-btn ws-btn-light">Create a free account</a>}
      >
        <p>Full courses, short nano courses, masterclasses and live classes from EduNext SL and verified Sierra Leonean tutors. Study at your own pace, on any device.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          <form className="ws-filters" role="search" onSubmit={(event) => { event.preventDefault(); update({ q: search.trim() }); }}>
            <label className="ws-field">
              Search courses
              <input type="search" value={search} placeholder="Subject, course or tutor" onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label className="ws-field">
              Kind
              <select value={type} onChange={(event) => update({ type: event.target.value })}>
                <option value="">All kinds</option>
                {filters.data?.course_types.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <label className="ws-field">
              Subject
              <select value={category} onChange={(event) => update({ category: event.target.value })}>
                <option value="">All subjects</option>
                {filters.data?.categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
              </select>
            </label>
            <label className="ws-field">
              Price
              <select value={price} onChange={(event) => update({ price: event.target.value })}>
                <option value="">Free and paid</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </label>
          </form>

          {courses.error ? (
            <ErrorState message={courses.error} onRetry={courses.retry} />
          ) : courses.loading || !courses.data ? (
            <Loading label="Loading courses" />
          ) : courses.data.count === 0 ? (
            <Empty title={filtered ? "No courses match your search" : "Courses are coming soon"}>
              {filtered
                ? <button type="button" className="ws-btn ws-btn-outline" onClick={() => { setSearch(""); setParams(new URLSearchParams()); }}>Clear filters</button>
                : <p className="ws-muted">Create an account now and we will let you know when new courses open.</p>}
            </Empty>
          ) : (
            <>
              <p className="ws-result-count" aria-live="polite">
                {courses.data.count} {courses.data.count === 1 ? "course" : "courses"}
              </p>
              <div className="ws-grid">
                {courses.data.results.map((course) => <CourseTile key={course.id} course={course} />)}
              </div>
              <Pagination page={courses.data.page} totalPages={courses.data.total_pages} onPage={(next) => update({ page: String(next) })} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
