import { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";
import openPasswordIcon from "../assets/openpass.png";
import closePasswordIcon from "../assets/closepass.png";

export default function LoginPage({ onSwitchToSignUp, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(form),
      });
      const responseText = await response.text();
      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = { message: responseText };
      }

      if (!response.ok) {
        if (response.status === 401) {
          setError("Incorrect email or password. Please try again.");
          return;
        }
        setError(
          data.detail ||
            data.message ||
            data.error ||
            "Could not log in. Check your details and try again.",
        );
        return;
      }

      setSuccess(`Welcome back, ${data.username || "scholar"}!`);
      onLogin?.(data);
    } catch {
      setError(
        "Unable to reach the server. Make sure the backend is running on port 8081.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page grid min-h-screen grid-cols-1 bg-page text-ink dark:bg-night dark:text-night-text md:grid-cols-[42%_58%]">
      <BrandPanel />
      <main className="motion-safe:animate-fade-up flex items-center justify-center px-6 py-10 md:px-10 md:py-12">
        <div className="w-full max-w-[420px]">
          <header className="mb-8">
            <h2 className="mb-[7px] font-display text-3xl font-normal leading-tight tracking-tight text-ink dark:text-night-text sm:text-4xl">
              Welcome back
            </h2>
            <p className="m-0 text-sm text-muted">
              Log in to keep your streak alive.
            </p>
          </header>
          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label
                className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted"
                htmlFor="login-email"
              >
                School email
              </label>
              <input
                className="h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white"
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@school.edu"
                value={form.email}
                onChange={handleChange}
              />
            </div>
            <div className="mb-5">
              <label
                className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted"
                htmlFor="login-password"
              >
                Password
              </label>
              <div className="relative">
                <input
                  className="h-12 w-full rounded-xl border border-line bg-panel px-4 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white"
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                />
                {form.password.length > 0 && (
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md border-0 bg-transparent p-1 hover:bg-panel-soft focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <img
                      src={showPassword ? closePasswordIcon : openPasswordIcon}
                      alt=""
                      className="size-5 object-contain"
                    />
                  </button>
                )}
              </div>
            </div>
            <div className="-mt-1 mb-5 flex justify-end">
              <button
                className="border-0 bg-transparent p-0 text-sm font-semibold text-accent hover:underline"
                type="button"
                onClick={() => setError("Password reset is not set up yet.")}
              >
                Forgot password?
              </button>
            </div>
            {error && (
              <p
                className="mb-3 text-sm leading-6 text-rose-700"
                role="alert"
              >
                {error}
              </p>
            )}
            {success && (
              <p
                className="mb-3 text-sm leading-6 text-success"
                role="status"
              >
                {success}
              </p>
            )}
            <button
              className="mt-2 min-h-12 w-full rounded-xl border-0 bg-accent text-sm font-semibold text-white transition duration-200 ease-out motion-safe:hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-md disabled:cursor-wait disabled:opacity-70"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Logging in…" : "Log in"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-muted dark:text-night-muted">
            New here?{" "}
            <button
              className="border-0 bg-transparent p-0 font-semibold text-accent hover:underline"
              type="button"
              onClick={onSwitchToSignUp}
            >
              Sign up
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
