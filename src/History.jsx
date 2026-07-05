import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getInterviews, deleteInterview, toggleFavourite } from "./api";

function scorePillClass(score) {
  if (!score) return "none";
  if (score >= 70) return "high";
  if (score >= 40) return "mid";
  return "low";
}

function mergeAndDedupe(backendList, localList) {
  const backendIds = new Set(backendList.map((i) => i._id?.toString()));
  const localOnly = localList.filter((i) => !backendIds.has(i._id?.toString()));
  return [...backendList, ...localOnly].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );
}

function History() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendUp, setBackendUp] = useState(true);
  const [filterType, setFilterType] = useState("");
  const [search, setSearch] = useState("");
  const [showFavOnly, setShowFavOnly] = useState(false);

  const load = async () => {
    setLoading(true);
    const localList = JSON.parse(localStorage.getItem("localInterviews") || "[]");
    try {
      const data = await getInterviews({ type: filterType });
      setBackendUp(true);
      setInterviews(mergeAndDedupe(data, localList));
    } catch {
      setBackendUp(false);
      // Show local-only interviews when backend is down
      const filtered = filterType
        ? localList.filter((i) => i.interviewType === filterType)
        : localList;
      setInterviews(filtered);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filterType]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Delete this interview?")) return;
    // Remove from local list always
    const localList = JSON.parse(localStorage.getItem("localInterviews") || "[]");
    localStorage.setItem("localInterviews", JSON.stringify(localList.filter((i) => i._id !== id)));
    // Also remove from backend if it's a real Mongo id
    if (!id.toString().startsWith("local_")) {
      try { await deleteInterview(id); } catch { /* ignore */ }
    }
    setInterviews((c) => c.filter((i) => i._id !== id));
  };

  const handleFav = async (e, id) => {
    e.stopPropagation();
    // Toggle locally first (instant feedback)
    setInterviews((c) =>
      c.map((i) => (i._id === id ? { ...i, favourite: !i.favourite } : i))
    );
    // Persist to localStorage
    const localList = JSON.parse(localStorage.getItem("localInterviews") || "[]");
    const updated = localList.map((i) =>
      i._id === id ? { ...i, favourite: !i.favourite } : i
    );
    localStorage.setItem("localInterviews", JSON.stringify(updated));
    // Sync to backend if possible
    if (!id.toString().startsWith("local_")) {
      try { await toggleFavourite(id); } catch { /* ignore */ }
    }
  };

  const filtered = interviews
    .filter((i) => !showFavOnly || i.favourite)
    .filter((i) => !search || i.role?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="page-shell">
      <div className="history-header">
        <h1>Interview History</h1>
        <button className="primary-btn" onClick={() => navigate("/interview")}>+ New Interview</button>
      </div>

      {!backendUp && (
        <div className="alert alert-warning" style={{ marginBottom: "16px" }}>
          ⚠ Backend is offline — showing locally saved interviews only. Start the backend server to sync all sessions.
        </div>
      )}

      <div className="history-filters">
        <input placeholder="Search by role..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          <option>Technical</option>
          <option>Behavioral</option>
          <option>System Design</option>
          <option>HR Round</option>
          <option>Mixed</option>
        </select>
        <button className={showFavOnly ? "primary-btn" : "ghost-btn"} onClick={() => setShowFavOnly((s) => !s)}>
          ⭐ Favourites
        </button>
      </div>

      {loading ? (
        <p style={{ color: "var(--muted)", padding: "40px 0" }}>Loading...</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <h2>No interviews yet</h2>
          <p>Complete your first practice session to see it here.</p>
          <button className="primary-btn" onClick={() => navigate("/interview")}>Start Practicing</button>
        </div>
      ) : (
        <div className="history-list">
          {filtered.map((item) => {
            const score = item.feedbackReport?.overallScore;
            const isLocal = item._id?.toString().startsWith("local_");
            return (
              <article
                key={item._id}
                className="history-card"
                onClick={() => navigate("/result", { state: { id: item._id, backendSaved: !isLocal } })}
              >
                <div className="history-card-body">
                  <h3>
                    {item.role}
                    {item.favourite && " ⭐"}
                    {isLocal && (
                      <span className="badge badge-yellow" style={{ marginLeft: "8px", fontSize: "0.7rem" }}>local</span>
                    )}
                  </h3>
                  <div className="history-meta">
                    <span className="badge badge-blue">{item.interviewType}</span>
                    <span className="badge badge-purple">{item.difficulty}</span>
                    <span className="badge badge-grey">{item.experience}</span>
                    {item.company && <span className="badge badge-green">{item.company}</span>}
                  </div>
                  <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.85rem" }}>
                    {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    {" · "}{item.questions?.length || 0} questions
                  </p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "10px" }}>
                  <div className={`score-pill ${scorePillClass(score)}`}>{score ?? "—"}</div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button className="icon-btn" onClick={(e) => handleFav(e, item._id)} title="Toggle favourite">
                      {item.favourite ? "★" : "☆"}
                    </button>
                    <button className="icon-btn" onClick={(e) => handleDelete(e, item._id)} title="Delete">🗑</button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <div style={{ height: "40px" }} />
    </div>
  );
}

export default History;
