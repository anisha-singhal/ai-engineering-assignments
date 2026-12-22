import React, { useState } from "react";
import { api } from "../services/api.js";

// Preview / regenerate never save. Only "Confirm and save" creates a StudyPlan.
export default function PlanPreview({ goals, run }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function selectGoal(id) {
    setGoalId(id);
    setPreview(null); // a preview belongs to one goal; drop it when the goal changes
    setDraft("");
    setError("");
    setSaved(false);
  }

  async function generate() {
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      setPreview(data);
      setDraft(data.generatedPlan);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function confirm() {
    const ok = await run("/plans/confirm", "POST", {
      goalId, goalVersion: preview.goalVersion, generatedPlan: draft,
    });
    if (ok) {
      setPreview(null);
      setDraft("");
      setSaved(true);
    }
  }

  return (
    <section className="panel">
      <h2>AI plan preview</h2>
      <label>
        Study goal
        <select value={goalId} disabled={loading} onChange={(e) => selectGoal(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((g) => <option key={g._id} value={g._id}>{g.subject}</option>)}
        </select>
      </label>
      <div className="actions">
        <button type="button" disabled={!goalId || loading} onClick={generate}>
          {preview ? "Regenerate" : "Preview AI plan"}
        </button>
      </div>
      {loading && <p role="status">Generating preview…</p>}
      {error && <div role="alert" className="error">{error}</div>}
      {saved && <p role="status">Plan saved. It is listed below.</p>}
      {preview && (
        <>
          <p>
            <strong>{preview.days}</strong> day(s), <strong>{preview.availableHours}</strong> hour(s) available.
            This draft is not saved yet; you can edit it before saving.
          </p>
          <textarea aria-label="Plan draft" rows={14} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <div className="actions">
            <button type="button" disabled={loading || !draft.trim()} onClick={confirm}>Confirm and save</button>
            <button type="button" className="secondary" disabled={loading} onClick={() => selectGoal(goalId)}>Discard</button>
          </div>
        </>
      )}
    </section>
  );
}
