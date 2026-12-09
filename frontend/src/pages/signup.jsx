import { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";
import openPasswordIcon from "../assets/openpass.png";
import closePasswordIcon from "../assets/closepass.png";

export default function SignUpPage({ onSwitchToLogin }) {
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/register", {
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
        setError(
          data.detail ||
            data.message ||
            data.error ||
            "Could not create account. Please try again.",
        );
        return;
      }

      setSuccess("Account created! You can now log in.");
      setForm({ displayName: "", email: "", password: "" });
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
              Create your account
            </h2>
            <p className="m-0 text-sm text-muted">
              Join a guild and start earning XP with your classmates.
            </p>
          </header>
          <form onSubmit={handleSubmit}>
            <div className="mb-5">
              <label
                className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted"
                htmlFor="displayName"
              >
                Display name
              </label>
              <input
                className="h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white"
                id="displayName"
                name="displayName"
                type="text"
                required
                maxLength={60}
                autoComplete="nickname"
                placeholder="e.g. Alex the Scholar"
                value={form.displayName}
                onChange={handleChange}
              />
            </div>
            <div className="mb-5">
              <label
                className="mb-2 block text-sm font-semibold text-ink-soft dark:text-night-muted"
                htmlFor="signup-email"
              >
                School email
              </label>
              <input
                className="h-12 w-full rounded-xl border border-line bg-panel px-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white"
                id="signup-email"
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
                htmlFor="signup-password"
              >
                Password
              </label>
              <div className="relative">
                <input
                  className="h-12 w-full rounded-xl border border-line bg-panel px-4 pr-12 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15 dark:border-night-line dark:bg-night-panel dark:text-white"
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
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
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-muted dark:text-night-muted">
            Already have an account?{" "}
            <button
              className="border-0 bg-transparent p-0 font-semibold text-accent hover:underline"
              type="button"
              onClick={onSwitchToLogin}
            >
              Log in
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
