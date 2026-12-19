import { useState } from "react";
import { Link } from "react-router-dom";
import { Newspaper } from "lucide-react";

import { api, type NewsCard } from "../api";
import { fileUrl } from "../config";
import { publishedLabel } from "../format";
import { useData, useTitle } from "../hooks";
import { Empty, ErrorState, Loading, PageHero, Pagination } from "../ui";

export function NewsCover({ path, className }: { path: string | null; className: string }) {
  const [failed, setFailed] = useState(false);
  const src = fileUrl(path);
  if (!src || failed) {
    return <div className={`${className} nw-cover-none`} aria-hidden="true"><Newspaper size={36} /></div>;
  }
  return <img className={className} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

function NewsTile({ item }: { item: NewsCard }) {
  return (
    <article className="ws-card nw-card">
      <NewsCover path={item.cover} className="nw-cover" />
      <div className="nw-card-body">
        <p className="nw-meta">
          {item.category && <span className="nw-category">{item.category}</span>}
          <time dateTime={item.published_at}>{publishedLabel(item.published_at)}</time>
        </p>
        <h2 className="nw-title"><Link to={`/news/${item.id}`} className="ws-stretch">{item.title}</Link></h2>
        <p className="ws-muted">{item.summary}</p>
      </div>
    </article>
  );
}

export default function NewsPage() {
  useTitle("News");
  const [page, setPage] = useState(1);
  const news = useData((signal) => api.news(page, signal), `news-${page}`);

  return (
    <>
      <PageHero eyebrow="What's new" title="News">
        <p>Announcements, events and updates from EduNext SL.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          {news.error || news.missing ? (
            <ErrorState message={news.error ?? "News is not available right now. Please try again later."} onRetry={news.retry} />
          ) : !news.data ? (
            <Loading label="Loading news" cards={3} />
          ) : news.data.results.length === 0 ? (
            <Empty title="No news yet">
              <p className="ws-muted">Check back soon for announcements from EduNext SL.</p>
            </Empty>
          ) : (
            <>
              <div className="ws-grid nw-grid">
                {news.data.results.map((item) => <NewsTile key={item.id} item={item} />)}
              </div>
              <Pagination page={news.data.page} totalPages={news.data.total_pages} onPage={(next) => { setPage(next); window.scrollTo(0, 0); }} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
