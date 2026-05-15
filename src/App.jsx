import { useCallback, useEffect, useState } from 'react';
import { COLORS, globalStyles } from './constants';
import {
  forgotPassword,
  getGoogleLoginUrl,
  getStoredUser,
  getUnreadCount,
  handleOAuthCallbackFragment,
  hasActiveSession,
  login,
  logout,
  me,
  register,
  resendOtp,
  resetPassword,
  verifyOtp,
} from './api/client';

import Icon from './components/Icon';
import Landing from './components/Landing';
import Dashboard from './components/Dashboard';
import ResumeList from './components/ResumeList';
import ResumeBuilder from './components/ResumeBuilder';
import TemplateSelector from './components/TemplateSelector';
import AITools from './components/AITools';
import JobMatching from './components/JobMatching';
import ExportCenter from './components/ExportCenter';
import NotificationPanel from './components/NotificationPanel';
import AdminDashboard from './components/AdminDashboard';
import Profile from './components/Profile';

export default function App() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [bootstrapping, setBootstrapping] = useState(true);
  const [builderResumeId, setBuilderResumeId] = useState(null);
  const [verificationContext, setVerificationContext] = useState(null);

  const goToPage = (pageId, options = {}) => {
    if (pageId === "builder" && options?.resumeId) {
      setBuilderResumeId(String(options.resumeId));
    }
    setPage(pageId);
  };

  useEffect(() => {
    const bootstrap = async () => {
      const isOAuthRedirect = window.location.pathname === "/oauth2/redirect";
      if (isOAuthRedirect) {
        const callbackSuccess = handleOAuthCallbackFragment(window.location.hash || window.location.search);
        if (!callbackSuccess) {
          const errorMessage = new URLSearchParams(window.location.search).get("error");
          setAuthError(errorMessage || "Google login failed. Please try again.");
          setPage("landing");
          window.history.replaceState({}, document.title, "/");
          setBootstrapping(false);
          return;
        }
        window.history.replaceState({}, document.title, "/");
      }

      const stored = getStoredUser();
      if (!stored && !hasActiveSession()) {
        setBootstrapping(false);
        return;
      }
      try {
        const current = await me();
        setUser(current);
        setPage("dashboard");
      } catch (_error) {
        setUser(null);
        setPage("landing");
      } finally {
        setBootstrapping(false);
      }
    };
    bootstrap();
  }, []);

  const handleGoogleLogin = () => {
    window.location.href = getGoogleLoginUrl();
  };

  const refreshUnreadCount = useCallback(async () => {
    if (!user?.id) return;
    try {
      const count = await getUnreadCount(user.id);
      setUnreadCount(count);
    } catch (error) {
      setUnreadCount(0);
    }
  }, [user?.id]);

  useEffect(() => {
    if (page !== "landing" && user?.id) {
      refreshUnreadCount();
    }
  }, [page, refreshUnreadCount, user?.id]);

  const handleLogin = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const nextUser = await login(payload);
      setUser(nextUser);
      setPage("dashboard");
    } catch (error) {
      setAuthError(error.message || "Login failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const response = await register(payload);
      if (response?.type === "VERIFY_EMAIL") {
        setVerificationContext({
          email: response.email,
          type: response.type,
          purpose: "SIGNUP",
        });
        setAuthMessage(response.message || "OTP sent to your email. Please verify to continue.");
      } else {
        setVerificationContext(null);
        setAuthMessage(response?.message || "Account created successfully. Please login.");
      }
      return true;
    } catch (error) {
      setAuthError(error.message || "Registration failed");
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const response = await verifyOtp(payload);
      if (payload.type === "VERIFY_EMAIL") {
        setVerificationContext(null);
        setAuthMessage("Email verified successfully. Please login to continue.");
        return { nextStep: "LOGIN" };
      }

      setVerificationContext((prev) => ({
        ...(prev || {}),
        email: payload.email,
        type: payload.type,
        otp: payload.otp,
        purpose: "RESET_PASSWORD",
      }));
      setAuthMessage(response.message || "OTP verified. You can now reset your password.");
      return { nextStep: "RESET_PASSWORD" };
    } catch (error) {
      setAuthError(error.message || "OTP verification failed");
      return { nextStep: null };
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendOtp = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const response = await resendOtp(payload);
      setAuthMessage(response.message || "OTP resent successfully.");
    } catch (error) {
      setAuthError(error.message || "Unable to resend OTP");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const response = await forgotPassword(payload);
      setVerificationContext({
        email: response.email,
        type: response.type,
        purpose: "FORGOT_PASSWORD",
      });
      setAuthMessage(response.message || "Password reset OTP sent successfully.");
      return true;
    } catch (error) {
      setAuthError(error.message || "Unable to process forgot password request");
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (payload) => {
    setAuthLoading(true);
    setAuthError("");
    setAuthMessage("");
    try {
      await resetPassword(payload);
      setVerificationContext(null);
      setAuthMessage("Password reset successful. Please login with your new password.");
      return true;
    } catch (error) {
      setAuthError(error.message || "Unable to reset password");
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setUnreadCount(0);
    setPage("landing");
  };

  const isAdmin = user?.role === "ADMIN";
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "dashboard", section: "main" },
    { id: "resumes", label: "My Resumes", icon: "resume", section: "main" },
    { id: "builder", label: "Resume Builder", icon: "edit", section: "main" },
    { id: "templates", label: "Templates", icon: "template", section: "main" },
    { id: "ai", label: "AI Tools", icon: "ai", section: "main" },
    { id: "jobs", label: "Job Matching", icon: "job", section: "main" },
    { id: "export", label: "Export Center", icon: "export", section: "tools" },
    { id: "notifications", label: "Notifications", icon: "notif", section: "tools", badge: unreadCount },
    { id: "admin", label: "Admin Panel", icon: "admin", section: "admin", adminOnly: true },
    { id: "profile", label: "My Profile", icon: "user", section: "account" },
  ];

  if (bootstrapping) {
    return (
      <>
        <style>{globalStyles}</style>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>Loading...</div>
      </>
    );
  }

  if (!user || page === "landing") {
    return (
      <>
        <style>{globalStyles}</style>
        <Landing
          onLogin={handleLogin}
          onRegister={handleRegister}
          onVerifyOtp={handleVerifyOtp}
          onResendOtp={handleResendOtp}
          onForgotPassword={handleForgotPassword}
          onResetPassword={handleResetPassword}
          verificationContext={verificationContext}
          onGoogleLogin={handleGoogleLogin}
          authLoading={authLoading}
          authError={authError}
          authMessage={authMessage}
        />
      </>
    );
  }

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <Dashboard onNavigate={goToPage} user={user}/>;
      case "resumes": return <ResumeList onNavigate={goToPage} user={user}/>;
      case "builder": return <ResumeBuilder user={user} initialResumeId={builderResumeId}/>;
      case "templates": return <TemplateSelector onNavigate={goToPage}/>;
      case "ai": return <AITools user={user}/>;
      case "jobs": return <JobMatching user={user}/>;
      case "export": return <ExportCenter user={user}/>;
      case "notifications": return <NotificationPanel user={user} onUpdated={refreshUnreadCount}/>;
      case "admin": return isAdmin ? <AdminDashboard user={user}/> : <Dashboard onNavigate={goToPage} user={user}/>;
      case "profile": return <Profile user={user} setUser={setUser} onLogout={handleLogout}/>;
      default: return <Dashboard onNavigate={goToPage} user={user}/>;
    }
  };

  const sections = [
    { label: "Main", ids: ["dashboard", "resumes", "builder", "templates", "ai", "jobs"] },
    { label: "Tools", ids: ["export", "notifications"] },
    { label: "Admin", ids: ["admin"] },
    { label: "Account", ids: ["profile"] },
  ];

  const pageTitle = navItems.find(n => n.id === page)?.label || "ResumeAI";
  const displayName = user?.name?.trim() || "User";
  const firstName = displayName.split(/\s+/)[0] || "User";
  const avatarInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

  return (
    <>
      <style>{globalStyles}</style>
      <div style={{ display: "flex" }}>
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-logo">
            <h1>Resume<span>AI</span></h1>
            <p>Build · Apply · Land</p>
          </div>
          <div className="sidebar-nav">
            {sections.map(sec => {
              const items = navItems.filter(n => sec.ids.includes(n.id) && (!n.adminOnly || isAdmin));
              if (!items.length) return null;
              return (
                <div key={sec.label}>
                  <div className="nav-section">{sec.label}</div>
                  {items.map(item => (
                    <div key={item.id} className={`nav-item ${page === item.id ? "active" : ""}`} onClick={() => goToPage(item.id)}>
                      <span className="icon"><Icon name={item.icon} size={15} color="currentColor"/></span>
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {item.premium && !user.premium && <span style={{ fontSize: 10, color: COLORS.gold }}>PRO</span>}
                      {item.badge > 0 && <span style={{ background: COLORS.accent, color: "#fff", borderRadius: 10, fontSize: 10, padding: "1px 6px", fontWeight: 700 }}>{item.badge}</span>}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="sidebar-footer">
            <div className="user-pill" onClick={() => setPage("profile")}>
              <div className={`avatar ${user.premium ? "gold" : ""}`}>{avatarInitials[0]}</div>
              <div className="user-info">
                <p>{firstName}</p>
                <span>{user.premium ? "Premium" : "Free Tier"}</span>
              </div>
              <Icon name="chevron" size={14} color="rgba(255,255,255,0.3)"/>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="main">
          <div className="topbar">
            <h2>{pageTitle}</h2>
            {!user.premium && (
              <button className="btn btn-gold btn-sm" onClick={() => setPage("profile")}>
                ✨ Upgrade to Premium
              </button>
            )}
            <button className="btn btn-ghost btn-sm" style={{ position: "relative" }} onClick={() => setPage("notifications")}>
              <Icon name="notif" size={16}/>
              {unreadCount > 0 && <span style={{ position: "absolute", top: 2, right: 2, width: 8, height: 8, borderRadius: "50%", background: COLORS.accent }}/>}
            </button>
            <div className="avatar" style={{ width: 32, height: 32, fontSize: 12, cursor: "pointer" }} onClick={() => setPage("profile")}>{avatarInitials}</div>
          </div>

          {renderPage()}
        </div>
      </div>
    </>
  );
}
