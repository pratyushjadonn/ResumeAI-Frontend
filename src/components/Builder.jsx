import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import {
  createSection,
  deleteSection,
  generateSectionSummary,
  generateSummary,
  getAiHistory,
  getResumes,
  getSections,
  improveSectionWithAi,
  runAtsCheck,
  toggleSectionVisibility,
  updateResumeAtsScore,
  updateResume,
  updateSection,
} from "../api/client";
import Icon from "./Icon";
import ScoreRing from "./ScoreRing";
import AtsScore from "./AtsScore";

const PREVIEW_PROFILE_STORAGE_PREFIX = "resumeai_preview_profile_";

const SECTION_TYPES = [
  "PERSONAL_INFO",
  "SUMMARY",
  "EXPERIENCE",
  "EDUCATION",
  "PROJECTS",
  "SKILLS",
  "CERTIFICATIONS",
  "LANGUAGES",
  "VOLUNTEER",
  "CUSTOM",
];

const sectionTemplates = {
  "modern-professional": {
    preview: {
      fontFamily: "'DM Sans', sans-serif",
      headingTransform: "uppercase",
      dividerWeight: 2,
      accentColor: "#5b5fcf",
      layout: "modern",
      bodyFontSize: 11,
    },
    sections: [
      { title: "Summary", type: "SUMMARY", content: "- Write a concise 3-4 line profile\n- Focus on outcomes, strengths, and target role" },
      { title: "Experience", type: "EXPERIENCE", content: "- Add recent roles with measurable achievements\n- Mention technologies and ownership" },
      { title: "Education", type: "EDUCATION", content: "- Degree, institution, graduation year\n- Add relevant coursework if needed" },
      { title: "Skills", type: "SKILLS", content: "- Languages\n- Frameworks\n- Tools\n- Platforms" },
      { title: "Projects", type: "PROJECTS", content: "- Highlight 2-3 projects\n- Mention impact, stack, and responsibilities" },
    ],
  },
  "clean-minimal": {
    preview: {
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
      headingTransform: "none",
      dividerWeight: 1,
      accentColor: "#0f766e",
      layout: "minimal",
      bodyFontSize: 10.5,
    },
    sections: [
      { title: "Summary", type: "SUMMARY", content: "Briefly describe your background, strengths, and job focus." },
      { title: "Experience", type: "EXPERIENCE", content: "- Keep bullets impact-first\n- Show progression and ownership" },
      { title: "Education", type: "EDUCATION", content: "Add qualifications and notable academic achievements." },
      { title: "Skills", type: "SKILLS", content: "Use ATS-friendly keywords and clear categories." },
      { title: "Projects", type: "PROJECTS", content: "Include project scope, tools, and outcomes." },
    ],
  },
  "classic-executive": {
    preview: {
      fontFamily: "'Georgia', serif",
      headingTransform: "uppercase",
      dividerWeight: 2,
      accentColor: "#92400e",
      layout: "classic",
      bodyFontSize: 11,
    },
    sections: [
      { title: "Summary", type: "SUMMARY", content: "Executive profile focused on strategy, leadership, and business impact." },
      { title: "Experience", type: "EXPERIENCE", content: "- Emphasize leadership scope\n- Show business outcomes and transformation impact" },
      { title: "Education", type: "EDUCATION", content: "List advanced degrees, institutions, and honors." },
      { title: "Certifications", type: "CERTIFICATIONS", content: "Add certifications and year completed." },
      { title: "Skills", type: "SKILLS", content: "Highlight strategic, operational, and leadership capabilities." },
    ],
  },
  "creative-portfolio": {
    preview: {
      fontFamily: "'Candara', 'Segoe UI', sans-serif",
      headingTransform: "uppercase",
      dividerWeight: 2,
      accentColor: "#be185d",
      layout: "creative",
      bodyFontSize: 11,
    },
    sections: [
      { title: "Summary", type: "SUMMARY", content: "Creative profile communicating your style, craft, and domain focus." },
      { title: "Projects", type: "PROJECTS", content: "- Showcase standout portfolio work\n- Mention collaboration and impact" },
      { title: "Skills", type: "SKILLS", content: "List tools, workflows, and production capabilities." },
      { title: "Education", type: "EDUCATION", content: "Include formal training and specialized courses." },
      { title: "Experience", type: "EXPERIENCE", content: "Describe shipped work and measurable outcomes." },
    ],
  },
  default: {
    preview: {
      fontFamily: "'DM Sans', sans-serif",
      headingTransform: "uppercase",
      dividerWeight: 2,
      accentColor: "#5b5fcf",
      layout: "modern",
      bodyFontSize: 11,
    },
    sections: [
      { title: "Summary", type: "SUMMARY", content: "Write a short summary tailored to your target role." },
      { title: "Experience", type: "EXPERIENCE", content: "- Add work experience\n- Focus on measurable impact" },
      { title: "Education", type: "EDUCATION", content: "Add your academic qualifications." },
      { title: "Skills", type: "SKILLS", content: "List relevant technical and professional skills." },
    ],
  },
};

const normalizeType = (value) => {
  if (!value) return "CUSTOM";
  const normalized = String(value).trim().toUpperCase().replace(/\s+/g, "_");
  return SECTION_TYPES.includes(normalized) ? normalized : "CUSTOM";
};

const humanizeType = (value) => String(value || "CUSTOM").toLowerCase().replace(/_/g, " ");

const profileStorageKey = (resumeId) => `${PREVIEW_PROFILE_STORAGE_PREFIX}${resumeId}`;

const getStoredPreviewProfile = (resumeId, user) => {
  if (!resumeId) {
    return { name: user?.name || "", email: user?.email || "" };
  }
  try {
    const raw = localStorage.getItem(profileStorageKey(resumeId));
    if (!raw) {
      return { name: user?.name || "", email: user?.email || "" };
    }
    const parsed = JSON.parse(raw);
    return {
      name: parsed?.name || user?.name || "",
      email: parsed?.email || user?.email || "",
    };
  } catch (_error) {
    return { name: user?.name || "", email: user?.email || "" };
  }
};

const splitPreviewBlocks = (text) => {
  const lines = String(text || "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return [];

  const blocks = [];
  let bullets = [];

  const flushBullets = () => {
    if (bullets.length) {
      blocks.push({ kind: "bullets", items: bullets });
      bullets = [];
    }
  };

  for (const line of lines) {
    if (/^(-|\*)\s+/.test(line)) {
      bullets.push(line.replace(/^(-|\*)\s+/, "").trim());
    } else {
      flushBullets();
      blocks.push({ kind: "paragraph", text: line });
    }
  }

  flushBullets();
  return blocks;
};

const Builder = ({ user, initialResumeId }) => {
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState(initialResumeId ? String(initialResumeId) : "");
  const [sections, setSections] = useState([]);
  const [activeSectionId, setActiveSectionId] = useState(null);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftType, setDraftType] = useState("CUSTOM");
  const [draftContent, setDraftContent] = useState("");
  const [draftAiGenerated, setDraftAiGenerated] = useState(false);

  const [tab, setTab] = useState("content");
  const [history, setHistory] = useState([]);
  const [atsInput, setAtsInput] = useState("");
  const [atsResult, setAtsResult] = useState(null);
  const [atsError, setAtsError] = useState("");

  const [saving, setSaving] = useState(false);
  const [savingResume, setSavingResume] = useState(false);
  const [sectionLoading, setSectionLoading] = useState(false);
  const [aiSectionLoading, setAiSectionLoading] = useState(false);
  const [atsLoading, setAtsLoading] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [sectionError, setSectionError] = useState("");
  const [aiSectionError, setAiSectionError] = useState("");

  const [addForm, setAddForm] = useState({ title: "", type: "CUSTOM", content: "" });
  const [resumeDraft, setResumeDraft] = useState({ title: "", targetRole: "", summary: "" });
  const [profileDraft, setProfileDraft] = useState({ name: user?.name || "", email: user?.email || "" });

  const selectedResume = useMemo(
    () => resumes.find((r) => String(r.id) === String(resumeId)) || null,
    [resumes, resumeId]
  );

  const activeSection = useMemo(
    () => sections.find((s) => s.id === activeSectionId) || null,
    [sections, activeSectionId]
  );

  const templateConfig = selectedResume
    ? sectionTemplates[selectedResume.templateKey] || sectionTemplates.default
    : sectionTemplates.default;

  const sectionSuggestions = templateConfig.sections || [];
  const previewConfig = templateConfig.preview || sectionTemplates.default.preview;

  useEffect(() => {
    if (initialResumeId) {
      setResumeId(String(initialResumeId));
    }
  }, [initialResumeId]);

  useEffect(() => {
    if (!selectedResume) return;
    setResumeDraft({
      title: selectedResume.title || "",
      targetRole: selectedResume.targetRole || "",
      summary: selectedResume.summary || "",
    });
  }, [selectedResume]);

  useEffect(() => {
    setProfileDraft(getStoredPreviewProfile(resumeId, user));
  }, [resumeId, user]);

  useEffect(() => {
    if (!activeSection) {
      setDraftTitle("");
      setDraftType("CUSTOM");
      setDraftContent("");
      setDraftAiGenerated(false);
      return;
    }
    setDraftTitle(activeSection.title || "");
    setDraftType(normalizeType(activeSection.type));
    setDraftContent(activeSection.content || "");
    setDraftAiGenerated(Boolean(activeSection.aiGenerated));
  }, [activeSection]);

  const loadResumes = async () => {
    const resumePage = await getResumes(user.id);
    const list = resumePage.content || [];
    setResumes(list);
    if (!resumeId && list.length) {
      setResumeId(String(list[0].id));
    }
  };

  const loadSections = async (id) => {
    if (!id) return;
    const list = await getSections(user.id, id);
    const sorted = [...list].sort((a, b) => a.displayOrder - b.displayOrder);
    setSections(sorted);
    if (sorted.length) {
      setActiveSectionId((current) => {
        if (current && sorted.some((item) => item.id === current)) {
          return current;
        }
        return sorted[0].id;
      });
    } else {
      setActiveSectionId(null);
    }
  };

  const loadAiHistory = async () => {
    const items = await getAiHistory(user.id);
    setHistory(items || []);
  };

  useEffect(() => {
    const load = async () => {
      try {
        await loadResumes();
        await loadAiHistory();
      } catch (_error) {
        setResumes([]);
        setHistory([]);
      }
    };
    load();
  }, [user.id]);

  useEffect(() => {
    if (resumeId) {
      loadSections(Number(resumeId));
    }
  }, [resumeId]);

  const persistPreviewProfile = () => {
    if (!resumeId) return;
    localStorage.setItem(profileStorageKey(resumeId), JSON.stringify(profileDraft));
  };

  const onToggleVisibility = async (sectionId) => {
    await toggleSectionVisibility(user.id, Number(resumeId), sectionId);
    await loadSections(Number(resumeId));
  };

  const onDeleteSection = async (sectionId) => {
    if (!resumeId) return;
    const confirmed = window.confirm("Delete this section permanently?");
    if (!confirmed) return;
    setSectionError("");
    setSectionLoading(true);
    try {
      await deleteSection(user.id, Number(resumeId), sectionId);
      await loadSections(Number(resumeId));
    } catch (error) {
      setSectionError(error.message || "Unable to delete this section.");
    } finally {
      setSectionLoading(false);
    }
  };

  const onOpenAddModal = () => {
    setSectionError("");
    setAddForm({ title: "", type: "CUSTOM", content: "" });
    setShowAddModal(true);
  };

  const prefillFromTemplate = (item) => {
    setAddForm({
      title: item.title,
      type: normalizeType(item.type),
      content: item.content || "",
    });
  };

  const hasDuplicateTitle = (title, excludeId = null) => {
    const normalized = String(title || "").trim().toLowerCase();
    if (!normalized) return false;
    return sections.some((section) => section.id !== excludeId && String(section.title || "").trim().toLowerCase() === normalized);
  };

  const hasDuplicateType = (type, excludeId = null) => {
    const normalized = normalizeType(type);
    if (normalized === "CUSTOM") return false;
    return sections.some((section) => section.id !== excludeId && normalizeType(section.type) === normalized);
  };

  const onCreateSection = async () => {
    if (!resumeId) return;

    const sectionType = normalizeType(addForm.type);
    const templateMatch = sectionSuggestions.find((item) => normalizeType(item.type) === sectionType);
    const title = addForm.title.trim() || templateMatch?.title || humanizeType(sectionType);

    if (hasDuplicateTitle(title)) {
      setSectionError("A section with this name already exists.");
      return;
    }

    if (hasDuplicateType(sectionType)) {
      setSectionError("This section type already exists. Use CUSTOM for additional custom blocks.");
      return;
    }

    const content = addForm.content.trim()
      || templateMatch?.content
      || `Add your ${humanizeType(sectionType)} details here.`;

    setSectionLoading(true);
    setSectionError("");
    try {
      await createSection(user.id, Number(resumeId), {
        title,
        type: sectionType,
        content,
        visible: true,
        aiGenerated: false,
      });
      await loadSections(Number(resumeId));
      setShowAddModal(false);
    } catch (error) {
      setSectionError(error.message || "Unable to create section right now.");
    } finally {
      setSectionLoading(false);
    }
  };

  const onInitializeTemplateSections = async () => {
    if (!resumeId) return;

    const existingTitles = new Set(sections.map((item) => String(item.title || "").trim().toLowerCase()));
    const existingNonCustomTypes = new Set(
      sections
        .map((item) => normalizeType(item.type))
        .filter((type) => type !== "CUSTOM")
    );
    const missing = sectionSuggestions.filter((item) => {
      const titleMissing = !existingTitles.has(String(item.title || "").trim().toLowerCase());
      const type = normalizeType(item.type);
      const typeMissingOrCustom = type === "CUSTOM" || !existingNonCustomTypes.has(type);
      return titleMissing && typeMissingOrCustom;
    });

    if (!missing.length) {
      setSectionError("Template sections are already initialized.");
      return;
    }

    setSectionLoading(true);
    setSectionError("");
    try {
      for (const item of missing) {
        await createSection(user.id, Number(resumeId), {
          title: item.title,
          type: normalizeType(item.type),
          content: item.content || `Add your ${item.title.toLowerCase()} details here.`,
          visible: true,
          aiGenerated: false,
        });
      }
      await loadSections(Number(resumeId));
    } catch (error) {
      setSectionError(error.message || "Unable to initialize template sections.");
    } finally {
      setSectionLoading(false);
    }
  };

  const onSaveSection = async () => {
    if (!activeSection || !resumeId) return;

    const title = draftTitle.trim() || activeSection.title;
    const type = normalizeType(draftType);
    if (hasDuplicateTitle(title, activeSection.id)) {
      setSectionError("Another section already has this name.");
      return;
    }
    if (hasDuplicateType(type, activeSection.id)) {
      setSectionError("Another section already uses this type. Use CUSTOM for extra custom blocks.");
      return;
    }

    setSaving(true);
    setSectionError("");
    try {
      await updateSection(user.id, Number(resumeId), activeSection.id, {
        title,
        type,
        content: draftContent.trim() || "-",
        visible: activeSection.visible,
        aiGenerated: draftAiGenerated,
      });
      await loadSections(Number(resumeId));
    } catch (error) {
      setSectionError(error.message || "Unable to save this section.");
    } finally {
      setSaving(false);
    }
  };

  const onSaveResumeHeader = async () => {
    if (!selectedResume) return;
    setSavingResume(true);
    setSectionError("");
    try {
      const payload = {
        title: resumeDraft.title.trim() || selectedResume.title || "Untitled Resume",
        targetRole: resumeDraft.targetRole.trim(),
        templateKey: selectedResume.templateKey || "clean-minimal",
        templateId: selectedResume.templateId ?? null,
        summary: resumeDraft.summary.trim(),
        language: selectedResume.language || "en",
      };
      const updated = await updateResume(user.id, selectedResume.id, payload);
      setResumes((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      persistPreviewProfile();
    } catch (error) {
      setSectionError(error.message || "Unable to save resume header.");
    } finally {
      setSavingResume(false);
    }
  };

  const onGenerateSummary = async () => {
    const response = await generateSummary({
      targetRole: selectedResume?.targetRole || "Software Engineer",
      yearsOfExperience: 5,
      skills: ["Java", "Spring Boot", "React", "REST APIs"],
      focusArea: "backend systems",
    });
    setDraftContent(response.summary || "");
    await loadAiHistory();
  };

  const onGenerateSectionSummary = async () => {
    if (!activeSection || !selectedResume) return;
    setAiSectionLoading(true);
    setAiSectionError("");
    try {
      const response = await generateSectionSummary({
        userId: user.id,
        resumeId: selectedResume.id,
        sectionType: draftType || activeSection.type || "CUSTOM",
        sectionTitle: draftTitle || activeSection.title,
        sectionContent: draftContent || activeSection.content || "",
        targetRole: resumeDraft.targetRole || selectedResume.targetRole || "",
      });
      setDraftContent(response.summary || "");
      setDraftAiGenerated(true);
      await loadAiHistory();
    } catch (error) {
      setAiSectionError(error.message || "Unable to generate section summary.");
    } finally {
      setAiSectionLoading(false);
    }
  };

  const onImproveSectionContent = async () => {
    if (!activeSection || !selectedResume) return;
    setAiSectionLoading(true);
    setAiSectionError("");
    try {
      const response = await improveSectionWithAi({
        userId: user.id,
        resumeId: selectedResume.id,
        sectionType: draftType || activeSection.type || "CUSTOM",
        content: draftContent || activeSection.content || "",
        tone: "professional",
      });
      setDraftContent(response.improvedContent || "");
      setDraftAiGenerated(true);
      await loadAiHistory();
    } catch (error) {
      setAiSectionError(error.message || "Unable to improve section content.");
    } finally {
      setAiSectionLoading(false);
    }
  };

  const onRunAts = async () => {
    if (!selectedResume || !atsInput.trim()) return;
    setAtsError("");
    setAtsLoading(true);
    try {
      const response = await runAtsCheck({
        userId: user.id,
        resumeId: selectedResume.id,
        resumeText: `${resumeDraft.title || selectedResume.title || ""} ${resumeDraft.summary || selectedResume.summary || ""} ${sections.map((s) => s.content || "").join(" ")}`,
        jobDescription: atsInput,
      });
      setAtsResult(response);
      await updateResumeAtsScore(user.id, selectedResume.id, response.score);
      setResumes((current) => current.map((item) => (
        item.id === selectedResume.id ? { ...item, atsScore: response.score } : item
      )));
      await loadAiHistory();
    } catch (error) {
      setAtsError(error.message || "ATS check failed.");
    } finally {
      setAtsLoading(false);
    }
  };

  const convertToBullets = () => {
    const next = draftContent
      .split(/\r?\n/)
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return "";
        if (/^(-|\*)\s+/.test(trimmed)) return trimmed;
        return `- ${trimmed}`;
      })
      .join("\n");
    setDraftContent(next);
  };

  const removeBullets = () => {
    const next = draftContent
      .split(/\r?\n/)
      .map((line) => line.replace(/^\s*(-|\*)\s+/, ""))
      .join("\n");
    setDraftContent(next);
  };

  const renderPreviewSection = (section) => {
    const blocks = splitPreviewBlocks(section.content || "");
    const headingStyle = {
      color: previewConfig.accentColor,
      fontSize: previewConfig.layout === "classic" ? 10.5 : 10,
      fontWeight: 700,
      textTransform: previewConfig.headingTransform,
      letterSpacing: previewConfig.layout === "minimal" ? 0.2 : 0.8,
      marginBottom: 4,
      borderLeft: previewConfig.layout === "classic" ? `3px solid ${previewConfig.accentColor}` : "none",
      paddingLeft: previewConfig.layout === "classic" ? 6 : 0,
    };

    const sectionBoxStyle = {
      marginBottom: previewConfig.layout === "creative" ? 12 : 10,
      padding: previewConfig.layout === "creative" ? "8px 10px" : "0",
      borderRadius: previewConfig.layout === "creative" ? 8 : 0,
      background: previewConfig.layout === "creative" ? "#fdf2f8" : "transparent",
    };

    return (
      <div key={`preview-${section.id}`} style={sectionBoxStyle}>
        <div style={headingStyle}>{section.title}</div>
        {!blocks.length && <p>-</p>}
        {blocks.map((block, index) => {
          if (block.kind === "bullets") {
            return (
              <ul key={`${section.id}-bullets-${index}`} style={{ margin: "0 0 6px 16px", padding: 0 }}>
                {block.items.map((item, itemIndex) => (
                  <li key={`${section.id}-li-${index}-${itemIndex}`} style={{ marginBottom: 2 }}>{item}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={`${section.id}-p-${index}`} style={{ marginBottom: 4 }}>{block.text}</p>
          );
        })}
      </div>
    );
  };

  const previewName = profileDraft.name.trim() || user.name || "Your Name";
  const previewEmail = profileDraft.email.trim() || user.email || "email@example.com";

  return (
    <div style={{ display: "flex", height: "calc(100vh - 56px)", overflow: "hidden" }}>
      <div style={{ width: 280, background: COLORS.white, borderRight: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ padding: "16px", borderBottom: `1px solid ${COLORS.border}` }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Select Resume</div>
          <select value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
            {!resumes.length && <option value="">No resumes available</option>}
            {resumes.map((resume) => (
              <option key={resume.id} value={resume.id}>{resume.title}</option>
            ))}
          </select>

          <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={onOpenAddModal} disabled={!selectedResume || sectionLoading}>
              <Icon name="plus" size={12} /> Add Section
            </button>
            <button className="btn btn-secondary btn-sm" onClick={onInitializeTemplateSections} disabled={!selectedResume || sectionLoading}>
              {sectionLoading ? "Working..." : "Initialize"}
            </button>
          </div>
          {!!sectionError && <p style={{ color: "#dc2626", marginTop: 8, fontSize: 12 }}>{sectionError}</p>}
        </div>

        <div style={{ padding: "10px 12px", fontSize: 12, fontWeight: 600, color: COLORS.textMuted }}>Sections</div>
        <div style={{ flex: 1, overflowY: "auto", padding: "0 10px 10px" }}>
          {sections.length ? (
            sections.map((section) => (
              <div
                key={section.id}
                className={`section-item ${!section.visible ? "hidden" : ""}`}
                style={{
                  background: activeSectionId === section.id ? "#f0f1ff" : COLORS.white,
                  borderColor: activeSectionId === section.id ? COLORS.accent : COLORS.border,
                  marginBottom: 8,
                }}
                onClick={() => setActiveSectionId(section.id)}
              >
                <Icon name="drag" size={14} color={COLORS.textMuted} />
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS.accent, flexShrink: 0 }} />
                <span style={{ fontSize: 13, flex: 1 }}>{section.title}</span>
                <div className="section-actions">
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ padding: "2px 5px" }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleVisibility(section.id);
                    }}
                  >
                    <Icon name="eye" size={12} color={section.visible ? COLORS.accent : COLORS.textMuted} />
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ padding: "2px 5px", color: "#dc2626" }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteSection(section.id);
                    }}
                    title="Delete section"
                  >
                    <Icon name="trash" size={12} color="#dc2626" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div style={{ padding: 12, color: COLORS.textMuted, fontSize: 13 }}>
              No sections yet. Click "Initialize" or "Add Section".
            </div>
          )}
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 24 }}>
        <div className="flex items-center gap-3 mb-4">
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{selectedResume?.title || "No resume selected"}</div>
            <div className="text-sm text-muted">{selectedResume?.targetRole || "No target role"} · {selectedResume?.status || "DRAFT"}</div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <span className={`badge ${selectedResume?.status === "COMPLETE" ? "badge-success" : "badge-free"}`}>{selectedResume?.status || "DRAFT"}</span>
          </div>
        </div>

        <div className="tabs">
          {["content", "ai", "ats"].map((item) => (
            <div key={item} className={`tab ${tab === item ? "active" : ""}`} onClick={() => setTab(item)}>
              {item === "content" ? "Content" : item === "ai" ? "AI Tools" : "ATS Check"}
            </div>
          ))}
        </div>

        {tab === "content" && (
          <>
            <div className="card" style={{ marginBottom: 18 }}>
              <div className="card-header">
                <h3>Resume Header & Contact</h3>
                <button className="btn btn-primary btn-sm" onClick={onSaveResumeHeader} disabled={savingResume || !selectedResume}>
                  {savingResume ? "Saving..." : "Save Header"}
                </button>
              </div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Resume Title</label>
                    <input value={resumeDraft.title} onChange={(event) => setResumeDraft((current) => ({ ...current, title: event.target.value }))} placeholder="Resume title" />
                  </div>
                  <div className="form-group">
                    <label>Target Role</label>
                    <input value={resumeDraft.targetRole} onChange={(event) => setResumeDraft((current) => ({ ...current, targetRole: event.target.value }))} placeholder="Target role" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Summary</label>
                  <textarea rows={3} value={resumeDraft.summary} onChange={(event) => setResumeDraft((current) => ({ ...current, summary: event.target.value }))} placeholder="Short summary for this resume" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Preview Name (for this resume)</label>
                    <input value={profileDraft.name} onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))} placeholder="Your full name" />
                  </div>
                  <div className="form-group">
                    <label>Preview Email (for this resume)</label>
                    <input value={profileDraft.email} onChange={(event) => setProfileDraft((current) => ({ ...current, email: event.target.value }))} placeholder="you@email.com" />
                  </div>
                </div>
                <p className="text-sm text-muted">These contact fields are editable from Resume Builder and saved per resume for live preview.</p>
              </div>
            </div>

            {!sections.length && (
              <div className="card" style={{ marginBottom: 18 }}>
                <div className="card-header"><h3>Start with your template</h3></div>
                <div className="card-body">
                  <p>No sections exist yet. Initialize template sections or add a manual section.</p>
                </div>
              </div>
            )}

            <div className="card">
              <div className="card-header">
                <h3>{activeSection?.title || "Section"}</h3>
                <button className="btn btn-primary btn-sm" onClick={onSaveSection} disabled={saving || !activeSection}>
                  {saving ? "Saving..." : "Save Section"}
                </button>
              </div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="builder-section-name">Section Name</label>
                    <input id="builder-section-name" value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} placeholder="Section title" disabled={!activeSection} />
                  </div>
                  <div className="form-group">
                    <label htmlFor="builder-section-type">Section Type</label>
                    <select id="builder-section-type" value={draftType} onChange={(event) => setDraftType(normalizeType(event.target.value))} disabled={!activeSection}>
                      {SECTION_TYPES.map((type) => (
                        <option key={type} value={type}>{humanizeType(type)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <div className="flex items-center justify-between" style={{ marginBottom: 6 }}>
                    <label htmlFor="builder-section-content" style={{ marginBottom: 0 }}>Section Content</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={onGenerateSectionSummary}
                        disabled={!activeSection || aiSectionLoading}
                      >
                        {aiSectionLoading ? "Generating..." : "AI Section Summary"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={onImproveSectionContent}
                        disabled={!activeSection || aiSectionLoading}
                      >
                        {aiSectionLoading ? "Working..." : "AI Improve"}
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={convertToBullets} disabled={!activeSection}>Use Bullets</button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={removeBullets} disabled={!activeSection}>Plain Text</button>
                    </div>
                  </div>
                  <textarea id="builder-section-content" rows={10} value={draftContent} onChange={(event) => setDraftContent(event.target.value)} disabled={!activeSection} placeholder="Write content here. Use '-' at line start for bullet points." />
                  {aiSectionError && <p style={{ color: "#dc2626", marginTop: 8, fontSize: 12 }}>{aiSectionError}</p>}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === "ai" && (
          <div>
            <div className="ai-panel" style={{ marginBottom: 18 }}>
              <div className="flex items-center gap-2" style={{ marginBottom: 12 }}>
                <Icon name="spark" size={18} color={COLORS.gold} />
                <h3 style={{ margin: 0 }}>AI Content Tools</h3>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap" }}>
                <span className="ai-chip" onClick={onGenerateSummary}><Icon name="spark" size={12} /> Generate Summary</span>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><h3>AI Request History</h3></div>
              <table>
                <thead><tr><th>Type</th><th>Model</th><th>Tokens</th><th>Status</th></tr></thead>
                <tbody>
                  {history.map((item, index) => (
                    <tr key={`${item.requestType}-${item.createdAt}-${index}`}>
                      <td><span className="badge badge-info">{item.requestType}</span></td>
                      <td><code style={{ fontSize: 12 }}>{item.model}</code></td>
                      <td>{item.tokensUsed}</td>
                      <td><span className={`badge ${item.status === "COMPLETED" ? "badge-success" : "badge-danger"}`}>{item.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "ats" && (
          <div className="grid-2">
            <div className="card">
              <div className="card-header"><h3>ATS Compatibility</h3></div>
              <div className="card-body">
                <AtsScore
                  score={atsResult?.score || selectedResume?.atsScore || 0}
                  loading={atsLoading && !atsResult}
                  error={atsError}
                />
                {!atsError && <p className="text-sm text-muted mt-3" style={{ textAlign: "center" }}>Run ATS check using current resume content.</p>}
              </div>
            </div>
            <div className="card">
              <div className="card-header"><h3>Keywords</h3></div>
              <div className="card-body">
                <div className="form-group">
                  <label>Target Job Description</label>
                  <textarea placeholder="Paste job description..." rows={6} value={atsInput} onChange={(event) => setAtsInput(event.target.value)} />
                </div>
                <button className="btn btn-primary w-full" onClick={onRunAts} disabled={atsLoading || !selectedResume}>
                  <Icon name="check" size={13} /> {atsLoading ? "Generating ATS Score..." : "Generate ATS Score"}
                </button>
                {atsResult && <p style={{ color: COLORS.success, marginTop: 12, fontSize: 12 }}>ATS score saved to this resume.</p>}
                {!!atsResult?.missingKeywords?.length && (
                  <div style={{ marginTop: 16 }}>
                    <p className="text-sm fw-600" style={{ marginBottom: 8 }}>Suggested keywords to add:</p>
                    {atsResult.missingKeywords.map((keyword) => (
                      <span key={keyword} className="badge badge-info" style={{ marginRight: 6, marginBottom: 6 }}>+ {keyword}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={{ width: 330, borderLeft: `1px solid ${COLORS.border}`, background: COLORS.surface, display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 600 }}>Live Preview</span>
          <span className="text-sm text-muted">{selectedResume?.templateKey || "default"}</span>
        </div>
        <div style={{ flex: 1, padding: 12, overflowY: "auto" }}>
          <div
            style={{
              background: COLORS.white,
              borderRadius: previewConfig.layout === "creative" ? 14 : 8,
              padding: 14,
              fontSize: previewConfig.bodyFontSize,
              lineHeight: 1.7,
              boxShadow: "0 1px 6px rgba(0,0,0,0.06)",
              fontFamily: previewConfig.fontFamily,
              border: previewConfig.layout === "classic" ? `1px solid ${previewConfig.accentColor}33` : "none",
            }}
          >
            <div
              style={{
                textAlign: previewConfig.layout === "minimal" ? "left" : "center",
                borderBottom: `${previewConfig.dividerWeight}px solid ${previewConfig.accentColor}`,
                paddingBottom: 10,
                marginBottom: 12,
              }}
            >
              <div style={{ fontFamily: previewConfig.layout === "classic" ? "'Georgia', serif" : "'DM Serif Display', serif", fontSize: 16, fontWeight: 700 }}>{previewName}</div>
              <div style={{ color: COLORS.textMuted, fontSize: 10 }}>{previewEmail}</div>
              {resumeDraft.targetRole?.trim() && (
                <div style={{ color: COLORS.textMuted, fontSize: 10, marginTop: 2 }}>{resumeDraft.targetRole.trim()}</div>
              )}
            </div>

            {resumeDraft.summary?.trim() && (
              <div style={{ marginBottom: 10 }}>
                <div style={{ color: previewConfig.accentColor, fontSize: 10, fontWeight: 700, textTransform: previewConfig.headingTransform, marginBottom: 4 }}>
                  Summary
                </div>
                <p>{resumeDraft.summary.trim()}</p>
              </div>
            )}

            {sections.filter((section) => section.visible).map((section) => renderPreviewSection(section))}
          </div>
        </div>
      </div>

      {showAddModal && (
        <div className="modal-bg" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Section</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>
                <Icon name="close" size={15} />
              </button>
            </div>
            <div className="modal-body">
              <p className="text-sm text-muted" style={{ marginBottom: 12 }}>
                Create a section with a unique name and type, or use CUSTOM for extra custom blocks.
              </p>

              <div style={{ marginBottom: 14 }}>
                <label style={{ marginBottom: 8 }}>Recommended sections</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {sectionSuggestions.map((item) => (
                    <button key={`${item.type}-${item.title}`} type="button" className="btn btn-secondary btn-sm" onClick={() => prefillFromTemplate(item)}>
                      {item.title}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Section Name</label>
                  <input value={addForm.title} onChange={(event) => setAddForm((current) => ({ ...current, title: event.target.value }))} placeholder="e.g. Achievements" />
                </div>
                <div className="form-group">
                  <label>Section Type</label>
                  <select value={addForm.type} onChange={(event) => setAddForm((current) => ({ ...current, type: normalizeType(event.target.value) }))}>
                    {SECTION_TYPES.map((type) => (
                      <option key={type} value={type}>{humanizeType(type)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Initial Content</label>
                <textarea rows={5} value={addForm.content} onChange={(event) => setAddForm((current) => ({ ...current, content: event.target.value }))} placeholder="Write content. Use '-' in new lines if you want bullet points." />
              </div>
              {!!sectionError && <p style={{ color: "#dc2626", marginTop: 4, fontSize: 12 }}>{sectionError}</p>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={onCreateSection} disabled={sectionLoading || !resumeId}>
                {sectionLoading ? "Adding..." : "Add Section"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Builder;
