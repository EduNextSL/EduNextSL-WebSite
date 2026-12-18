import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import { api, type NewsArticle } from "../api";
import { publishedLabel } from "../format";
import { useData, useTitle } from "../hooks";
import { ErrorState, NotFound } from "../ui";
import { NewsCover } from "./NewsPage";

function Article({ item }: { item: NewsArticle }) {
  useTitle(item.title);
  const paragraphs = item.body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <article className="ws-section">
      <div className="ws-wrap nw-article">
        <nav className="ws-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> <span aria-hidden="true">›</span> <Link to="/news">News</Link>
        </nav>
        <p className="nw-meta">
          {item.category && <span className="nw-category">{item.category}</span>}
          <time dateTime={item.published_at}>{publishedLabel(item.published_at)}</time>
        </p>
        <h1 className="ws-h1-dark">{item.title}</h1>
        <p className="nw-lead">{item.summary}</p>
        {item.cover && <NewsCover path={item.cover} className="nw-article-cover" />}
        <div className="nw-body">
          {paragraphs.map((text, index) => <p key={index} className="ws-prose">{text}</p>)}
        </div>
        <Link to="/news" className="ws-btn ws-btn-outline"><ArrowLeft size={16} aria-hidden="true" /> All news</Link>
      </div>
    </article>
  );
}

export default function NewsArticlePage() {
  const { articleId = "" } = useParams();
  const article = useData((signal) => api.newsArticle(articleId, signal), articleId);
  if (article.missing) return <NotFound what="Article" back="/news" backLabel="All news" />;
  if (article.error) {
    return <section className="ws-section"><div className="ws-wrap"><ErrorState message={article.error} onRetry={article.retry} /></div></section>;
  }
  if (!article.data) return <section className="ws-section"><div className="ws-wrap"><p className="ws-muted">Loading the article…</p></div></section>;
  return <Article item={article.data} />;
}
