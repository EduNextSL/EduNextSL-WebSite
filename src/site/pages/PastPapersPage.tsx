import { FileText, Lock, ShieldCheck } from "lucide-react";

import { api } from "../api";
import { appLink } from "../config";
import { Empty, ErrorState, Loading, PageHero } from "../ui";
import { useData, useTitle } from "../hooks";

export default function PastPapersPage() {
  useTitle("Past papers");
  const summary = useData((signal) => api.pastPapers(signal), "summary");
  const data = summary.data;
  const years = data?.first_year && data.latest_year
    ? data.first_year === data.latest_year ? String(data.latest_year) : `${data.first_year}–${data.latest_year}`
    : "";

  return (
    <>
      <PageHero
        eyebrow="Revise with real exams"
        title="University past papers"
        actions={<>
          <a href={appLink.pastPapers} className="ws-btn ws-btn-light">Open past papers</a>
          <a href={appLink.register} className="ws-btn ws-btn-ghost">Create a free account</a>
        </>}
      >
        <p>Practise with real examination papers from your university, organised by programme, level and year.</p>
      </PageHero>
      <section className="ws-section ws-section-soft">
        <div className="ws-wrap">
          <div className="ws-figures" style={{ marginBottom: 32 }}>
            <div className="ws-card ws-figure"><strong>{data ? data.total.toLocaleString("en-GB") : "–"}</strong><span>past papers</span></div>
            <div className="ws-card ws-figure"><strong>{data ? data.universities.length : "–"}</strong><span>universities</span></div>
            <div className="ws-card ws-figure"><strong>{years || "–"}</strong><span>years covered</span></div>
            <div className="ws-card ws-figure"><strong>PDF</strong><span>read on any device</span></div>
          </div>

          {summary.error ? (
            <ErrorState message={summary.error} onRetry={summary.retry} />
          ) : !data ? (
            <Loading label="Loading past papers" cards={3} />
          ) : data.universities.length === 0 ? (
            <Empty title="Past papers are being added">
              <p className="ws-muted">Create an account and verify your student status to be ready when they open.</p>
            </Empty>
          ) : (
            <div className="ws-table-wrap">
              <table className="ws-table">
                <caption className="ws-muted ws-small" style={{ textAlign: "left", padding: "12px 14px" }}>Past papers by university</caption>
                <thead><tr><th scope="col">University</th><th scope="col">Papers</th><th scope="col">Courses</th><th scope="col">Latest year</th></tr></thead>
                <tbody>
                  {data.universities.map((row) => (
                    <tr key={row.name}><th scope="row">{row.name}</th><td>{row.papers}</td><td>{row.courses}</td><td>{row.latest_year}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
      <section className="ws-section">
        <div className="ws-wrap">
          <h2 className="ws-h2">How to get your papers</h2>
          <div className="ws-steps" style={{ marginTop: 20 }}>
            <article className="ws-card ws-step"><h3>Create your account</h3><p>Register free with your email.</p></article>
            <article className="ws-card ws-step"><h3>Verify you are a student</h3><p><ShieldCheck size={16} aria-hidden="true" /> Upload your student ID in the Verification Centre. We check it once.</p></article>
            <article className="ws-card ws-step"><h3>Study your papers</h3><p><FileText size={16} aria-hidden="true" /> See the papers for your programme and level, and study them anywhere.</p></article>
          </div>
          <p className="ws-muted ws-small" style={{ marginTop: 20 }}><Lock size={14} aria-hidden="true" /> Papers are shared only with verified students of the matching programme, to protect each university's material.</p>
        </div>
      </section>
    </>
  );
}
