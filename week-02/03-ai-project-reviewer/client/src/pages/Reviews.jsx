import React, { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Reviews({ submissions, onChanged }) {
  const [selectedId, setSelectedId] = useState("");
  const [reviews, setReviews] = useState([]);
  const [edits, setEdits] = useState({}); // reviewId -> edited final text
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const selected = submissions.find((s) => s._id === selectedId);

  async function loadReviews(id) {
    setReviews(await api(`/submissions/${id}/reviews`));
  }
  useEffect(() => {
    if (selectedId) loadReviews(selectedId).catch((err) => setError(err.message));
  }, [selectedId]);

  async function run(label, action) {
    setBusy(label);
    setError("");
    try {
      await action();
      await loadReviews(selectedId);
      await onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  const generate = () => run("Generating draft…", () => api(`/submissions/${selectedId}/reviews`, "POST"));
  const approve = (review) => run("Approving…", () =>
    api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: edits[review._id] ?? review.draftFeedback }));

  return (
    <>
      <h1>Submission reviews</h1>
      <div className="chat-grid">
        <section className="panel chat-list" aria-label="Submissions">
          {submissions.map((s) => (
            <button key={s._id} className="secondary" aria-pressed={s._id === selectedId} disabled={!!busy}
              onClick={() => setSelectedId(s._id)}>
              {s.projectName} <small>({s.status})</small>
            </button>
          ))}
          {!submissions.length && <p>No submissions. Add one in Setup.</p>}
        </section>
        <section>
          {!selected && <p>Select a submission.</p>}
          {selected && (
            <>
              <article className="panel">
                <span className="tag">{selected.rubricId?.title ?? "Rubric missing"}</span>
                <h2>{selected.projectName}</h2>
                <p className="notes">{selected.summary}</p>
                {selected.codeExcerpt && <pre className="notes">{selected.codeExcerpt}</pre>}
                <button disabled={!!busy} onClick={generate}>Generate AI draft</button>
              </article>
              {busy && <p role="status">{busy}</p>}
              {error && <div role="alert" className="error">{error}</div>}
              {reviews.map((r) => (
                <article className="panel" key={r._id}>
                  <span className="tag">{r.status}</span> <small>{new Date(r.createdAt).toLocaleString()}</small>
                  <h2>AI draft (not released)</h2>
                  <p className="notes">{r.draftFeedback}</p>
                  {r.status === "approved" ? (
                    <>
                      <h2>Instructor-approved feedback</h2>
                      <p className="notes">{r.finalFeedback}</p>
                    </>
                  ) : (
                    <>
                      <label>Final feedback (edit before approving)
                        <textarea rows={8} value={edits[r._id] ?? r.draftFeedback}
                          onChange={(e) => setEdits({ ...edits, [r._id]: e.target.value })} />
                      </label>
                      <button disabled={!!busy || !(edits[r._id] ?? r.draftFeedback).trim()} onClick={() => approve(r)}>
                        Approve and release
                      </button>
                    </>
                  )}
                </article>
              ))}
            </>
          )}
        </section>
      </div>
    </>
  );
}
