import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import Setup from "./pages/Setup.jsx";
import Reviews from "./pages/Reviews.jsx";

export default function App() {
  const [page, setPage] = useState("Reviews");
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    try {
      const [r, s] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setRubrics(r);
      setSubmissions(s);
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { load(); }, []);

  return (
    <div className="layout">
      <aside>
        <div className="brand">Project <span>Review</span></div>
        <nav>
          {["Reviews", "Setup"].map((p) => (
            <button key={p} className={page === p ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
        </nav>
        <small>SYNTHETIC DATA ONLY</small>
      </aside>
      <main>
        {error && <div role="alert" className="error">{error}</div>}
        {page === "Setup" && <Setup rubrics={rubrics} onSaved={load} />}
        {page === "Reviews" && <Reviews submissions={submissions} onChanged={load} />}
      </main>
    </div>
  );
}
