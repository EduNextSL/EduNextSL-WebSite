import { useState } from "react";

import { api, type CourseReview } from "./api";
import { Stars } from "./courseVisuals";
import { dateLabel } from "./format";
import { useData } from "./hooks";

/** "What students say": the spread of ratings and the students' feedback. Left out until someone rates the course. */
export function CourseReviews({ courseId }: { courseId: string }) {
  const first = useData((signal) => api.reviews(courseId, 1, signal), `reviews-${courseId}`);
  const [more, setMore] = useState<{ page: number; rows: CourseReview[] }>({ page: 1, rows: [] });
  const [state, setState] = useState<"" | "busy" | "failed">("");
  if (!first.data || first.data.summary.average === null) return null;
  const { summary, total_pages } = first.data;
  const average = first.data.summary.average;
  // New feedback since the first page moves the rest down, so the same one can come back.
  const rows = [...new Map([...first.data.results, ...more.rows].map((row) => [row.id, row])).values()];

  const showMore = async () => {
    setState("busy");
    try {
      const next = await api.reviews(courseId, more.page + 1);
      setMore((old) => ({ page: next.page, rows: [...old.rows, ...next.results] }));
      setState("");
    } catch {
      setState("failed");
    }
  };

  return (
    <section aria-labelledby="reviews-title" className="ud-section">
      <h2 id="reviews-title">What students say</h2>
      <div className="ud-review-summary">
        <p className="ud-review-average">
          <strong>{average.toFixed(1)}<span className="ws-sr"> out of 5</span></strong>
          <Stars value={average} />
          <span>{summary.count.toLocaleString("en-GB")} {summary.count === 1 ? "rating" : "ratings"}</span>
        </p>
        <ul>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribution[star] ?? 0;
            return (
              <li key={star}>
                <span>{star} {star === 1 ? "star" : "stars"}</span>
                <span className="ud-review-bar" aria-hidden="true"><span style={{ width: `${(count / summary.count) * 100}%` }} /></span>
                <span>{count}</span>
              </li>
            );
          })}
        </ul>
      </div>
      {rows.length > 0 && (
        <ul className="ud-reviews">
          {rows.map((review) => (
            <li key={review.id}>
              <p className="ud-review-by">
                <strong>{review.student}</strong> <Stars value={review.rating} size={14} />
                <span className="ws-sr">{review.rating} out of 5</span> <span className="ud-count">{dateLabel(review.date)}</span>
              </p>
              <p className="ud-review-text">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
      {more.page < total_pages && (
        <button type="button" className="ud-link-btn" disabled={state === "busy"} onClick={() => void showMore()}>
          {state === "busy" ? "Loading…" : "Show more feedback"}
        </button>
      )}
      {state === "failed" && <p role="alert" className="ud-muted">More feedback could not be loaded. Please try again.</p>}
    </section>
  );
}
