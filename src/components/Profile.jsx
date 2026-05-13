import { useEffect, useMemo, useState } from "react";
import { COLORS } from "../constants";
import { getAiQuota } from "../api/client";

const Profile = ({ user, setUser, onLogout }) => {
  const [quota, setQuota] = useState(null);
  const [fullName, setFullName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAiQuota(user.id, user.premium);
        setQuota(data);
      } catch (error) {
        setQuota(null);
      }
    };
    load();
  }, [user.id, user.premium]);

  const quotaItems = useMemo(() => ([
    ["Content Generation", user.premium ? 0 : 5 - (quota?.remainingGenerationCalls ?? 0), user.premium ? 1 : 5],
    ["ATS Checks", user.premium ? 0 : 3 - (quota?.remainingAtsChecks ?? 0), user.premium ? 1 : 3],
  ]), [quota, user.premium]);

  return (
    <div className="content fade-up">
      <h2 className="serif" style={{ fontSize: 22, marginBottom: 22 }}>Profile & Settings</h2>
      <div className="grid-2">
        <div>
          <div className="card mb-4">
            <div className="card-header"><h3>Personal Info</h3></div>
            <div className="card-body">
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div className="avatar gold" style={{ width: 56, height: 56, fontSize: 20 }}>{(fullName || "U")[0]}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{fullName}</div>
                  <div className="text-sm text-muted">{email}</div>
                  <span className={`badge ${user.premium ? "badge-premium" : "badge-free"} mt-1`} style={{ marginTop: 5 }}>{user.premium ? "PREMIUM" : "FREE TIER"}</span>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Full Name</label><input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
                <div className="form-group"><label>Phone</label><input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              </div>
              <div className="form-group"><label>Email</label><input value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              <button className="btn btn-primary btn-sm" onClick={() => setUser((u) => ({ ...u, name: fullName, email }))}>Save Changes</button>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>Change Password</h3></div>
            <div className="card-body">
              <div className="form-group"><label>Current Password</label><input type="password" placeholder="********" /></div>
              <div className="form-group"><label>New Password</label><input type="password" placeholder="********" /></div>
              <div className="form-group"><label>Confirm New Password</label><input type="password" placeholder="********" /></div>
              <button className="btn btn-secondary btn-sm">Update Password</button>
            </div>
          </div>
        </div>

        <div>
          <div className="card mb-4">
            <div className="card-header"><h3>Subscription Plan</h3></div>
            <div className="card-body">
              <div style={{ padding: "18px", background: user.premium ? "#fef3c7" : COLORS.surfaceAlt, borderRadius: 10, marginBottom: 16 }}>
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontWeight: 700, fontSize: 16 }}>{user.premium ? "Premium" : "Free Tier"}</span>
                  {user.premium && <span className="badge badge-premium">ACTIVE</span>}
                </div>
                <p className="text-sm text-muted">{user.premium ? "Unlimited AI calls and full features" : "Limited AI calls and free templates"}</p>
              </div>
              {!user.premium ? (
                <button className="btn btn-gold w-full" onClick={() => setUser((u) => ({ ...u, premium: true }))}>
                  Upgrade to Premium
                </button>
              ) : (
                <button className="btn btn-danger-outline btn-sm" onClick={() => setUser((u) => ({ ...u, premium: false }))}>Downgrade to Free</button>
              )}
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-header"><h3>AI Usage This Month</h3></div>
            <div className="card-body">
              {quotaItems.map(([label, used, max]) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm">{label}</span>
                    <span className="text-sm fw-600">{user.premium ? "Unlimited" : `${used} / ${max}`}</span>
                  </div>
                  <div className="progress"><div className="progress-fill" style={{ width: `${user.premium ? 0 : (used / max) * 100}%`, background: COLORS.accent }} /></div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="card-header"><h3>Connected Accounts</h3></div>
            <div className="card-body">
              {[["Google OAuth", true], ["LinkedIn OAuth", false]].map(([name, conn]) => (
                <div key={name} className="flex items-center justify-between" style={{ marginBottom: 12 }}>
                  <span style={{ fontSize: 13.5 }}>{name}</span>
                  <span className={`badge ${conn ? "badge-success" : "badge-free"}`}>{conn ? "Connected" : "Not connected"}</span>
                </div>
              ))}
              <button className="btn btn-danger-outline btn-sm" onClick={onLogout}>Logout</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
