import React, { useState } from "react";
import { api } from "../api.js";

export default function Practice({ profile }) {
  const [count, setCount] = useState(5);
  const [set, setSet] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [review, setReview] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  async function run(label, action) {
    setBusy(label);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message); // failed calls never show as AI output
    } finally {
      setBusy("");
    }
  }

  const generate = () => run("Generating questions…", async () => {
    setSet(await api("/practice/generate", { profileId: profile._id, questionCount: Number(count) }));
  });

  const submitAnswer = (e) => {
    e.preventDefault();
    run("Evaluating answer…", async () => {
      setReview(null);
      setReview(await api("/practice/review", { profileId: profile._id, question, answer }));
    });
  };

  return (
    <>
      <h1>Practice: {profile.role}</h1>
      <section className="panel">
        <h2>Question set</h2>
        <div className="actions">
          <label>Number of questions (1–10)
            <input type="number" min="1" max="10" value={count} onChange={(e) => setCount(e.target.value)} />
          </label>
        </div>
        <button disabled={!!busy} onClick={generate}>Generate questions</button>
        {set && <p className="notes">{set.questionsText}</p>}
      </section>
      <section className="panel">
        <h2>Answer a question</h2>
        <form onSubmit={submitAnswer}>
          <label>Question<input required value={question} onChange={(e) => setQuestion(e.target.value)} /></label>
          <label>Your answer<textarea required value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>
          <button disabled={!!busy || !question.trim() || !answer.trim()}>Get feedback</button>
        </form>
        {review && <p className="notes">{review.feedback}</p>}
      </section>
      {busy && <p role="status">{busy}</p>}
      {error && <div role="alert" className="error">{error}</div>}
    </>
  );
}
