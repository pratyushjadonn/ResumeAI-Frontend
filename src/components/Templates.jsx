import { useEffect, useMemo, useState } from "react";
import { getTemplates } from "../api/client";
import Icon from "./Icon";

const SELECTED_TEMPLATE_KEY_STORAGE = "resumeai_selected_template_key";

const defaultTemplates = [
  {
    id: "modern-professional",
    templateKey: "modern-professional",
    name: "Modern Professional",
    category: "Professional",
    description: "A clean modern resume design built for tech and product roles.",
    accentColor: "#4f46e5",
    layoutStyle: "Modern",
    premium: false,
    active: true,
    featured: true,
    tags: ["modern", "clean", "professional"],
  },
  {
    id: "clean-minimal",
    templateKey: "clean-minimal",
    name: "Clean Minimal",
    category: "Minimal",
    description: "A sharp, minimal layout that highlights experience and impact clearly.",
    accentColor: "#0f766e",
    layoutStyle: "Minimal",
    premium: false,
    active: true,
    featured: true,
    tags: ["clean", "minimal", "simple"],
  },
  {
    id: "classic-executive",
    templateKey: "classic-executive",
    name: "Classic Executive",
    category: "Executive",
    description: "A polished executive-style resume format for high-level professionals.",
    accentColor: "#b45309",
    layoutStyle: "Executive",
    premium: true,
    active: true,
    featured: true,
    tags: ["executive", "classic", "leadership"],
  },
  {
    id: "creative-portfolio",
    templateKey: "creative-portfolio",
    name: "Creative Portfolio",
    category: "Creative",
    description: "A vibrant, creative layout designed for designers and product creatives.",
    accentColor: "#be185d",
    layoutStyle: "Creative",
    premium: true,
    active: true,
    featured: true,
    tags: ["creative", "portfolio", "visual"],
  },
];

const Templates = ({ onNavigate }) => {
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("ALL");
  const [templates, setTemplates] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const list = await getTemplates();
        setTemplates(list || []);
      } catch (error) {
        setTemplates([]);
      }
    };
    load();
  }, []);

  const displayTemplates = templates.length ? templates : defaultTemplates;
  const cats = useMemo(() => {
    const categories = Array.from(new Set(displayTemplates.map((t) => t.category)));
    return ["ALL", ...categories];
  }, [displayTemplates]);

  const filtered = filter === "ALL" ? displayTemplates : displayTemplates.filter((t) => t.category === filter);
  const onUseTemplate = (template) => {
    localStorage.setItem(SELECTED_TEMPLATE_KEY_STORAGE, template.templateKey || "");
    if (onNavigate) {
      onNavigate("resumes");
    }
  };

  return (
    <div className="content fade-up">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="serif" style={{ fontSize: 22 }}>Template Gallery</h2>
          <p className="text-sm text-muted mt-1">Choose from {displayTemplates.length} resume templates for your project</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4" style={{ flexWrap: "wrap" }}>
        {cats.map((c) => (
          <button key={c} className={`btn btn-sm ${filter === c ? "btn-primary" : "btn-secondary"}`} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>

      <div className="template-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {filtered.map((t) => (
          <div key={t.id} className={`template-card ${selected === t.id ? "selected" : ""}`} onClick={() => setSelected(t.id)}>
            <div className="template-thumb" style={{ background: t.accentColor || "#eef0f9" }}>
              {t.layoutStyle?.slice(0, 1) || "T"}
            </div>
            <div className="template-info">
              <div className="flex items-center justify-between">
                <h4>{t.name}</h4>
                {t.premium && <span className="badge badge-premium" style={{ fontSize: 10 }}>PRO</span>}
              </div>
              <p>{t.category}</p>
              {selected === t.id && (
                <div style={{ marginTop: 8 }}>
                  <button className="btn btn-primary btn-sm w-full" onClick={() => onUseTemplate(t)}>
                    <Icon name="check" size={12} /> Use Template
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Templates;
