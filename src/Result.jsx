import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getInterview } from "./api";

function scoreClass(score) {
  if (score >= 80) return "excellent";
  if (score >= 60) return "good";
  if (score >= 40) return "fair";
  return "poor";
}

function signalClass(signal = "") {
  const s = signal.toLowerCase();
  if (s.includes("strong")) return "signal-strong";
  if (s.includes("weak") || s.includes("not")) return "signal-weak";
  return "signal-mixed";
}

function getLocalInterview(id) {
  const list = JSON.parse(localStorage.getItem("localInterviews") || "[]");
  return list.find((i) => i._id === id) || null;
}

function exportToPDF(data) {
  const role = data.role || data.form?.role || "Interview";
  const experience = data.experience || data.form?.experience || "";
  const interviewType = data.interviewType || data.form?.interviewType || "";
  const questions = data.questions || [];
  const report = data.feedbackReport || data.report || {};
  const date = new Date(data.createdAt).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  const qRows = questions.map((q, i) => {
    const fb = (report.questionFeedback || []).find((f) => f.id === q.id) || {};
    return `
      <div class="q-block">
        <div class="q-header">Q${i + 1} · <span class="skill">${q.skill || ""}</span>
          <span class="score-badge">Score: ${fb.score || 0}/100</span>
        </div>
        <p class="q-text">${q.question}</p>
        <div class="section-label">Your Answer</div>
        <p class="answer-text">${q.answer || "No answer submitted."}</p>
        <div class="section-label">Feedback</div>
        <p class="feedback-text">${fb.feedback || "No feedback."}</p>
        ${fb.betterAnswerIdea ? `<div class="section-label">Better Answer Idea</div><p class="tip-text">${fb.betterAnswerIdea}</p>` : ""}
      </div>
    `;
  }).join("");

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>AI Interview Report — ${role}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 13px; color: #0f1a2e; background: #fff; padding: 40px; line-height: 1.6; }
  .header { border-bottom: 3px solid #1d4ed8; padding-bottom: 18px; margin-bottom: 24px; }
  .header h1 { font-size: 22px; font-weight: 800; color: #1d4ed8; margin-bottom: 4px; }
  .header .meta { color: #617086; font-size: 12px; }
  .score-row { display: flex; gap: 24px; margin-bottom: 24px; }
  .stat-box { flex: 1; padding: 14px 18px; border-radius: 10px; background: #f0f5ff; border: 1px solid #dbeafe; }
  .stat-box .label { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #617086; }
  .stat-box .value { font-size: 24px; font-weight: 800; color: #1d4ed8; }
  .section { margin-bottom: 24px; }
  .section-title { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: #1d4ed8; border-bottom: 1px solid #dbeafe; padding-bottom: 6px; margin-bottom: 12px; }
  ul.list { padding-left: 18px; color: #344060; }
  ul.list li { margin-bottom: 5px; }
  .q-block { margin-bottom: 22px; padding: 16px; border: 1px solid #e2e8f0; border-radius: 10px; page-break-inside: avoid; }
  .q-header { font-size: 11px; font-weight: 700; color: #617086; margin-bottom: 7px; display: flex; gap: 10px; align-items: center; }
  .skill { background: #d1fae5; color: #0f766e; padding: 2px 8px; border-radius: 999px; font-size: 10px; }
  .score-badge { background: #dbeafe; color: #1d4ed8; padding: 2px 8px; border-radius: 999px; font-size: 10px; margin-left: auto; }
  .q-text { font-weight: 700; font-size: 13px; margin-bottom: 10px; color: #0f1a2e; }
  .section-label { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #617086; margin: 8px 0 4px; letter-spacing: 0.05em; }
  .answer-text { color: #344060; font-size: 12px; }
  .feedback-text { color: #344060; font-size: 12px; }
  .tip-text { color: #b45309; font-size: 12px; background: #fef3c7; padding: 8px 10px; border-radius: 6px; }
  .signal { display: inline-block; padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-top: 6px; background: #d1fae5; color: #0f766e; }
  .footer { margin-top: 32px; padding-top: 14px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #94a3b8; text-align: center; }
  @media print { body { padding: 24px; } }
</style>
</head>
<body>
  <div class="header">
    <h1>⚡ AI Interview Report — ${role}</h1>
    <div class="meta">${experience} · ${interviewType} · ${date}</div>
  </div>

  <div class="score-row">
    <div class="stat-box">
      <div class="label">Overall Score</div>
      <div class="value">${report.overallScore || 0}<span style="font-size:14px;color:#617086">/100</span></div>
    </div>
    <div class="stat-box" style="flex:3">
      <div class="label">Hiring Signal</div>
      <div class="signal">${report.hiringSignal || "—"}</div>
      <p style="margin-top:8px;color:#344060;font-size:12px">${report.summary || ""}</p>
    </div>
  </div>

  <div class="section">
    <div class="section-title">✅ Strengths</div>
    <ul class="list">${(report.strengths || []).map((s) => `<li>${s}</li>`).join("") || "<li>None identified.</li>"}</ul>
  </div>

  <div class="section">
    <div class="section-title">⚠ Areas to Improve</div>
    <ul class="list">${(report.improvements || []).map((s) => `<li>${s}</li>`).join("") || "<li>None identified.</li>"}</ul>
  </div>

  <div class="section">
    <div class="section-title">📝 Question-by-Question Breakdown</div>
    ${qRows}
  </div>

  <div class="section">
    <div class="section-title">🚀 Next Steps</div>
    <ul class="list">${(report.nextSteps || []).map((s) => `<li>${s}</li>`).join("") || "<li>None provided.</li>"}</ul>
  </div>

  <div class="footer">© 2026 Saiprasad Zampalwad · AI Interview App · Generated ${new Date().toLocaleString()}</div>
</body>
</html>`;

  const win = window.open("", "_blank");
  win.document.write(html);
  win.document.close();
  setTimeout(() => win.print(), 600);
}

function exportToMarkdown(data) {
  const role = data.role || data.form?.role || "Interview";
  const experience = data.experience || data.form?.experience || "";
  const interviewType = data.interviewType || data.form?.interviewType || "";
  const questions = data.questions || [];
  const report = data.feedbackReport || data.report || {};
  const date = new Date(data.createdAt || Date.now()).toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });

  let md = `# AI Interview Feedback Report — ${role}\n\n`;
  md += `- **Date**: ${date}\n`;
  md += `- **Experience**: ${experience}\n`;
  md += `- **Interview Type**: ${interviewType}\n`;
  md += `- **Overall Score**: ${report.overallScore || 0}/100\n`;
  md += `- **Hiring Signal**: ${report.hiringSignal || "N/A"}\n\n`;
  md += `## Summary\n${report.summary || ""}\n\n`;

  md += `## ✅ Strengths\n`;
  (report.strengths || []).forEach((s) => (md += `- ${s}\n`));

  md += `\n## ⚠ Areas to Improve\n`;
  (report.improvements || []).forEach((i) => (md += `- ${i}\n`));

  md += `\n## 📝 Question Breakdown\n\n`;
  questions.forEach((q, idx) => {
    const fb = (report.questionFeedback || []).find((f) => f.id === q.id) || {};
    md += `### Question ${idx + 1}: ${q.question}\n`;
    md += `- **Skill Area**: ${q.skill || "General"}\n`;
    md += `- **Score**: ${fb.score || 0}/100\n\n`;
    md += `**Your Answer:**\n> ${q.answer || "No answer submitted."}\n\n`;
    md += `**AI Feedback:**\n${fb.feedback || "No feedback."}\n\n`;
    if (fb.betterAnswerIdea) {
      md += `**Better Answer Suggestion:**\n${fb.betterAnswerIdea}\n\n`;
    }
    md += `---\n\n`;
  });

  const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `Interview_Report_${role.replace(/\s+/g, "_")}.md`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function Result() {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [offlineNotice, setOfflineNotice] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const requestedId = location.state?.id;
    const backendSaved = location.state?.backendSaved;

    async function load() {
      setLoading(true);
      setNotFound(false);

      if (requestedId) {
        if (requestedId.toString().startsWith("local_") || backendSaved === false) {
          const local = getLocalInterview(requestedId);
          if (local) { setData(local); setOfflineNotice(true); setLoading(false); return; }
        } else {
          try {
            const fromBackend = await getInterview(requestedId);
            if (fromBackend) { setData(fromBackend); setLoading(false); return; }
          } catch { /* fall through */ }
          const local = getLocalInterview(requestedId);
          if (local) { setData(local); setOfflineNotice(true); setLoading(false); return; }
        }
        setNotFound(true);
        setLoading(false);
        return;
      }

      // fallback: latest report in localStorage
      const raw = localStorage.getItem("latestInterviewReport");
      if (raw) {
        const parsed = JSON.parse(raw);
        setData(parsed);
        setOfflineNotice(parsed.savedToBackend === false);
        setLoading(false);
        return;
      }

      setNotFound(true);
      setLoading(false);
    }

    load();
  }, [location.state]);

  if (loading) return <div className="page-shell"><p style={{ padding: "60px 0", color: "var(--muted)" }}>Loading report...</p></div>;

  if (notFound || !data) {
    return (
      <div className="page-shell">
        <div className="empty-state" style={{ marginTop: "60px" }}>
          <h2>No report found</h2>
          <p>Complete a practice interview first, or pick one from your history.</p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            <button className="primary-btn" onClick={() => navigate("/interview")}>Start an Interview</button>
            <button className="ghost-btn" onClick={() => navigate("/history")}>View History</button>
          </div>
        </div>
      </div>
    );
  }

  const role = data.role || data.form?.role;
  const experience = data.experience || data.form?.experience;
  const interviewType = data.interviewType || data.form?.interviewType;
  const questions = data.questions || [];
  const report = data.feedbackReport || data.report || {};
  const scoreCls = scoreClass(report.overallScore || 0);

  return (
    <div className="page-shell">
      {offlineNotice && (
        <div className="alert alert-warning" style={{ marginTop: "24px" }}>
          ⚠ Saved locally — backend was unreachable. This session is stored in this browser only.
        </div>
      )}

      <section className="result-hero">
        <div>
          <span className="eyebrow">Feedback Report</span>
          <h1>{role} Interview Results</h1>
          <p>{report.summary}</p>
          <span className={`signal-badge ${signalClass(report.hiringSignal)}`}>{report.hiringSignal}</span>
          <div style={{ display: "flex", gap: "12px", marginTop: "22px", flexWrap: "wrap" }}>
            <button className="primary-btn" onClick={() => navigate("/interview")}>🔁 Practice Again</button>
            <button className="ghost-btn" onClick={() => navigate("/history")}>📁 View History</button>
            <button className="ghost-btn" onClick={() => navigate("/dashboard")}>📊 Dashboard</button>
            <button className="ghost-btn" onClick={() => exportToPDF(data)}>🖨 Export PDF</button>
            <button className="ghost-btn" onClick={() => exportToMarkdown(data)}>📝 Export Markdown</button>
          </div>
        </div>
        <div className="score-card" style={{ textAlign: "center" }}>
          <p className="status-label">Overall Score</p>
          <div style={{
            width: "130px", height: "130px", borderRadius: "50%",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            border: `5px solid ${scoreCls === "excellent" ? "#0f766e" : scoreCls === "good" ? "#1d4ed8" : scoreCls === "fair" ? "#b45309" : "#b42318"}`,
            margin: "16px auto",
          }}>
            <span style={{ fontSize: "2.2rem", fontWeight: 800 }}>{report.overallScore || 0}</span>
            <span style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase" }}>/ 100</span>
          </div>
          <p style={{ margin: 0, color: "var(--muted)", fontSize: "0.9rem" }}>{experience} · {interviewType}</p>
        </div>
      </section>

      <div className="tabs">
        {["overview", "questions", "nextsteps"].map((t) => (
          <button key={t} className={`tab-btn ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
            {t === "overview" ? "Overview" : t === "questions" ? "Question-by-Question" : "Next Steps"}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <section className="results-grid">
          <div className="panel">
            <div className="panel-head"><h2>✅ Strengths</h2></div>
            <ul className="feedback-list">
              {report.strengths?.length ? report.strengths.map((s) => <li key={s}>{s}</li>) : <li>No specific strengths identified.</li>}
            </ul>
          </div>
          <div className="panel">
            <div className="panel-head"><h2>⚠ Areas to Improve</h2></div>
            <ul className="feedback-list">
              {report.improvements?.length ? report.improvements.map((s) => <li key={s}>{s}</li>) : <li>No specific improvements identified.</li>}
            </ul>
          </div>
        </section>
      )}

      {activeTab === "questions" && (
        <section className="question-stack">
          {questions.map((q, i) => {
            const fb = (report.questionFeedback || []).find((f) => f.id === q.id) || {};
            const qScore = fb.score || 0;
            return (
              <article className="question-card" key={q.id || i}>
                <div className="question-topline">
                  <span className="question-index">Question {i + 1}</span>
                  <span className={`badge ${qScore >= 70 ? "badge-green" : qScore >= 40 ? "badge-yellow" : "badge-blue"}`}>Score: {qScore}/100</span>
                </div>
                <h3 style={{ margin: "0 0 10px", fontSize: "1.02rem" }}>{q.question}</h3>
                <div className="answer-review">
                  <div><strong>Your Answer</strong><p>{q.answer || "No answer submitted."}</p></div>
                  <div><strong>Feedback</strong><p>{fb.feedback || "No feedback available."}</p></div>
                </div>
                {fb.betterAnswerIdea && (
                  <div className="tip-box" style={{ marginTop: "12px" }}>
                    <strong style={{ fontSize: "0.82rem", display: "block", marginBottom: "4px" }}>💡 Better Answer Idea</strong>
                    <p style={{ margin: 0 }}>{fb.betterAnswerIdea}</p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {activeTab === "nextsteps" && (
        <section className="panel" style={{ marginBottom: "60px" }}>
          <div className="panel-head"><h2>🚀 Recommended Next Steps</h2></div>
          <div className="checklist">
            {report.nextSteps?.length ? report.nextSteps.map((s) => (
              <div key={s} className="checklist-item">
                <span className="check-badge">→</span><p>{s}</p>
              </div>
            )) : <p style={{ color: "var(--muted)" }}>No next steps provided.</p>}
          </div>
        </section>
      )}
      <div style={{ height: "40px" }} />
    </div>
  );
}

export default Result;
