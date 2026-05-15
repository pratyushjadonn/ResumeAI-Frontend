import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import { generateSummary, getAiQuota, getJobMatchesByUser, getResumes } from "../api/client";
import Icon from "./Icon";
import ScoreRing from "./ScoreRing";
import EmptyState from "./EmptyState";

const Dashboard = ({ onNavigate, user }) => {
  const [resumes, setResumes] = useState([]);
  const [jobMatches, setJobMatches] = useState([]);
  const [quota, setQuota] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiCopied, setAiCopied] = useState(false);
  const [aiDisplay, setAiDisplay] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [resumePage, matches, quotaData] = await Promise.all([
          getResumes(user.id),
          getJobMatchesByUser(user.id),
          getAiQuota(user.id, user.premium),
        ]);
        setResumes(resumePage.content || []);
        setJobMatches(matches || []);
        setQuota(quotaData);
      } catch (_error) {
        setResumes([]);
        setJobMatches([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.id, user.premium]);

  const bestAts = useMemo(() => {
    if (!resumes.length) return 0;
    return resumes.reduce((best, resume) => Math.max(best, resume.atsScore || 0), 0);
  }, [resumes]);

  const recentResumes = resumes.slice(0, 3);
  const remainingCalls = quota?.remainingGenerationCalls ?? 0;
  const quotaPercent = user.premium
    ? 100
    : Math.max(0, Math.min(100, ((5 - remainingCalls) / 5) * 100));

  useEffect(() => {
    if (!aiOutput) {
      setAiDisplay("");
      return;
    }

    const words = aiOutput.split(" ");
    let index = 0;
    setAiDisplay("");
    const interval = setInterval(() => {
      index += 1;
      setAiDisplay(words.slice(0, index).join(" "));
      if (index >= words.length) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [aiOutput]);

  const runAiDemo = async () => {
    setAiLoading(true);
    setAiOutput("");
    setAiError("");
    setAiCopied(false);
    try {
      const summary = await generateSummary({
        targetRole: resumes[0]?.targetRole || "Software Engineer",
        yearsOfExperience: 5,
        skills: ["Java", "Spring Boot", "React", "Microservices"],
        focusArea: "scalable backend systems",
      });
      setAiOutput(summary.summary || "");
    } catch (error) {
      setAiError(error.message || "Unable to generate summary.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="content fade-up">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">My Resumes</div>
          <div className="stat-value stat-accent">{resumes.length}</div>
          <div className="stat-sub">{loading ? "Loading..." : "Live from backend"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best ATS Score</div>
          <div className="stat-value" style={{ color: bestAts > 0 ? "#16a34a" : "#94a3b8" }}>{bestAts > 0 ? bestAts : "N/A"}</div>
          <div className="stat-sub">{bestAts > 0 ? "Across all resumes" : "Not analyzed yet"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">AI Calls Left</div>
          <div className="stat-value stat-gold">{user.premium ? "Unlimited" : remainingCalls}</div>
          <div className="stat-sub">{user.premium ? "Premium plan" : "Monthly generation quota"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Job Matches</div>
          <div className="stat-value stat-accent">{jobMatches.length}</div>
          <div className="stat-sub">{jobMatches.filter((m) => m.bookmarked).length} bookmarked</div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3>Recent Resumes</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("resumes")}>View All</button>
          </div>
          <div className="card-body" style={{ padding: "14px" }}>
            {!recentResumes.length ? (
              <EmptyState
                title="No recent resumes"
                description="Create your first resume or open the resumes page to get started."
                actionText="Create resume"
                onAction={() => onNavigate("builder")}
              />
            ) : (
              recentResumes.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center gap-3"
                  style={{ padding: "10px 8px", borderBottom: `1px solid ${COLORS.border}`, cursor: "pointer" }}
                  onClick={() => onNavigate("builder", { resumeId: r.id })}
                >
                  <div style={{ width: 36, height: 36, borderRadius: 8, background: COLORS.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>R</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{r.title}</div>
                    <div className="text-sm text-muted">{r.targetRole || "No target role"} · {r.status}</div>
                  </div>
                  <ScoreRing score={r.atsScore || 0} size={48} />
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="ai-panel">
            <div className="flex items-center gap-2 mb-4" style={{ marginBottom: 10 }}>
              <Icon name="spark" size={18} color={COLORS.gold} />
              <h3 style={{ margin: 0 }}>AI Assistant</h3>
              <span className="badge badge-premium" style={{ marginLeft: "auto" }}>Live</span>
            </div>
            <p>Generate resume summaries and see instant AI output with an interactive result card.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
              <button className="btn btn-primary btn-sm" onClick={runAiDemo} disabled={aiLoading}>
                <Icon name="spark" size={12} /> {aiLoading ? "Generating..." : "Generate Summary"}
              </button>
              {aiOutput && (
                <button className="btn btn-secondary btn-sm" onClick={runAiDemo} disabled={aiLoading}>
                  <Icon name="refresh" size={12} /> Regenerate
                </button>
              )}
            </div>
            {aiError && (
              <p style={{ color: "#fecaca", marginTop: 12, fontSize: 13 }}>{aiError}</p>
            )}
            {(aiLoading || aiOutput) && (
              <div style={{ marginTop: 16, background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: 18, minHeight: 80 }}>
                {aiLoading && !aiOutput && <span className="pulse text-sm">Generating AI result…</span>}
                {!aiLoading && aiOutput && (
                  <>
                    <p style={{ fontSize: 13, color: "rgba(255,255,255,0.9)", lineHeight: 1.7, margin: 0 }}>{aiDisplay || aiOutput}</p>
                    <div className="flex items-center gap-2" style={{ marginTop: 14 }}>
                      <button className="btn btn-ghost btn-sm" onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(aiOutput);
                          setAiCopied(true);
                          setTimeout(() => setAiCopied(false), 1500);
                        } catch (_err) {
                          setAiError("Copy failed. Try again.");
                        }
                      }}>
                        {aiCopied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
            <div className="quota-bar" style={{ marginTop: 16 }}>
              <div className="quota-fill" style={{ width: `${quotaPercent}%` }} />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>
                {user.premium ? "Unlimited AI calls" : `${remainingCalls} generation calls left`}
              </span>
              <span className="text-sm" style={{ color: COLORS.gold, cursor: "pointer" }} onClick={() => onNavigate("profile")}>Plan →</span>
            </div>
          </div>

          <div className="card mt-3">
            <div className="card-header">
              <h3>Recent Job Matches</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => onNavigate("jobs")}>View all</button>
            </div>
            {!jobMatches.length ? (
              <EmptyState
                title="No job matches yet"
                description="Run a job match analysis to see recommended roles and match scores."
                actionText="Find Jobs"
                onAction={() => onNavigate("jobs")}
              />
            ) : (
              jobMatches.slice(0, 2).map((j) => (
                <div key={j.matchId} className="notif">
                  <div className="company-logo">J</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{j.jobTitle}</div>
                    <div className="text-sm text-muted">{j.source} · Resume #{j.resumeId}</div>
                  </div>
                  <span className="badge" style={{ background: j.matchScore >= 80 ? "#dcfce7" : "#fef3c7", color: j.matchScore >= 80 ? "#166534" : "#92400e" }}>{j.matchScore}%</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

