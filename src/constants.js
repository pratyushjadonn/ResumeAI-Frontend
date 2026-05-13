export const COLORS = {
  navy: "#1a1f4b",
  navyDark: "#0f1230",
  accent: "#5b5fcf",
  accentLight: "#7b7fe8",
  gold: "#f0b429",
  surface: "#f7f8fc",
  surfaceAlt: "#eef0f9",
  border: "#dde0f0",
  text: "#1a1f4b",
  textMuted: "#6b7280",
  white: "#ffffff",
  success: "#16a34a",
  danger: "#dc2626",
  info: "#2563eb",
};

export const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    font-family: 'DM Sans', sans-serif;
    background: ${COLORS.surface};
    color: ${COLORS.text};
    min-height: 100vh;
  }

  .serif { font-family: 'DM Serif Display', serif; }

  .sidebar {
    position: fixed; left: 0; top: 0; bottom: 0;
    width: 240px; background: ${COLORS.navyDark};
    display: flex; flex-direction: column;
    z-index: 100; overflow: hidden;
  }
  .sidebar-logo {
    padding: 24px 20px 16px;
    border-bottom: 1px solid rgba(255,255,255,0.07);
  }
  .sidebar-logo h1 {
    font-family: 'DM Serif Display', serif;
    font-size: 22px; color: #fff; letter-spacing: -0.5px;
  }
  .sidebar-logo span { color: ${COLORS.gold}; }
  .sidebar-logo p { font-size: 10px; color: rgba(255,255,255,0.4); margin-top: 2px; letter-spacing: 1px; text-transform: uppercase; }

  .sidebar-nav { flex: 1; padding: 12px 10px; overflow-y: auto; }
  .nav-section { font-size: 10px; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; text-transform: uppercase; padding: 12px 10px 6px; }

  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 9px 12px; border-radius: 8px; cursor: pointer;
    color: rgba(255,255,255,0.6); font-size: 13.5px;
    transition: all 0.15s; margin-bottom: 1px;
  }
  .nav-item:hover { background: rgba(255,255,255,0.06); color: #fff; }
  .nav-item.active { background: ${COLORS.accent}; color: #fff; }
  .nav-item .icon { width: 16px; flex-shrink: 0; opacity: 0.8; }

  .sidebar-footer {
    padding: 14px; border-top: 1px solid rgba(255,255,255,0.07);
  }
  .user-pill {
    display: flex; align-items: center; gap: 10px;
    padding: 8px 10px; border-radius: 8px; cursor: pointer;
    transition: background 0.15s;
  }
  .user-pill:hover { background: rgba(255,255,255,0.06); }
  .avatar {
    width: 32px; height: 32px; border-radius: 50%;
    background: ${COLORS.accent}; display: flex; align-items: center;
    justify-content: center; font-size: 13px; font-weight: 600; color: #fff;
    flex-shrink: 0;
  }
  .avatar.gold { background: ${COLORS.gold}; color: ${COLORS.navyDark}; }
  .user-info p { font-size: 13px; color: #fff; font-weight: 500; }
  .user-info span { font-size: 11px; color: rgba(255,255,255,0.4); }

  .main {
    margin-left: 240px;
    width: calc(100vw - 240px);
    max-width: calc(100vw - 240px);
    min-width: 0;
    min-height: 100vh;
    display: flex; flex-direction: column;
    flex: 1;
  }

  .topbar {
    width: 100%;
    height: 56px; background: ${COLORS.white};
    border-bottom: 1px solid ${COLORS.border};
    display: flex; align-items: center;
    padding: 0 28px; gap: 16px;
    position: sticky; top: 0; z-index: 50;
  }
  .topbar h2 { font-size: 17px; font-weight: 600; flex: 1; }
  .badge {
    display: inline-flex; align-items: center;
    padding: 3px 10px; border-radius: 20px;
    font-size: 11px; font-weight: 600; letter-spacing: 0.3px;
  }
  .badge-free { background: ${COLORS.surfaceAlt}; color: ${COLORS.textMuted}; }
  .badge-premium { background: #fef3c7; color: #92400e; }
  .badge-success { background: #dcfce7; color: #166534; }
  .badge-danger { background: #fee2e2; color: #991b1b; }
  .badge-info { background: #dbeafe; color: #1e40af; }

  .btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 16px; border-radius: 8px; font-size: 13.5px;
    font-weight: 500; cursor: pointer; border: none;
    transition: all 0.15s; font-family: inherit;
  }
  .btn-primary { background: ${COLORS.accent}; color: #fff; }
  .btn-primary:hover { background: ${COLORS.accentLight}; }
  .btn-secondary {
    background: ${COLORS.surfaceAlt}; color: ${COLORS.text};
    border: 1px solid ${COLORS.border};
  }
  .btn-secondary:hover { background: ${COLORS.border}; }
  .btn-ghost { background: transparent; color: ${COLORS.textMuted}; }
  .btn-ghost:hover { background: ${COLORS.surfaceAlt}; color: ${COLORS.text}; }
  .btn-danger-outline {
    background: transparent; color: ${COLORS.danger};
    border: 1px solid #fca5a5;
  }
  .btn-danger-outline:hover { background: #fee2e2; }
  .btn-sm { padding: 5px 12px; font-size: 12.5px; border-radius: 6px; }
  .btn-gold { background: ${COLORS.gold}; color: ${COLORS.navyDark}; }
  .btn-gold:hover { background: #e0a820; }

  .content { padding: 28px; flex: 1; width: 100%; }

  .card {
    background: ${COLORS.white}; border-radius: 12px;
    border: 1px solid ${COLORS.border}; overflow: hidden;
  }
  .card-header {
    padding: 18px 22px; border-bottom: 1px solid ${COLORS.border};
    display: flex; align-items: center; justify-content: space-between;
  }
  .card-header h3 { font-size: 15px; font-weight: 600; }
  .card-body { padding: 22px; }

  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
  .stat-card {
    background: ${COLORS.white}; border-radius: 12px;
    border: 1px solid ${COLORS.border}; padding: 18px 20px;
  }
  .stat-label { font-size: 12px; color: ${COLORS.textMuted}; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-value { font-size: 28px; font-weight: 600; font-family: 'DM Serif Display', serif; }
  .stat-sub { font-size: 12px; color: ${COLORS.textMuted}; margin-top: 4px; }
  .stat-accent { color: ${COLORS.accent}; }
  .stat-gold { color: #d97706; }
  .stat-success { color: ${COLORS.success}; }
  .stat-danger { color: ${COLORS.danger}; }

  .resume-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .resume-card {
    background: ${COLORS.white}; border-radius: 12px;
    border: 1px solid ${COLORS.border}; overflow: hidden;
    transition: all 0.2s; cursor: pointer;
  }
  .resume-card:hover { box-shadow: 0 4px 20px rgba(91,95,207,0.1); border-color: ${COLORS.accent}; transform: translateY(-1px); }
  .resume-card-thumb {
    height: 140px; display: flex; align-items: center; justify-content: center;
    font-size: 40px; position: relative; overflow: hidden;
  }
  .resume-card-body { padding: 14px 16px; }
  .resume-card-body h4 { font-size: 14px; font-weight: 600; margin-bottom: 4px; }
  .resume-card-body p { font-size: 12px; color: ${COLORS.textMuted}; }
  .resume-card-footer {
    padding: 10px 16px; border-top: 1px solid ${COLORS.border};
    display: flex; align-items: center; justify-content: space-between;
  }
  .ats-bar { height: 4px; border-radius: 2px; background: ${COLORS.surfaceAlt}; flex: 1; margin: 0 8px; }
  .ats-fill { height: 100%; border-radius: 2px; transition: width 0.5s; }

  .score-ring { position: relative; display: inline-flex; align-items: center; justify-content: center; }
  .score-ring svg { transform: rotate(-90deg); }
  .score-text { position: absolute; text-align: center; }
  .score-text .num { font-size: 22px; font-weight: 700; font-family: 'DM Serif Display', serif; }
  .score-text .label { font-size: 10px; color: ${COLORS.textMuted}; }

  .section-list { display: flex; flex-direction: column; gap: 10px; }
  .section-item {
    background: ${COLORS.white}; border: 1px solid ${COLORS.border};
    border-radius: 10px; padding: 14px 16px;
    display: flex; align-items: center; gap: 12px;
    cursor: grab; transition: all 0.15s;
  }
  .section-item:hover { border-color: ${COLORS.accent}; }
  .section-item.hidden { opacity: 0.45; }
  .section-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
  .section-actions { margin-left: auto; display: flex; gap: 4px; }

  .template-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
  .template-card {
    border-radius: 10px; border: 2px solid ${COLORS.border};
    overflow: hidden; cursor: pointer; transition: all 0.2s;
    background: ${COLORS.white};
  }
  .template-card:hover { border-color: ${COLORS.accent}; box-shadow: 0 4px 16px rgba(91,95,207,0.15); }
  .template-card.selected { border-color: ${COLORS.accent}; box-shadow: 0 0 0 4px rgba(91,95,207,0.15); }
  .template-thumb {
    height: 100px; display: flex; align-items: center;
    justify-content: center; font-size: 28px;
  }
  .template-info { padding: 10px 12px; }
  .template-info h4 { font-size: 12.5px; font-weight: 600; }
  .template-info p { font-size: 11px; color: ${COLORS.textMuted}; }

  input, textarea, select {
    width: 100%; padding: 9px 12px;
    border: 1px solid ${COLORS.border}; border-radius: 8px;
    font-size: 13.5px; font-family: inherit; color: ${COLORS.text};
    background: ${COLORS.white}; outline: none;
    transition: border-color 0.15s;
  }
  input:focus, textarea:focus, select:focus { border-color: ${COLORS.accent}; }
  textarea { resize: vertical; min-height: 80px; }
  label { font-size: 12.5px; font-weight: 500; color: ${COLORS.textMuted}; display: block; margin-bottom: 5px; }
  .form-group { margin-bottom: 16px; }
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

  table { width: 100%; border-collapse: collapse; }
  th { font-size: 11.5px; font-weight: 600; color: ${COLORS.textMuted}; text-transform: uppercase; letter-spacing: 0.5px; text-align: left; padding: 10px 16px; background: ${COLORS.surface}; border-bottom: 1px solid ${COLORS.border}; }
  td { padding: 12px 16px; font-size: 13.5px; border-bottom: 1px solid ${COLORS.border}; }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: ${COLORS.surface}; }

  .notif {
    display: flex; gap: 12px; padding: 14px 18px;
    border-bottom: 1px solid ${COLORS.border}; cursor: pointer;
    transition: background 0.15s;
  }
  .notif:hover { background: ${COLORS.surface}; }
  .notif.unread { background: #f0f1ff; }
  .notif-dot { width: 8px; height: 8px; border-radius: 50%; background: ${COLORS.accent}; flex-shrink: 0; margin-top: 5px; }
  .notif-dot.read { background: transparent; border: 1px solid ${COLORS.border}; }

  .ai-panel {
    background: linear-gradient(135deg, ${COLORS.navyDark} 0%, #1e235a 100%);
    border-radius: 12px; padding: 22px; color: #fff;
  }
  .ai-panel h3 { font-family: 'DM Serif Display', serif; font-size: 18px; margin-bottom: 6px; }
  .ai-panel p { font-size: 13px; color: rgba(255,255,255,0.6); margin-bottom: 16px; }
  .ai-chip {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 6px 14px; border-radius: 20px; font-size: 12.5px;
    background: rgba(255,255,255,0.1); color: rgba(255,255,255,0.85);
    cursor: pointer; border: 1px solid rgba(255,255,255,0.15);
    transition: all 0.15s; margin: 4px;
  }
  .ai-chip:hover { background: rgba(255,255,255,0.18); }
  .quota-bar { height: 6px; background: rgba(255,255,255,0.15); border-radius: 3px; margin-top: 12px; }
  .quota-fill { height: 100%; border-radius: 3px; background: ${COLORS.gold}; transition: width 0.5s; }

  .progress { height: 8px; background: ${COLORS.surfaceAlt}; border-radius: 4px; overflow: hidden; }
  .progress-fill { height: 100%; border-radius: 4px; transition: width 0.5s; }

  .job-card {
    background: ${COLORS.white}; border: 1px solid ${COLORS.border};
    border-radius: 10px; padding: 16px 18px; transition: all 0.15s;
    display: flex; gap: 14px; align-items: flex-start;
    cursor: pointer;
  }
  .job-card:hover { border-color: ${COLORS.accent}; box-shadow: 0 2px 12px rgba(91,95,207,0.08); }
  .company-logo {
    width: 40px; height: 40px; border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 18px; flex-shrink: 0;
    border: 1px solid ${COLORS.border};
  }

  .tabs { display: flex; border-bottom: 2px solid ${COLORS.border}; margin-bottom: 22px; }
  .tab {
    padding: 10px 20px; font-size: 13.5px; font-weight: 500;
    cursor: pointer; color: ${COLORS.textMuted}; border-bottom: 2px solid transparent;
    margin-bottom: -2px; transition: all 0.15s;
  }
  .tab:hover { color: ${COLORS.text}; }
  .tab.active { color: ${COLORS.accent}; border-bottom-color: ${COLORS.accent}; }

  .modal-bg {
    position: fixed; inset: 0; background: rgba(10,14,40,0.55);
    display: flex; align-items: center; justify-content: center;
    z-index: 999; padding: 20px;
  }
  .modal {
    background: ${COLORS.white}; border-radius: 16px;
    width: 100%; max-width: 560px; box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    overflow: hidden;
  }
  .modal-header {
    padding: 20px 24px; border-bottom: 1px solid ${COLORS.border};
    display: flex; align-items: center; justify-content: space-between;
  }
  .modal-header h3 { font-size: 16px; font-weight: 600; }
  .modal-body { padding: 24px; }
  .modal-footer { padding: 16px 24px; border-top: 1px solid ${COLORS.border}; display: flex; justify-content: flex-end; gap: 10px; }

  .landing { background: ${COLORS.navyDark}; min-height: 100vh; color: #fff; display: flex; flex-direction: column; }
  .landing-header { display: flex; justify-content: space-between; align-items: center; padding: 28px 40px 0; max-width: 1180px; width: 100%; margin: 0 auto; }
  .landing-brand { font-family: 'DM Serif Display', serif; font-size: 28px; letter-spacing: -0.5px; }
  .landing-brand span { display: inline-block; }
  .brand-highlight { color: ${COLORS.gold}; margin-left: 4px; }
  .landing-actions { display: flex; gap: 12px; }
  .landing-actions .btn { min-width: 120px; }
  .landing-actions .btn.active { opacity: 0.95; }

  .landing-body { display: grid; grid-template-columns: 1.5fr 1fr; gap: 48px; align-items: center; max-width: 1180px; width: 100%; margin: 0 auto; padding: 40px 40px 80px; }
  .landing-copy { max-width: 620px; }
  .landing-copy h1 { font-family: 'DM Serif Display', serif; font-size: clamp(42px, 5vw, 58px); line-height: 1.05; margin: 24px 0 18px; }
  .landing-copy p { font-size: 18px; color: rgba(255,255,255,0.75); line-height: 1.7; max-width: 540px; }
  .landing-features { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
  .feature-pill { padding: 10px 16px; background: rgba(255,255,255,0.08); border-radius: 999px; font-size: 13px; color: rgba(255,255,255,0.82); }

  .landing-panel { display: flex; justify-content: center; }
  .auth-card { width: 100%; max-width: 420px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14); border-radius: 24px; backdrop-filter: blur(14px); overflow: hidden; }
  .auth-card-header { padding: 26px 26px 20px; display: flex; justify-content: space-between; align-items: flex-start; gap: 18px; }
  .auth-card-header h2 { font-size: 24px; margin: 0; line-height: 1.1; }
  .auth-card-header .text-muted { color: rgba(255,255,255,0.72); margin-bottom: 6px; font-size: 13px; }
  .auth-tab-group { display: flex; gap: 10px; }
  .tab { padding: 10px 14px; border-radius: 10px; background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.75); border: 1px solid transparent; cursor: pointer; transition: all 0.15s; }
  .tab:hover { background: rgba(255,255,255,0.12); }
  .tab.active { background: ${COLORS.white}; color: ${COLORS.navyDark}; border-color: rgba(255,255,255,0.22); }

  .auth-card-body { padding: 0 26px 28px; }
  .auth-card-body .form-group { margin-bottom: 18px; }
  .auth-card-body label { color: rgba(255,255,255,0.82); margin-bottom: 8px; display: block; }
  .auth-card-body input { background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.12); color: #fff; }
  .auth-card-body input::placeholder { color: rgba(255,255,255,0.58); }
  .auth-card-body .divider { display: flex; align-items: center; gap: 14px; margin: 20px 0; color: rgba(255,255,255,0.65); font-size: 13px; }
  .auth-card-body .divider::before,
  .auth-card-body .divider::after { content: ""; flex: 1; height: 1px; background: rgba(255,255,255,0.12); }
  .oauth-btn { justify-content: center; }
  .auth-error { color: ${COLORS.danger}; margin-top: 16px; font-size: 13px; }

  .landing .btn-gold { color: ${COLORS.navyDark}; }
  .landing .btn-primary { width: 100%; }
  .landing .btn-secondary { background: rgba(255,255,255,0.12); color: #fff; border-color: rgba(255,255,255,0.16); }
  .landing .btn-secondary:hover { background: rgba(255,255,255,0.18); }

  @media (max-width: 960px) {
    .landing-body { grid-template-columns: 1fr; padding: 30px 24px 60px; }
    .landing-header { padding-top: 18px; }
    .landing-copy { text-align: center; }
  }

  @media (max-width: 620px) {
    .landing-header, .landing-body { padding-left: 18px; padding-right: 18px; }
    .landing-actions { flex-direction: column; align-items: stretch; }
    .auth-card { border-radius: 20px; }
  }
  .plan-card.featured { background: rgba(91,95,207,0.2); border-color: ${COLORS.accent}; }
  .plan-name { font-family: 'DM Serif Display', serif; font-size: 22px; margin-bottom: 6px; }
  .plan-price { font-size: 36px; font-weight: 700; margin: 12px 0; }
  .plan-price sup { font-size: 18px; vertical-align: super; }
  .plan-price sub { font-size: 14px; font-weight: 400; color: rgba(255,255,255,0.5); }
  .plan-features { list-style: none; }
  .plan-features li { padding: 7px 0; font-size: 13.5px; color: rgba(255,255,255,0.75); border-bottom: 1px solid rgba(255,255,255,0.06); display: flex; gap: 8px; align-items: center; }
  .plan-features li:last-child { border-bottom: none; }

  .tooltip { position: relative; display: inline-block; }
  .tooltip-text {
    position: absolute; bottom: calc(100% + 6px); left: 50%;
    transform: translateX(-50%); background: ${COLORS.navyDark};
    color: #fff; font-size: 12px; padding: 5px 10px;
    border-radius: 6px; white-space: nowrap; pointer-events: none;
    opacity: 0; transition: opacity 0.15s; z-index: 99;
  }
  .tooltip:hover .tooltip-text { opacity: 1; }

  @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
  .fade-up { animation: fadeUp 0.3s ease forwards; }
  .pulse { animation: pulse 2s infinite; }

  ::-webkit-scrollbar { width: 5px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }

  .flex { display: flex; }
  .flex-col { flex-direction: column; }
  .items-center { align-items: center; }
  .justify-between { justify-content: space-between; }
  .gap-2 { gap: 8px; }
  .gap-3 { gap: 12px; }
  .gap-4 { gap: 16px; }
  .mt-1 { margin-top: 6px; }
  .mt-2 { margin-top: 12px; }
  .mt-3 { margin-top: 18px; }
  .mt-4 { margin-top: 24px; }
  .mb-3 { margin-bottom: 18px; }
  .mb-4 { margin-bottom: 24px; }
  .text-sm { font-size: 12.5px; }
  .text-muted { color: ${COLORS.textMuted}; }
  .fw-600 { font-weight: 600; }
  .w-full { width: 100%; }
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 18px; }
`;
