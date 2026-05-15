import { useEffect, useMemo, useState } from "react";
import {
  broadcastNotification,
  getAiHistory,
  getExportsByUser,
  getJobMatchesByUser,
  getNotifications,
  getResumes,
  getTemplates,
} from "../api/client";
import Icon from "./Icon";

const AdminDashboard = ({ user }) => {
  const [tab, setTab] = useState("overview");
  const [resumes, setResumes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [exports, setExports] = useState([]);
  const [aiHistory, setAiHistory] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [jobMatches, setJobMatches] = useState([]);

  const load = async () => {
    try {
      const [resumePage, tpls, exps, history, notifs, jobs] = await Promise.all([
        getResumes(user.id),
        getTemplates(),
        getExportsByUser(user.id),
        getAiHistory(user.id),
        getNotifications(user.id),
        getJobMatchesByUser(user.id),
      ]);
      setResumes(resumePage.content || []);
      setTemplates(tpls || []);
      setExports(exps || []);
      setAiHistory(history || []);
      setNotifications(notifs || []);
      setJobMatches(jobs || []);
    } catch (error) {
      setResumes([]);
      setTemplates([]);
      setExports([]);
      setAiHistory([]);
      setNotifications([]);
      setJobMatches([]);
    }
  };

  useEffect(() => {
    load();
  }, [user.id]);

  const stats = useMemo(() => ([
    { label: "Total Resumes", value: String(resumes.length), sub: "From resume service", accent: "stat-accent" },
    { label: "Templates", value: String(templates.length), sub: "From template service", accent: "stat-success" },
    { label: "AI Calls", value: String(aiHistory.length), sub: "History entries", accent: "stat-accent" },
    { label: "Exports", value: String(exports.length), sub: "From export service", accent: "stat-gold" },
  ]), [resumes.length, templates.length, aiHistory.length, exports.length]);

  const onBroadcast = async () => {
    await broadcastNotification({
      message: "ResumeAI admin broadcast test",
      actionUrl: "/admin",
    });
    await load();
  };

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>Admin Panel</h2>
          <p className="text-sm text-muted mt-1">Live operational data from backend services</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={onBroadcast}><Icon name="notif" size={13} /> Broadcast Notification</button>
      </div>

      <div className="stats-grid">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className={`stat-value ${s.accent}`}>{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="tabs">
        {["overview", "templates", "notifications", "ai-usage"].map((t) => (
          <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t === "ai-usage" ? "AI Usage" : t.charAt(0).toUpperCase() + t.slice(1)}
          </div>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header"><h3>Exports By Format</h3></div>
            <div className="card-body">
              {["PDF", "DOCX", "JSON"].map((fmt) => {
                const count = exports.filter((e) => e.format === fmt).length;
                const width = exports.length ? (count / exports.length) * 100 : 0;
                return (
                  <div key={fmt} className="flex items-center gap-3" style={{ marginBottom: 14 }}>
                    <span style={{ fontSize: 13, width: 60 }}>{fmt}</span>
                    <div className="progress" style={{ flex: 1 }}>
                      <div className="progress-fill" style={{ width: `${width}%` }} />
                    </div>
                    <span className="text-sm fw-600">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><h3>Job Matches</h3></div>
            <div className="card-body">
              {jobMatches.slice(0, 6).map((m) => (
                <div key={m.matchId} className="flex items-center justify-between" style={{ marginBottom: 10 }}>
                  <span style={{ fontSize: 13 }}>{m.jobTitle}</span>
                  <span className="badge badge-info">{m.matchScore}%</span>
                </div>
              ))}
              {!jobMatches.length && <p className="text-sm text-muted">No matches found.</p>}
            </div>
          </div>
        </div>
      )}

      {tab === "templates" && (
        <div className="card">
          <div className="card-header"><h3>Template Management</h3></div>
          <table>
            <thead><tr><th>Template</th><th>Category</th><th>Tier</th><th>Usage</th><th>Status</th></tr></thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id}>
                  <td>{t.name}</td>
                  <td><span className="badge badge-info" style={{ fontSize: 11 }}>{t.category}</span></td>
                  <td><span className={`badge ${t.premium ? "badge-premium" : "badge-free"}`}>{t.premium ? "PREMIUM" : "FREE"}</span></td>
                  <td>{t.usageCount}</td>
                  <td><span className={`badge ${t.active ? "badge-success" : "badge-danger"}`}>{t.active ? "ACTIVE" : "INACTIVE"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "notifications" && (
        <div className="card">
          <div className="card-header"><h3>Recent Notifications</h3></div>
          <table>
            <thead><tr><th>Type</th><th>Message</th><th>Read</th><th>Created</th></tr></thead>
            <tbody>
              {notifications.map((n) => (
                <tr key={n.id}>
                  <td>{n.type}</td>
                  <td>{n.message}</td>
                  <td>{n.read ? "Yes" : "No"}</td>
                  <td>{new Date(n.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "ai-usage" && (
        <div className="card">
          <div className="card-header"><h3>AI Usage</h3></div>
          <table>
            <thead><tr><th>Type</th><th>Model</th><th>Tokens</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {aiHistory.map((h, idx) => (
                <tr key={`${h.requestType}-${h.createdAt}-${idx}`}>
                  <td>{h.requestType}</td>
                  <td>{h.model}</td>
                  <td>{h.tokensUsed}</td>
                  <td>{h.status}</td>
                  <td>{new Date(h.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

