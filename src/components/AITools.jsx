import { useEffect, useState } from "react";
import { COLORS } from "../constants";
import { generateSummary, getAiHistory, getAiQuota } from "../api/client";
import Icon from "./Icon";
import EmptyState from "./EmptyState";

const AITools = ({ user }) => {
  const [history, setHistory] = useState([]);
  const [quota, setQuota] = useState(null);
  const [result, setResult] = useState("");
  const [displayedResult, setDisplayedResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);

  const load = async () => {
    try {
      const [h, q] = await Promise.all([getAiHistory(user.id), getAiQuota(user.id, user.premium)]);
      setHistory(h || []);
      setQuota(q);
    } catch (_error) {
      setHistory([]);
    }
  };

  useEffect(() => {
    load();
  }, [user.id, user.premium]);

  useEffect(() => {
    if (!result) {
      setDisplayedResult("");
      return;
    }

    const words = result.split(" ");
    let index = 0;
    setDisplayedResult("");
    const interval = setInterval(() => {
      index += 1;
      setDisplayedResult(words.slice(0, index).join(" "));
      if (index >= words.length) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [result]);

  const copyResult = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 1500);
    } catch (_e) {
      setError("Copy failed. Please try again.");
    }
  };

  const runSummary = async () => {
    setLoading(true);
    setError("");
    setResult("");
    setDisplayedResult("");
    setCopySuccess(false);
    try {
      const response = await generateSummary({
        targetRole: "Software Engineer",
        yearsOfExperience: 5,
        skills: ["Java", "Spring Boot", "React", "MySQL"],
        focusArea: "microservices",
      });
      setResult(response.summary || "");
    } catch (e) {
      setError(e.message || "Unable to generate summary.");
    } finally {
      setLoading(false);
      await load();
    }
  };

  const quotaPercent = user.premium ? 100 : Math.max(0, Math.min(100, ((5 - (quota?.remainingGenerationCalls || 0)) / 5) * 100));
  const quotaLabel = user.premium ? "Unlimited generation calls" : `${quota?.remainingGenerationCalls || 0} generation calls left`;

  return (
    <div className="content fade-up">
      <h2 className="serif" style={{ fontSize: 22, marginBottom: 20 }}>AI Tools</h2>
      <div className="grid-2">
        <div className="ai-panel">
          <div className="flex items-center gap-2" style={{ marginBottom: 12 }}>
            <Icon name="spark" size={18} color={COLORS.gold} />
            <h3 style={{ margin: 0 }}>AI Content Suite</h3>
            <span className="badge badge-premium" style={{ marginLeft: "auto" }}>Live</span>
          </div>
          <p>Generate and improve resume content via AI service.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
            <button className="btn btn-primary btn-sm" onClick={runSummary} disabled={loading}>
              <Icon name="spark" size={12} /> {loading ? "Generating..." : "Generate Summary"}
            </button>
            {result && (
              <button className="btn btn-secondary btn-sm" onClick={runSummary} disabled={loading}>
                <Icon name="refresh" size={12} /> Regenerate
              </button>
            )}
          </div>
          {error && <p style={{ color: "#fecaca", marginTop: 12, fontSize: 13 }}>{error}</p>}
          {(loading || result) && (
            <div style={{ marginTop: 16, background: "rgba(255,255,255,0.09)", borderRadius: 8, padding: 16 }}>
              {loading && !result && <span className="pulse text-sm">Generating AI output…</span>}
              {!loading && result && (
                <>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.9)", lineHeight: 1.7, margin: 0 }}>{displayedResult || result}</p>
                  <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button className="btn btn-ghost btn-sm" onClick={copyResult}>{copySuccess ? "Copied" : "Copy"}</button>
                  </div>
                </>
              )}
            </div>
          )}
          <div className="quota-bar mt-3"><div className="quota-fill" style={{ width: `${quotaPercent}%` }} /></div>
          <div className="flex justify-between mt-1">
            <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
              {quotaLabel}
            </span>
          </div>
        </div>
        <div>
          <div className="card mb-3">
            <div className="card-header"><h3>AI Request History</h3></div>
            <table>
              <thead><tr><th>Type</th><th>Model</th><th>Tokens</th><th>Date</th></tr></thead>
              <tbody>
                {history.length ? history.map((h, idx) => (
                  <tr key={`${h.requestType}-${h.createdAt}-${idx}`}>
                    <td><span className="badge badge-info">{h.requestType}</span></td>
                    <td><code style={{ fontSize: 12 }}>{h.model}</code></td>
                    <td>{h.tokensUsed}</td>
                    <td className="text-muted">{new Date(h.createdAt).toLocaleString()}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} style={{ padding: 24 }}>
                      <EmptyState
                        title="Start using AI tools"
                        description="Generate summaries to build AI history and improve your resume quality."
                        actionText="Generate Summary"
                        onAction={runSummary}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AITools;

