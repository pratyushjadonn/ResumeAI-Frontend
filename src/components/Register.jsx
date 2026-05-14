import { useState } from "react";
import { registerUser } from "../services/authService";

const emptyForm = { fullName: "", email: "", password: "" };

const Register = ({
  form,
  onFormChange,
  onSubmit,
  loading = false,
  error = "",
}) => {
  const [localForm, setLocalForm] = useState(emptyForm);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");

  const currentForm = form || localForm;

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
      fullName: currentForm.fullName.trim(),
      email: currentForm.email.trim(),
      password: currentForm.password,
    };

    if (!payload.fullName || !payload.email || !payload.password || !confirmPassword) {
      setLocalError("Please fill all fields");
      return;
    }

    if (payload.password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }

    setLocalError("");
    if (onSubmit) {
      await onSubmit(payload);
      return;
    }
    await registerUser(payload);
  };

  return (
    <>
      <div className="form-group">
        <label htmlFor="register-full-name">Full Name</label>
        <input
          id="register-full-name"
          value={currentForm.fullName}
          onChange={(event) => updateForm("fullName", event.target.value)}
          placeholder="John Doe"
        />
      </div>
      <div className="form-group">
        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          value={currentForm.email}
          onChange={(event) => updateForm("email", event.target.value)}
          placeholder="you@example.com"
        />
      </div>
      <div className="form-group">
        <label htmlFor="register-password">Password</label>
        <input
          id="register-password"
          type="password"
          value={currentForm.password}
          onChange={(event) => updateForm("password", event.target.value)}
          placeholder="Choose a password"
        />
      </div>
      <div className="form-group">
        <label htmlFor="register-confirm-password">Confirm Password</label>
        <input
          id="register-confirm-password"
          type="password"
          value={confirmPassword}
          onChange={(event) => {
            setLocalError("");
            setConfirmPassword(event.target.value);
          }}
          placeholder="Confirm password"
        />
      </div>
      <button className="btn btn-primary w-full" onClick={handleSubmit} disabled={loading} type="button">
        {loading ? "Creating account..." : "Create Account"}
      </button>

      {(localError || error) && <p className="auth-error">{localError || error}</p>}
    </>
  );
};

export default Register;
