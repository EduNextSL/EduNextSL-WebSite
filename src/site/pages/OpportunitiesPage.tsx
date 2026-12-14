import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { api } from "../api";
import { appLink } from "../config";
import { Empty, ErrorState, Loading, OpportunityTile, PageHero, Pagination } from "../ui";
import { useData, useTitle } from "../hooks";

export default function OpportunitiesPage() {
  useTitle("Opportunities");
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const [search, setSearch] = useState(q);

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!("page" in changes)) next.delete("page");
    setParams(next, { replace: !("page" in changes) });
  };

  useEffect(() => {
    if (search.trim() === q) return;
    const timer = window.setTimeout(() => update({ q: search.trim() }), 350);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const categories = useData((signal) => api.opportunityCategories(signal), "categories");
  const items = useData((signal) => api.opportunities({ q, category, page, page_size: 12 }, signal), `${q}#${category}#${page}`);

  return (
    <>
      <PageHero
        eyebrow="Grow your future"
        title="Scholarships, internships and jobs"
        actions={<a href={appLink.register} className="ws-btn ws-btn-light">Create an account to apply</a>}
      >
        <p>Open opportunities checked by EduNext SL. Apply in the EduNext SL app with your profile and CV, and follow your application from start to offer.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          <form className="ws-filters ws-filters-2" role="search" onSubmit={(event) => { event.preventDefault(); update({ q: search.trim() }); }}>
            <label className="ws-field">
              Search opportunities
              <input type="search" value={search} placeholder="Title or organisation" onChange={(event) => setSearch(event.target.value)} />
            </label>
            <label className="ws-field">
              Category
              <select value={category} onChange={(event) => update({ category: event.target.value })}>
                <option value="">All categories</option>
                {categories.data?.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
          </form>
          {items.error ? (
            <ErrorState message={items.error} onRetry={items.retry} />
          ) : !items.data ? (
            <Loading label="Loading opportunities" />
          ) : items.data.count === 0 ? (
            <Empty title={q || category ? "No open opportunities match your search" : "No open opportunities right now"}>
              <p className="ws-muted">New opportunities are added every week. Create an account to be notified.</p>
            </Empty>
          ) : (
            <>
              <p className="ws-result-count" aria-live="polite">{items.data.count} open {items.data.count === 1 ? "opportunity" : "opportunities"}</p>
              <div className="ws-grid">{items.data.results.map((item) => <OpportunityTile key={item.id} item={item} />)}</div>
              <Pagination page={items.data.page} totalPages={items.data.total_pages} onPage={(next) => update({ page: String(next) })} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
