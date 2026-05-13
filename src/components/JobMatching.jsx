import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import {
  analyzeJobMatch,
  bookmarkJob,
  fetchLinkedInJobs,
  fetchNaukriJobs,
  getJobMatchesByUser,
  getResumes,
} from "../api/client";
import Icon from "./Icon";
import EmptyState from "./EmptyState";

const JobMatching = ({ user }) => {
  const [tab, setTab] = useState("matches");
  const [matches, setMatches] = useState([]);
  const [fetched, setFetched] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ resumeId: "", jobTitle: "", jobDescription: "", location: "Bangalore" });

  const loadMatches = async () => {
    try {
      const [resumePage, byUser] = await Promise.all([getResumes(user.id), getJobMatchesByUser(user.id)]);
      const list = resumePage.content || [];
      setResumes(list);
      setMatches(byUser || []);
      if (!form.resumeId && list.length) {
        setForm((f) => ({ ...f, resumeId: String(list[0].id), jobTitle: list[0].targetRole || "Software Engineer" }));
      }
    } catch (error) {
      setResumes([]);
      setMatches([]);
    }
  };

  useEffect(() => {
    loadMatches();
  }, [user.id]);

  const toggleBookmark = async (id) => {
    await bookmarkJob(id);
    await loadMatches();
  };

  const runAnalyze = async () => {
    if (!form.resumeId || !form.jobTitle || !form.jobDescription.trim()) return;
    const resume = resumes.find((r) => String(r.id) === String(form.resumeId));
    setLoading(true);
    try {
      await analyzeJobMatch({
        userId: user.id,
        resumeId: Number(form.resumeId),
        jobTitle: form.jobTitle,
        jobDescription: form.jobDescription,
        resumeText: `${resume?.title || ""} ${resume?.summary || ""}`.trim() || "Resume text",
      });
      await loadMatches();
    } finally {
      setLoading(false);
    }
  };

  const runFetch = async (source) => {
    if (!form.jobTitle.trim()) return;
    setLoading(true);
    try {
      const body = { jobTitle: form.jobTitle, location: form.location };
      const jobs = source === "LINKEDIN" ? await fetchLinkedInJobs(body) : await fetchNaukriJobs(body);
      setFetched((jobs || []).map((j) => ({ ...j, temp: true })));
    } finally {
      setLoading(false);
    }
  };

  const topMatch = useMemo(() => matches.reduce((best, curr) => (curr.matchScore > (best?.matchScore || 0) ? curr : best), null), [matches]);
  const visible = tab === "bookmarked" ? matches.filter((j) => j.bookmarked) : [...matches, ...fetched];

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>Job Matching</h2>
          <p className="text-sm text-muted mt-1">Live data from jobmatch service</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm" onClick={() => runFetch("LINKEDIN")}>Fetch LinkedIn Jobs</button>
          <button className="btn btn-secondary btn-sm" onClick={() => runFetch("NAUKRI")}>Fetch Naukri Jobs</button>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="card-header"><h3>Analyse Job Fit</h3></div>
          <div className="card-body">
            <div className="form-group">
              <label>Select Resume</label>
              <select value={form.resumeId} onChange={(e) => setForm((f) => ({ ...f, resumeId: e.target.value }))}>
                {resumes.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Job Title</label>
              <input value={form.jobTitle} onChange={(e) => setForm((f) => ({ ...f, jobTitle: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Job Description</label>
              <textarea placeholder="Paste the full job description here..." rows={5} value={form.jobDescription} onChange={(e) => setForm((f) => ({ ...f, jobDescription: e.target.value }))} />
            </div>
            <button className="btn btn-primary w-full" onClick={runAnalyze} disabled={loading}>
              <Icon name="spark" size={13} /> {loading ? "Analysing..." : "Analyse Fit Score"}
            </button>
          </div>
        </div>
        <div>
          <div className="stat-card" style={{ marginBottom: 12 }}>
            <div className="stat-label">Top Match Score</div>
            <div className="stat-value stat-success">{topMatch ? `${topMatch.matchScore}%` : "-"}</div>
            <div className="stat-sub">{topMatch ? topMatch.jobTitle : "No match yet"}</div>
          </div>
          <div className="stat-card" style={{ marginBottom: 12 }}>
            <div className="stat-label">Bookmarked Jobs</div>
            <div className="stat-value stat-accent">{matches.filter((m) => m.bookmarked).length}</div>
            <div className="stat-sub">Saved for later review</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Jobs Fetched</div>
            <div className="stat-value">{fetched.length}</div>
            <div className="stat-sub">Fetched from external endpoints</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {["matches", "bookmarked"].map((t) => (
          <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t === "matches" ? `All Matches (${matches.length + fetched.length})` : `Bookmarked (${matches.filter((j) => j.bookmarked).length})`}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {visible.length ? visible.map((j) => (
          <div key={`${j.matchId}-${j.source}-${j.temp ? "temp" : "real"}`} className="job-card">
            <div className="company-logo" style={{ background: COLORS.surfaceAlt }}>J</div>
            <div style={{ flex: 1 }}>
              <div className="flex items-center gap-2 mb-1">
                <span style={{ fontSize: 14.5, fontWeight: 600 }}>{j.jobTitle}</span>
                <span className="badge badge-free" style={{ fontSize: 10 }}>{j.source}</span>
              </div>
              <div className="text-sm text-muted mb-2">Resume #{j.resumeId || "N/A"}</div>
              <div className="flex gap-2" style={{ flexWrap: "wrap" }}>
                {(j.missingSkills || []).slice(0, 6).map((s) => <span key={s} className="badge badge-info" style={{ fontSize: 11 }}>{s}</span>)}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 60, height: 6, background: COLORS.surfaceAlt, borderRadius: 3 }}>
                  <div style={{ width: `${j.matchScore}%`, height: "100%", borderRadius: 3, background: j.matchScore >= 80 ? "#16a34a" : "#d97706" }} />
                </div>
                <span style={{ fontSize: 14, fontWeight: 700, color: j.matchScore >= 80 ? "#16a34a" : "#d97706" }}>{j.matchScore}%</span>
              </div>
              {!j.temp && (
                <button className="btn btn-ghost btn-sm" onClick={() => toggleBookmark(j.matchId)}>
                  <Icon name="bookmark" size={14} color={j.bookmarked ? COLORS.accent : COLORS.textMuted} />
                </button>
              )}
            </div>
          </div>
        )) : (
          <EmptyState
            title="No job matches yet"
            description="Run an analysis or fetch jobs to populate recommendations here."
            actionText="Analyze a job"
            onAction={runAnalyze}
          />
        )}
        {tab === "bookmarked" && !matches.filter((j) => j.bookmarked).length && visible.length ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: COLORS.textMuted }}>
            <Icon name="bookmark" size={32} color={COLORS.border} />
            <p className="text-sm mt-2">No bookmarked jobs yet.</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default JobMatching;

