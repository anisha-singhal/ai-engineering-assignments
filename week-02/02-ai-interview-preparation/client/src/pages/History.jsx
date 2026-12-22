import React, { useEffect, useState } from "react";
import { api } from "../api.js";

// Loaded from MongoDB, so saved feedback survives a page refresh.
export default function History({ profile }) {
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/profiles/${profile._id}/reviews`).then(setReviews).catch((err) => setError(err.message));
  }, [profile._id]);

  if (error) return <div role="alert" className="error">{error}</div>;
  if (!reviews) return <p role="status">Loading…</p>;
  return (
    <>
      <h1>Feedback history: {profile.role}</h1>
      {!reviews.length && <p>No reviews yet.</p>}
      {reviews.map((r) => (
        <article className="panel" key={r._id}>
          <small>{new Date(r.createdAt).toLocaleString()}</small>
          <h2>{r.question}</h2>
          <p><strong>Answer:</strong> {r.answer}</p>
          <p className="notes">{r.feedback}</p>
        </article>
      ))}
    </>
  );
}
