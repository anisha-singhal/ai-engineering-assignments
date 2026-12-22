import React, { useState } from "react";
import { api } from "../api.js";

const empty = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, selected, onSelect, onCreated }) {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const created = await api("/profiles", {
        ...form,
        topics: form.topics.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setForm(empty);
      await onCreated();
      onSelect(created._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Interview profiles</h1>
      <section className="panel">
        <h2>New profile</h2>
        <form onSubmit={submit}>
          <div className="formgrid">
            <label>Role<input required value={form.role} onChange={set("role")} /></label>
            <label>Experience level
              <select value={form.experienceLevel} onChange={set("experienceLevel")}>
                {["Beginner", "Intermediate", "Advanced"].map((l) => <option key={l}>{l}</option>)}
              </select>
            </label>
            <label>Topics (comma separated)<input required value={form.topics} onChange={set("topics")} /></label>
          </div>
          <button disabled={busy}>{busy ? "Saving…" : "Create profile"}</button>
        </form>
        {error && <div role="alert" className="error">{error}</div>}
      </section>
      <div className="cards">
        {profiles.map((p) => (
          <article key={p._id}>
            <span className="tag">{p.experienceLevel}</span>
            <h2>{p.role}</h2>
            <p>{p.topics.join(", ")}</p>
            <button className={selected === p._id ? "" : "secondary"} onClick={() => onSelect(p._id)}>
              {selected === p._id ? "Selected" : "Select"}
            </button>
          </article>
        ))}
      </div>
      {!profiles.length && <p>No profiles yet.</p>}
    </>
  );
}
