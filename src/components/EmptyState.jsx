import Icon from "./Icon";

const EmptyState = ({ title, description, actionText, onAction }) => {
  return (
    <div style={{ padding: 24, textAlign: "center", borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "1px dashed rgba(148,163,184,0.5)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 54, height: 54, margin: "0 auto 16px", borderRadius: 18, background: "rgba(148,163,184,0.12)" }}>
        <Icon name="spark" size={24} color="#64748b" />
      </div>
      <h3 style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700 }}>{title}</h3>
      <p style={{ margin: 0, color: "#94a3b8", lineHeight: 1.6 }}>{description}</p>
      {onAction && actionText && (
        <button className="btn btn-primary btn-sm" style={{ marginTop: 18 }} onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
