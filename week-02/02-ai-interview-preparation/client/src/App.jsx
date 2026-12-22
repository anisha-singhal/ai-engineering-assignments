import React, { useEffect, useState } from "react";
import { api } from "./api.js";
import Profiles from "./pages/Profiles.jsx";
import Practice from "./pages/Practice.jsx";
import History from "./pages/History.jsx";

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState([]);
  const [profileId, setProfileId] = useState("");
  const [error, setError] = useState("");

  async function loadProfiles() {
    try {
      setProfiles(await api("/profiles"));
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { loadProfiles(); }, []);

  const profile = profiles.find((p) => p._id === profileId);

  return (
    <div className="layout">
      <aside>
        <div className="brand">Interview <span>Prep</span></div>
        <nav>
          {["Profiles", "Practice", "History"].map((p) => (
            <button key={p} className={page === p ? "active" : ""} onClick={() => setPage(p)}>{p}</button>
          ))}
        </nav>
        <small>{profile ? `${profile.role} · ${profile.experienceLevel}` : "NO PROFILE SELECTED"}</small>
      </aside>
      <main>
        {error && <div role="alert" className="error">{error}</div>}
        {page === "Profiles" && (
          <Profiles profiles={profiles} selected={profileId} onSelect={setProfileId} onCreated={loadProfiles} />
        )}
        {page !== "Profiles" && !profile && <p>Select a profile on the Profiles page first.</p>}
        {page === "Practice" && profile && <Practice key={profile._id} profile={profile} />}
        {page === "History" && profile && <History key={profile._id} profile={profile} />}
      </main>
    </div>
  );
}
