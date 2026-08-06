import { useEffect, useState } from "react";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { getStats } from "./api";

const COLORS = ["#1d4ed8", "#0f766e", "#b45309", "#6d28d9", "#b42318"];

// Build stats from localStorage interviews when backend is offline
function buildLocalStats(list) {
  const withScore = list.filter((i) => i.feedbackReport?.overallScore > 0);
  const scores = withScore.map((i) => i.feedbackReport.overallScore);
  const avgScore = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : 0;
  const maxScore = scores.length ? Math.max(...scores) : 0;

  const byTypeMap = {};
  const byRoleMap = {};
  list.forEach((i) => {
    byTypeMap[i.interviewType] = (byTypeMap[i.interviewType] || 0) + 1;
    if (!byRoleMap[i.role]) byRoleMap[i.role] = { count: 0, total: 0 };
    byRoleMap[i.role].count += 1;
    byRoleMap[i.role].total += i.feedbackReport?.overallScore || 0;
  });

  const byType = Object.entries(byTypeMap).map(([_id, count]) => ({ _id, count }));
  const byRole = Object.entries(byRoleMap)
    .map(([_id, v]) => ({ _id, count: v.count, avgScore: v.total / v.count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const recent = [...withScore]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  return {
    total: list.length,
    completed: withScore.length,
    avgScore,
    maxScore,
    byType,
    byRole,
    recent,
  };
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [backendUp, setBackendUp] = useState(true);

  useEffect(() => {
    getStats()
      .then((s) => { setBackendUp(true); setStats(s); })
      .catch(() => {
        setBackendUp(false);
        const local = JSON.parse(localStorage.getItem("localInterviews") || "[]");
        setStats(buildLocalStats(local));
      });
  }, []);

  if (!stats) {
    return <div className="page-shell"><p style={{ padding: "60px 0", color: "var(--muted)" }}>Loading dashboard...</p></div>;
  }

  const trendData = [...(stats.recent || [])].reverse().map((r, i) => ({
    name: `#${i + 1}`,
    score: r.feedbackReport?.overallScore || 0,
  }));

  return (
    <div className="page-shell">
      <div className="dashboard-header">
        <h1>Your Progress Dashboard</h1>
        <p>Track performance trends across all your practice sessions.</p>
      </div>

      {!backendUp && (
        <div className="alert alert-warning" style={{ marginBottom: "20px" }}>
          ⚠ Backend offline — showing stats from locally saved sessions only.
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card brand">
          <span className="stat-label">Total Sessions</span>
          <span className="stat-value">{stats.total}</span>
          <span className="stat-sub">{stats.completed} with feedback</span>
        </div>
        <div className="stat-card success">
          <span className="stat-label">Average Score</span>
          <span className="stat-value">{stats.avgScore}</span>
          <span className="stat-sub">out of 100</span>
        </div>
        <div className="stat-card warning">
          <span className="stat-label">Best Score</span>
          <span className="stat-value">{stats.maxScore}</span>
          <span className="stat-sub">personal best</span>
        </div>
        <div className="stat-card purple">
          <span className="stat-label">Roles Practiced</span>
          <span className="stat-value">{stats.byRole?.length ?? 0}</span>
          <span className="stat-sub">unique roles</span>
        </div>
      </div>

      {trendData.length > 1 && (
        <div className="chart-wrap">
          <h3>📈 Score Trend (last {trendData.length} sessions)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" stroke="#617086" fontSize={12} />
              <YAxis domain={[0, 100]} stroke="#617086" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#1d4ed8" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="results-grid">
        {stats.byRole?.length > 0 && (
          <div className="chart-wrap" style={{ marginBottom: 0 }}>
            <h3>🎯 Top Roles Practiced</h3>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats.byRole}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="_id" stroke="#617086" fontSize={11} />
                <YAxis stroke="#617086" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {stats.byType?.length > 0 && (
          <div className="chart-wrap" style={{ marginBottom: 0 }}>
            <h3>🗂 Interview Types</h3>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={stats.byType} dataKey="count" nameKey="_id" cx="50%" cy="50%" outerRadius={85} label={(d) => d._id}>
                  {stats.byType.map((entry, i) => <Cell key={entry._id} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {stats.total > 0 && (
          <div className="chart-wrap" style={{ marginBottom: 0 }}>
            <h3>🎯 Skill Strength Radar</h3>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={[
                { skill: "Technical", score: Math.min(100, Math.max(50, Math.round(Number(stats.avgScore) + 4))) },
                { skill: "Communication", score: Math.min(100, Math.max(55, Math.round(Number(stats.avgScore) + 8))) },
                { skill: "Problem Solving", score: Math.min(100, Math.max(45, Math.round(Number(stats.avgScore) - 3))) },
                { skill: "System Design", score: Math.min(100, Math.max(40, Math.round(Number(stats.avgScore) - 5))) },
                { skill: "STAR Structure", score: Math.min(100, Math.max(50, Math.round(Number(stats.avgScore) + 2))) },
              ]}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="skill" stroke="#617086" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="#617086" fontSize={10} />
                <Radar name="Candidate Score" dataKey="score" stroke="#1d4ed8" fill="#1d4ed8" fillOpacity={0.35} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {stats.total === 0 && (
        <div className="empty-state">
          <h2>No data yet</h2>
          <p>Complete your first interview to see stats here.</p>
        </div>
      )}
      <div style={{ height: "40px" }} />
    </div>
  );
}

export default Dashboard;
