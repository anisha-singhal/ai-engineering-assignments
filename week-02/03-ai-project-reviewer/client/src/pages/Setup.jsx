import React, { useState } from "react";
import { api } from "../api.js";

const mockRubric = {
  title: "Week 1 REST API project",
  assignmentInstructions: "Build an Express REST API for a todo list with create, list and delete endpoints.",
  criteria: "Functionality: Required endpoints work as described\nValidation: Rejects missing or malformed input with 400\nError handling: Failures return clear JSON errors and correct status codes\nCode organization: Routes, controllers and data access are separated",
};

export default function Setup({ rubrics, onSaved }) {
  const [rubric, setRubric] = useState(mockRubric);
  const [sub, setSub] = useState({ rubricId: "", projectName: "", summary: "", codeExcerpt: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(action, success) {
    setError("");
    setMessage("");
    try {
      await action();
      await onSaved();
      setMessage(success);
    } catch (err) {
      setError(err.message);
    }
  }

  const saveRubric = (e) => {
    e.preventDefault();
    save(() => api("/rubrics", "POST", {
      ...rubric,
      // one "Name: description" per line
      criteria: rubric.criteria.split("\n").filter((l) => l.trim()).map((l) => {
        const [name, ...rest] = l.split(":");
        return { name: name.trim(), description: rest.join(":").trim() };
      }),
    }), "Rubric saved.");
  };

  const saveSubmission = (e) => {
    e.preventDefault();
    save(() => api("/submissions", "POST", sub), "Submission saved.");
  };

  return (
    <>
      <h1>Setup</h1>
      {message && <p role="status">{message}</p>}
      {error && <div role="alert" className="error">{error}</div>}
      <section className="panel">
        <h2>Rubric</h2>
        <form onSubmit={saveRubric}>
          <label>Title<input required value={rubric.title} onChange={(e) => setRubric({ ...rubric, title: e.target.value })} /></label>
          <label>Assignment instructions<textarea required value={rubric.assignmentInstructions} onChange={(e) => setRubric({ ...rubric, assignmentInstructions: e.target.value })} /></label>
          <label>Criteria (one "Name: description" per line)<textarea required value={rubric.criteria} onChange={(e) => setRubric({ ...rubric, criteria: e.target.value })} /></label>
          <button>Save rubric</button>
        </form>
      </section>
      <section className="panel">
        <h2>Submission (synthetic)</h2>
        <form onSubmit={saveSubmission}>
          <label>Rubric
            <select required value={sub.rubricId} onChange={(e) => setSub({ ...sub, rubricId: e.target.value })}>
              <option value="">Select a rubric</option>
              {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </label>
          <label>Project name<input required value={sub.projectName} onChange={(e) => setSub({ ...sub, projectName: e.target.value })} /></label>
          <label>Summary<textarea required value={sub.summary} onChange={(e) => setSub({ ...sub, summary: e.target.value })} /></label>
          <label>Code excerpt (optional)<textarea value={sub.codeExcerpt} onChange={(e) => setSub({ ...sub, codeExcerpt: e.target.value })} /></label>
          <button>Save submission</button>
        </form>
      </section>
    </>
  );
}
