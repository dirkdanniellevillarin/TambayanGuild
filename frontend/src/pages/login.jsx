import { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";
import openPasswordIcon from "../assets/openpass.png";
import closePasswordIcon from "../assets/closepass.png";

async function readResponse(response) {
  const text = await response.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { message: text };
  }
}

export default function LoginPage({ onSwitchToSignUp, onLogin }) {
  const initialToken = new URLSearchParams(window.location.search).get("resetToken") || "";
  const [mode, setMode] = useState(initialToken ? "reset" : "login");
  const [resetToken] = useState(initialToken);
  const [form, setForm] = useState({ email: "", password: "", confirmPassword: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      if (mode === "forgot") {
        const response = await fetch("/api/auth/password-reset/request", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ email: form.email }),
        });
        const data = await readResponse(response);
        if (!response.ok) throw new Error(data.detail || data.message || "Could not send the reset email.");
        setSuccess(data.message || "If an account exists for that email, a reset link has been sent.");
        return;
      }

      if (mode === "reset") {
        if (form.password.length < 8) throw new Error("Password must be at least 8 characters.");
        if (form.password !== form.confirmPassword) throw new Error("The passwords do not match.");
        const response = await fetch("/api/auth/password-reset/confirm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ token: resetToken, newPassword: form.password }),
        });
        const data = await readResponse(response);
        if (!response.ok) throw new Error(data.detail || data.message || "Could not reset your password.");
        window.history.replaceState({}, "", window.location.pathname);
        setMode("reset-done");
        setSuccess(data.message || "Password updated. You can now log in with your new password.");
        return;
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await readResponse(response);
      if (!response.ok) {
        if (response.status === 401) throw new Error("Incorrect email or password. Please try again.");
        throw new Error(data.detail || data.message || data.error || "Could not log in. Check your details and try again.");
      }
      setSuccess(`Welcome back, ${data.username || "scholar"}!`);
      onLogin?.(data);
    } catch (submitError) {
      setError(submitError.message || "Unable to reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const isReset = mode === "reset";
  const isForgot = mode === "forgot";
  const heading = isReset ? "Choose a new password" : isForgot ? "Reset your password" : mode === "reset-done" ? "Password updated" : "Welcome back";
  const subtitle = isReset
    ? "Choose a new password for your account."
    : isForgot
      ? "We’ll email you a secure link to reset it."
      : mode === "reset-done"
        ? "Your account is ready to use again."
        : "Log in to keep your streak alive.";

  function backToLogin() {
    setError("");
    setSuccess("");
    setMode("login");
    if (resetToken) window.history.replaceState({}, "", window.location.pathname);
  }

  return (
    <div className="auth-page grid min-h-screen grid-cols-1 bg-page text-ink dark:bg-night dark:text-night-text md:grid-cols-[42%_58%]">
      <BrandPanel />
      <main className="motion-safe:animate-fade-up flex items-center justify-center px-6 py-10 md:px-10 md:py-12">
        <div className="w-full max-w-[420px]">
          <header className="mb-8">
            <h2 className="mb-[7px] font-display text-3xl font-normal leading-tight tracking-tight text-ink dark:text-night-text sm:text-4xl">{heading}</h2>
            <p className="m-0 text-sm text-muted">{subtitle}</p>
          </header>

          {mode !== "reset-done" && (
            <form onSubmit={handleSubmit}>
              {!isReset && (
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted" htmlFor="login-email">School email</label>
                  <input className="h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white" id="login-email" name="email" type="email" required autoComplete="email" placeholder="you@school.edu" value={form.email} onChange={handleChange} />
                </div>
              )}

              {!isForgot && !isReset && (
                <div className="mb-5">
                  <label className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted" htmlFor="login-password">Password</label>
                  <div className="relative">
                    <input className="h-12 w-full rounded-xl border border-line bg-panel px-4 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white" id="login-password" name="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={handleChange} />
                    {form.password.length > 0 && <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md border-0 bg-transparent p-1 hover:bg-panel-soft focus-visible:outline-2 focus-visible:outline-accent"><img src={showPassword ? closePasswordIcon : openPasswordIcon} alt="" className="size-5 object-contain" /></button>}
                  </div>
                </div>
              )}

              {isReset && ["password", "confirmPassword"].map((field, index) => (
                <div className="mb-5" key={field}>
                  <label className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted" htmlFor={`reset-${field}`}>{index === 0 ? "New password" : "Confirm new password"}</label>
                  <div className="relative">
                    <input className="h-12 w-full rounded-xl border border-line bg-panel px-4 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white" id={`reset-${field}`} name={field} type={showPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" placeholder={index === 0 ? "At least 8 characters" : "Enter the password again"} value={form[field]} onChange={handleChange} />
                    {index === 0 && form.password.length > 0 && <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md border-0 bg-transparent p-1 hover:bg-panel-soft focus-visible:outline-2 focus-visible:outline-accent"><img src={showPassword ? closePasswordIcon : openPasswordIcon} alt="" className="size-5 object-contain" /></button>}
                  </div>
                </div>
              ))}

              {error && <p className="mb-3 text-sm leading-6 text-rose-700" role="alert">{error}</p>}
              {success && <p className="mb-3 text-sm leading-6 text-success" role="status">{success}</p>}

              <button className="mt-2 min-h-12 w-full rounded-xl border-0 bg-accent text-sm font-semibold text-white transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md disabled:cursor-wait disabled:opacity-70" type="submit" disabled={submitting}>
                {submitting ? "Please wait…" : isForgot ? "Send reset link" : isReset ? "Update password" : "Log in"}
              </button>
            </form>
          )}

          <div className="mt-5 text-center text-sm text-muted dark:text-night-muted">
            {mode === "login" ? (
              <>
                <button className="mb-5 border-0 bg-transparent p-0 font-semibold text-accent hover:underline" type="button" onClick={() => { setError(""); setSuccess(""); setMode("forgot"); }}>Forgot password?</button>
                <p className="m-0">New here? <button className="border-0 bg-transparent p-0 font-semibold text-accent hover:underline" type="button" onClick={onSwitchToSignUp}>Sign up</button></p>
              </>
            ) : (
              <button className="border-0 bg-transparent p-0 font-semibold text-accent hover:underline" type="button" onClick={backToLogin}>Back to log in</button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
