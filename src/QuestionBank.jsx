import { useMemo, useState } from "react";
import { QUESTION_BANK } from "./questionBankData";

function QuestionBank() {
  const [roleFilter, setRoleFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [diffFilter, setDiffFilter] = useState("");
  const [search, setSearch] = useState("");

  const roles = [...new Set(QUESTION_BANK.map((q) => q.role))];
  const types = [...new Set(QUESTION_BANK.map((q) => q.type))];
  const diffs = [...new Set(QUESTION_BANK.map((q) => q.difficulty))];

  const filtered = useMemo(() => QUESTION_BANK.filter((q) =>
    (!roleFilter || q.role === roleFilter) &&
    (!typeFilter || q.type === typeFilter) &&
    (!diffFilter || q.difficulty === diffFilter) &&
    (!search || q.q.toLowerCase().includes(search.toLowerCase()) || q.tags.some((t) => t.toLowerCase().includes(search.toLowerCase())))
  ), [roleFilter, typeFilter, diffFilter, search]);

  const badgeForType = (type) => {
    if (type === "Technical") return "badge-blue";
    if (type === "Behavioral") return "badge-purple";
    if (type === "System Design") return "badge-green";
    return "badge-yellow";
  };

  return (
    <div className="page-shell">
      <div className="qbank-header">
        <h1>Question Bank</h1>
        <span className="badge badge-blue">{filtered.length} questions</span>
      </div>
      <p style={{ color: "var(--muted)", margin: "0 0 20px" }}>
        Browse curated interview questions by role, type, and difficulty — no AI calls needed.
      </p>

      <div className="qbank-filters">
        <input placeholder="Search questions or tags..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ minWidth: "220px" }} />
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {roles.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
          <option value="">All Difficulties</option>
          {diffs.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      <div className="qbank-grid">
        {filtered.map((item, i) => (
          <article key={i} className="qbank-card">
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <span className={`badge ${badgeForType(item.type)}`}>{item.type}</span>
              <span className="badge badge-grey">{item.role}</span>
              <span className="badge badge-grey">{item.difficulty}</span>
            </div>
            <h4>{item.q}</h4>
            <div className="qbank-tags">
              {item.tags.map((t) => <span key={t} style={{ fontSize: "0.75rem", color: "var(--muted)", background: "var(--surface-muted)", padding: "2px 8px", borderRadius: "999px" }}>#{t}</span>)}
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="empty-state">
          <h2>No matches</h2>
          <p>Try adjusting your filters or search term.</p>
        </div>
      )}
      <div style={{ height: "40px" }} />
    </div>
  );
}

export default QuestionBank;
