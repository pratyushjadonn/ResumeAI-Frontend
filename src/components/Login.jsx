import { useEffect, useState } from "react";
import Icon from "./Icon";
import { loginUser } from "../services/authService";

const emptyForm = { email: "", password: "" };

const Login = ({
  form,
  onFormChange,
  onSubmit,
  onForgotPassword,
  onGoogleLogin,
  loading = false,
  error = "",
  showOAuth = true,
}) => {
  const [localForm, setLocalForm] = useState(emptyForm);
  const [localError, setLocalError] = useState("");

  const currentForm = form || localForm;

  useEffect(() => {
    if (form) {
      setLocalError("");
    }
  }, [form]);

  const updateForm = (field, value) => {
    setLocalError("");
    if (onFormChange) {
      onFormChange((current) => ({ ...current, [field]: value }));
      return;
    }
    setLocalForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async () => {
    const payload = {
      email: currentForm.email.trim(),
      password: currentForm.password,
    };

    if (!payload.email || !payload.password) {
      setLocalError("Please enter email and password");
      return;
    }

    setLocalError("");
    if (onSubmit) {
      await onSubmit(payload);
      return;
    }
    await loginUser(payload);
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          value={currentForm.email}
          onChange={(event) => updateForm("email", event.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div className="form-group">
        <label htmlFor="login-password">Password</label>
        <input
          id="login-password"
          type="password"
          value={currentForm.password}
          onChange={(event) => updateForm("password", event.target.value)}
          placeholder="Enter your password"
        />
      </div>
      {onForgotPassword && (
        <button
          className="btn btn-ghost w-full"
          style={{ justifyContent: "flex-start", paddingLeft: 0 }}
          onClick={onForgotPassword}
          type="button"
        >
          Forgot password?
        </button>
      )}
      <button className="btn btn-primary w-full" onClick={handleSubmit} disabled={loading} type="button">
        {loading ? "Signing in..." : "Sign In"}
      </button>

      {showOAuth && (
        <>
          <div className="divider"><span>or continue with</span></div>
          <button className="btn btn-secondary w-full oauth-btn" onClick={onGoogleLogin} disabled={loading} type="button">
            <Icon name="google" size={18} /> Continue with Google
          </button>
        </>
      )}

      {(localError || error) && <p className="auth-error">{localError || error}</p>}
    </>
  );
};

export default Login;
