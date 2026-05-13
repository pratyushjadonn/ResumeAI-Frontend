import { useEffect, useState } from "react";
import { COLORS } from "../constants";
import { createExport, getExportsByUser, getResumes } from "../api/client";
import Icon from "./Icon";

const ExportCenter = ({ user }) => {
  const [resumes, setResumes] = useState([]);
  const [exports, setExports] = useState([]);
  const [exporting, setExporting] = useState(null);
  const apiBase = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";

  const loadData = async () => {
    try {
      const [resumePage, exportJobs] = await Promise.all([
        getResumes(user.id),
        getExportsByUser(user.id),
      ]);
      setResumes(resumePage.content || []);
      setExports(exportJobs || []);
    } catch (error) {
      setResumes([]);
      setExports([]);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.id]);

  const startExport = async (resumeId, format) => {
    const key = `${resumeId}-${format}`;
    setExporting(key);
    try {
      const resume = resumes.find((r) => r.id === resumeId);
      await createExport(format, {
        userId: user.id,
        resumeId,
        templateKey: resume?.templateKey || "clean-minimal",
      });
      await loadData();
    } finally {
      setExporting(null);
    }
  };

  const resolveDownloadUrl = (downloadUrl) => {
    if (!downloadUrl) return "";
    if (downloadUrl.startsWith("http://") || downloadUrl.startsWith("https://")) {
      return downloadUrl;
    }
    if (downloadUrl.startsWith("/")) {
      return `${apiBase}${downloadUrl}`;
    }
    return `${apiBase}/${downloadUrl}`;
  };

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>Export Center</h2>
          <p className="text-sm text-muted mt-1">Download your resume as PDF</p>
        </div>
        <div>
          <span className="badge badge-info">Live export service</span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {resumes.map((r) => (
          <div key={r.id} className="card">
            <div className="card-body" style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 10, background: COLORS.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>R</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600 }}>{r.title}</div>
                <div className="text-sm text-muted">{r.status} · ATS {r.atsScore || 0}/100</div>
              </div>
              <div className="flex gap-2">
                <button
                  className="btn btn-sm btn-primary"
                  onClick={() => startExport(r.id, "PDF")}
                  disabled={exporting === `${r.id}-PDF`}
                >
                  {exporting === `${r.id}-PDF` ? "Exporting..." : "Download PDF"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-header"><h3>Recent Exports</h3></div>
        {!exports.length ? (
          <div className="card-body">
            <p className="text-sm">No recent exports yet.</p>
          </div>
        ) : (
          <table>
            <thead><tr><th>Resume ID</th><th>Format</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {exports.map((job) => (
                <tr key={job.jobId}>
                  <td>{job.resumeId}</td>
                  <td><span className="badge badge-info">{job.format}</span></td>
                  <td><span className={`badge ${job.status === "COMPLETED" ? "badge-success" : "badge-free"}`}>{job.status}</span></td>
                  <td>
                    {job.status === "COMPLETED" && job.downloadUrl ? (
                      <a className="btn btn-secondary btn-sm" href={resolveDownloadUrl(job.downloadUrl)} target="_blank" rel="noreferrer">
                        <Icon name="export" size={12} /> Download
                      </a>
                    ) : (
                      <button className="btn btn-secondary btn-sm" disabled>
                        <Icon name="export" size={12} /> Download
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default ExportCenter;
