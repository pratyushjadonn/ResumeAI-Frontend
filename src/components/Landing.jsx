import { useEffect, useState } from "react";
import Icon from "./Icon";

const initialLogin = { email: "", password: "" };
const initialSignup = { fullName: "", email: "", password: "" };

const Landing = ({
  onLogin,
  onRegister,
  onVerifyOtp,
  onResendOtp,
  onForgotPassword,
  onResetPassword,
  verificationContext,
  onGoogleLogin,
  authError,
  authMessage,
  authLoading,
}) => {
  const [mode, setMode] = useState("login");
  const [view, setView] = useState("AUTH");
  const [loginForm, setLoginForm] = useState(initialLogin);
  const [signupForm, setSignupForm] = useState(initialSignup);
  const [forgotEmail, setForgotEmail] = useState("");
  const [verifyForm, setVerifyForm] = useState({ email: "", otp: "", type: "VERIFY_EMAIL" });
  const [resetForm, setResetForm] = useState({ email: "", otp: "", newPassword: "", confirmPassword: "" });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (!verificationContext) return;
    setVerifyForm((prev) => ({
      ...prev,
      email: verificationContext.email || prev.email,
      type: verificationContext.type || prev.type,
    }));
    if (verificationContext.purpose === "RESET_PASSWORD" && verificationContext.otp) {
      setResetForm((prev) => ({
        ...prev,
        email: verificationContext.email || prev.email,
        otp: verificationContext.otp || prev.otp,
      }));
      setView("RESET");
      return;
    }
    setView("VERIFY");
  }, [verificationContext]);

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setView("AUTH");
    setLoginForm(initialLogin);
    setSignupForm(initialSignup);
    setForgotEmail("");
    setVerifyForm({ email: "", otp: "", type: "VERIFY_EMAIL" });
    setResetForm({ email: "", otp: "", newPassword: "", confirmPassword: "" });
    setLocalError("");
  };

  const submitLogin = async () => {
    setLocalError("");
    await onLogin(loginForm);
  };

  const submitSignup = async () => {
    setLocalError("");
    const created = await onRegister(signupForm);
    if (created) {
      setMode("login");
      setView("AUTH");
      setLoginForm((prev) => ({ ...prev, email: signupForm.email.trim() }));
    }
  };

  const submitForgot = async () => {
    setLocalError("");
    if (!forgotEmail.trim()) {
      setLocalError("Please enter your email");
      return;
    }
    const sent = await onForgotPassword({ email: forgotEmail.trim() });
    if (sent) {
      setVerifyForm({ email: forgotEmail.trim(), otp: "", type: "RESET_PASSWORD" });
      setView("VERIFY");
    }
  };

  const submitVerify = async () => {
    setLocalError("");
    if (!verifyForm.email.trim() || !verifyForm.otp.trim()) {
      setLocalError("Please enter both email and OTP");
      return;
    }
    const result = await onVerifyOtp({
      email: verifyForm.email.trim(),
      otp: verifyForm.otp.trim(),
      type: verifyForm.type,
    });
    if (result?.nextStep === "LOGIN") {
      setView("AUTH");
      setMode("login");
      setLoginForm((prev) => ({ ...prev, email: verifyForm.email.trim() }));
    } else if (result?.nextStep === "RESET_PASSWORD") {
      setResetForm({
        email: verifyForm.email.trim(),
        otp: verifyForm.otp.trim(),
        newPassword: "",
        confirmPassword: "",
      });
      setView("RESET");
    }
  };

  const submitReset = async () => {
    setLocalError("");
    if (!resetForm.email.trim() || !resetForm.otp.trim()) {
      setLocalError("Email and OTP are required");
      return;
    }
    if (resetForm.newPassword !== resetForm.confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }
    const done = await onResetPassword({
      email: resetForm.email.trim(),
      otp: resetForm.otp.trim(),
      newPassword: resetForm.newPassword,
    });
    if (done) {
      setView("AUTH");
      setMode("login");
      setLoginForm((prev) => ({ ...prev, email: resetForm.email.trim() }));
      setResetForm({ email: "", otp: "", newPassword: "", confirmPassword: "" });
    }
  };

  const sendResendOtp = async () => {
    setLocalError("");
    await onResendOtp({
      email: verifyForm.email.trim(),
      type: verifyForm.type,
    });
  };

  const renderAuthForm = () => {
    if (mode === "login") {
      return (
        <>
          <div className="form-group">
            <label>Email</label>
            <input value={loginForm.email} onChange={(e) => setLoginForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={loginForm.password} onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))} placeholder="Enter your password" />
          </div>
          <button className="btn btn-ghost w-full" style={{ justifyContent: "flex-start", paddingLeft: 0 }} onClick={() => setView("FORGOT")} type="button">
            Forgot password?
          </button>
          <button className="btn btn-primary w-full" onClick={submitLogin} disabled={authLoading}>
            {authLoading ? "Signing in..." : "Sign In"}
          </button>
        </>
      );
    }

    return (
      <>
        <div className="form-group">
          <label>Full Name</label>
          <input value={signupForm.fullName} onChange={(e) => setSignupForm((f) => ({ ...f, fullName: e.target.value }))} placeholder="John Doe" />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input value={signupForm.email} onChange={(e) => setSignupForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" value={signupForm.password} onChange={(e) => setSignupForm((f) => ({ ...f, password: e.target.value }))} placeholder="Choose a password" />
        </div>
        <button className="btn btn-primary w-full" onClick={submitSignup} disabled={authLoading}>
          {authLoading ? "Creating account..." : "Create Account"}
        </button>
      </>
    );
  };

  const renderBody = () => {
    if (view === "FORGOT") {
      return (
        <>
          <div className="form-group">
            <label>Account Email</label>
            <input value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <button className="btn btn-primary w-full" onClick={submitForgot} disabled={authLoading}>
            {authLoading ? "Sending OTP..." : "Send Reset OTP"}
          </button>
          <button className="btn btn-ghost w-full" onClick={() => setView("AUTH")} type="button">Back to login</button>
        </>
      );
    }

    if (view === "VERIFY") {
      return (
        <>
          <div className="form-group">
            <label>Email</label>
            <input value={verifyForm.email} onChange={(e) => setVerifyForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>OTP (6 digits)</label>
            <input value={verifyForm.otp} maxLength={6} onChange={(e) => setVerifyForm((f) => ({ ...f, otp: e.target.value.replace(/\D/g, "").slice(0, 6) }))} placeholder="123456" />
          </div>
          <button className="btn btn-primary w-full" onClick={submitVerify} disabled={authLoading}>
            {authLoading ? "Verifying..." : "Verify OTP"}
          </button>
          <button className="btn btn-secondary w-full" onClick={sendResendOtp} disabled={authLoading || !verifyForm.email.trim()}>
            Resend OTP
          </button>
          <button className="btn btn-ghost w-full" onClick={() => setView(mode === "login" ? "AUTH" : "AUTH")} type="button">
            Back
          </button>
        </>
      );
    }

    if (view === "RESET") {
      return (
        <>
          <div className="form-group">
            <label>Email</label>
            <input value={resetForm.email} onChange={(e) => setResetForm((f) => ({ ...f, email: e.target.value }))} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>OTP</label>
            <input value={resetForm.otp} maxLength={6} onChange={(e) => setResetForm((f) => ({ ...f, otp: e.target.value.replace(/\D/g, "").slice(0, 6) }))} placeholder="123456" />
          </div>
          <div className="form-group">
            <label>New Password</label>
            <input type="password" value={resetForm.newPassword} onChange={(e) => setResetForm((f) => ({ ...f, newPassword: e.target.value }))} placeholder="New password" />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input type="password" value={resetForm.confirmPassword} onChange={(e) => setResetForm((f) => ({ ...f, confirmPassword: e.target.value }))} placeholder="Confirm password" />
          </div>
          <button className="btn btn-primary w-full" onClick={submitReset} disabled={authLoading}>
            {authLoading ? "Updating..." : "Reset Password"}
          </button>
          <button className="btn btn-ghost w-full" onClick={() => setView("AUTH")} type="button">Back to login</button>
        </>
      );
    }

    return (
      <>
        {renderAuthForm()}
        <div className="divider"><span>or continue with</span></div>
        <button className="btn btn-secondary w-full oauth-btn" onClick={onGoogleLogin} disabled={authLoading}>
          <Icon name="google" size={18} /> Continue with Google
        </button>
      </>
    );
  };

  const subtitle = view === "AUTH"
    ? (mode === "login" ? "Sign in to ResumeAI" : "Create your account")
    : (view === "FORGOT" ? "Forgot password" : (view === "VERIFY" ? "Verify OTP" : "Reset password"));

  return (
    <div className="landing">
      <div className="landing-header">
        <div className="landing-brand">
          <span>Resume</span>
          <span className="brand-highlight">AI</span>
        </div>
        <div className="landing-actions">
          <button className={`btn btn-ghost ${mode === "login" ? "active" : ""}`} onClick={() => changeMode("login")}>Sign In</button>
          <button className={`btn btn-gold ${mode === "signup" ? "active" : ""}`} onClick={() => changeMode("signup")}>Create Account</button>
        </div>
      </div>

      <div className="landing-body">
        <div className="landing-copy">
          <span className="badge badge-info">AI-powered resume platform</span>
          <h1>Launch your career with a modern resume workflow.</h1>
          <p>Create, tailor, and submit resumes faster with ATS-ready templates, smart suggestions, and one-click Google sign-in.</p>
          <div className="landing-features">
            <div className="feature-pill">ATS-friendly formatting</div>
            <div className="feature-pill">One-click Google login</div>
            <div className="feature-pill">Instant resume tailoring</div>
          </div>
        </div>

        <div className="landing-panel">
          <div className="auth-card">
            <div className="auth-card-header">
              <div>
                <p className="text-muted">{view === "AUTH" ? (mode === "login" ? "Welcome back" : "Get started") : "Security check"}</p>
                <h2>{subtitle}</h2>
              </div>
              {view === "AUTH" && (
                <div className="auth-tab-group">
                  <button className={`tab ${mode === "login" ? "active" : ""}`} onClick={() => changeMode("login")}>Login</button>
                  <button className={`tab ${mode === "signup" ? "active" : ""}`} onClick={() => changeMode("signup")}>Signup</button>
                </div>
              )}
            </div>

            <div className="auth-card-body">
              {renderBody()}
              {(authError || localError) && <p className="auth-error">{localError || authError}</p>}
              {authMessage && <p style={{ color: "#86efac", marginTop: 14, fontSize: 13 }}>{authMessage}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;
