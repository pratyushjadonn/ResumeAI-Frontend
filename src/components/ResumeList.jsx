import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import { createResume, deleteResume, duplicateResume, getResumes, getTemplates } from "../api/client";
import Icon from "./Icon";

const SELECTED_TEMPLATE_KEY_STORAGE = "resumeai_selected_template_key";

const ResumeList = ({ onNavigate, user }) => {
  const [showNew, setShowNew] = useState(false);
  const [tab, setTab] = useState("all");
  const [resumes, setResumes] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", targetRole: "", templateId: "" });

  const loadData = async () => {
    setLoading(true);
    try {
      const [resumePage, templateList] = await Promise.all([getResumes(user.id), getTemplates()]);
      setResumes(resumePage.content || []);
      setTemplates(templateList || []);
      const selectedTemplateKey = localStorage.getItem(SELECTED_TEMPLATE_KEY_STORAGE) || "";
      const preferredTemplate = (templateList || []).find((t) => t.templateKey === selectedTemplateKey) || (templateList || [])[0];
      if (preferredTemplate) {
        setForm((current) => ({ ...current, templateId: String(preferredTemplate.id) }));
      }
    } catch (error) {
      setResumes([]);
      setTemplates([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.id]);

  const filteredResumes = useMemo(() => {
    if (tab === "all") return resumes;
    return resumes.filter((r) => (r.status || "").toLowerCase() === tab);
  }, [resumes, tab]);

  const counts = useMemo(() => ({
    all: resumes.length,
    draft: resumes.filter((r) => r.status === "DRAFT").length,
    complete: resumes.filter((r) => r.status === "COMPLETE").length,
  }), [resumes]);

  const onCreate = async () => {
    if (!form.title.trim()) return;

    const selectedTemplateByForm = templates.find((t) => String(t.id) === form.templateId);
    const selectedTemplateKey = localStorage.getItem(SELECTED_TEMPLATE_KEY_STORAGE) || "";
    const selectedTemplateByStorage = templates.find((t) => t.templateKey === selectedTemplateKey);
    const selectedTemplate = selectedTemplateByForm || selectedTemplateByStorage || templates[0] || null;
    const created = await createResume(user.id, {
      title: form.title.trim(),
      targetRole: form.targetRole.trim(),
      templateId: selectedTemplate ? Number(selectedTemplate.id) : null,
      templateKey: selectedTemplate?.templateKey || "clean-minimal",
    });

    if (selectedTemplate?.templateKey) {
      localStorage.setItem(SELECTED_TEMPLATE_KEY_STORAGE, selectedTemplate.templateKey);
    }
    setShowNew(false);
    setForm({ title: "", targetRole: "", templateId: "" });
    await loadData();
    onNavigate("builder", { resumeId: created.id });
  };

  const onDuplicate = async (event, resumeId) => {
    event.stopPropagation();
    await duplicateResume(user.id, resumeId);
    await loadData();
  };

  const onDelete = async (event, resumeId) => {
    event.stopPropagation();
    await deleteResume(user.id, resumeId);
    await loadData();
  };

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>My Resumes</h2>
          <p className="text-sm text-muted mt-1">{resumes.length} resumes · Live backend data</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary btn-sm"><Icon name="globe" size={13} /> Public Gallery</button>
          <button className="btn btn-primary" onClick={() => setShowNew(true)}><Icon name="plus" size={14} /> New Resume</button>
        </div>
      </div>

      <div className="tabs">
        {["all", "draft", "complete"].map((t) => (
          <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)} ({counts[t]})
          </div>
        ))}
      </div>

      <div className="resume-grid">
        {loading && <p className="text-sm text-muted">Loading resumes...</p>}
        {!loading && !filteredResumes.length && <p className="text-sm text-muted">No resumes found.</p>}
        {filteredResumes.map((r) => (
          <div key={r.id} className="resume-card" onClick={() => onNavigate("builder", { resumeId: r.id })}>
            <div className="resume-card-thumb" style={{ background: COLORS.surfaceAlt }}>
              <span style={{ fontSize: 30 }}>R</span>
              {r.public && <span className="badge badge-success" style={{ position: "absolute", top: 10, right: 10 }}>Public</span>}
            </div>
            <div className="resume-card-body">
              <h4>{r.title}</h4>
              <p>{r.targetRole || "No target role"} · {r.status}</p>
              <div className="flex items-center mt-2 gap-2">
                <span className="text-sm text-muted">ATS</span>
                <div className="ats-bar" style={{ flex: 1, height: 5, background: "#e5e7eb", borderRadius: 3 }}>
                  <div style={{ height: 5, borderRadius: 3, width: `${r.atsScore || 0}%`, background: (r.atsScore || 0) >= 80 ? "#16a34a" : (r.atsScore || 0) >= 60 ? "#d97706" : "#dc2626" }} />
                </div>
                <span className="text-sm fw-600">{r.atsScore || 0}</span>
              </div>
            </div>
            <div className="resume-card-footer">
              <div className="flex gap-2">
                <button className="btn btn-ghost btn-sm" onClick={(e) => onDuplicate(e, r.id)}><Icon name="copy" size={12} /></button>
                <button className="btn btn-ghost btn-sm" onClick={(e) => onDelete(e, r.id)}><Icon name="trash" size={12} /></button>
                <button className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}><Icon name="export" size={12} /></button>
              </div>
              <span className={`badge ${r.status === "COMPLETE" ? "badge-success" : "badge-free"}`}>{r.status}</span>
            </div>
          </div>
        ))}
        <div className="resume-card" style={{ border: `2px dashed ${COLORS.border}`, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", minHeight: 220, cursor: "pointer" }} onClick={() => setShowNew(true)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: COLORS.surfaceAlt, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px" }}>
              <Icon name="plus" size={20} color={COLORS.textMuted} />
            </div>
            <p className="text-sm text-muted">New Resume</p>
          </div>
        </div>
      </div>

      {showNew && (
        <div className="modal-bg" onClick={() => setShowNew(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Resume</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowNew(false)}><Icon name="close" size={15} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Resume Title</label>
                <input placeholder="e.g. Software Engineer - Stripe" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Target Job Title</label>
                <input placeholder="e.g. Senior Software Engineer" value={form.targetRole} onChange={(e) => setForm((f) => ({ ...f, targetRole: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Select Template</label>
                <select value={form.templateId} onChange={(e) => setForm((f) => ({ ...f, templateId: e.target.value }))}>
                  <option value="">Auto (recommended)</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowNew(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onCreate}>
                <Icon name="plus" size={13} /> Create Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeList;
