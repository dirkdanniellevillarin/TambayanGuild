import { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";

export default function LoginPage({ onSwitchToSignUp, onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    <div className="auth-page grid min-h-screen grid-cols-1 bg-[#f6f5fd] text-[#20203a] md:grid-cols-[42%_58%]">
      <BrandPanel />
      <main className="flex items-center justify-center px-6 py-[42px] md:px-7 md:py-12">
        <div className="w-full max-w-[410px]">
          <header className="mb-[25px]">
            <h2 className="mb-[7px] text-[29px] font-bold leading-[1.2] tracking-[-.65px] text-[#20203a]">
              Welcome back
            </h2>
            <p className="m-0 text-[13px] text-[#77778d]">
              Log in to keep your streak alive.
            </p>
          </header>
          <form onSubmit={handleSubmit}>
            <div className="mb-[17px]">
              <label
                className="mb-[7px] block text-xs font-semibold text-[#404057]"
                htmlFor="login-email"
              >
                School email
              </label>
              <input
                className="h-[46px] w-full rounded-[9px] border border-[#e1e0ed] bg-white px-[13px] text-[13px] text-[#28283f] outline-none transition placeholder:text-[#aaa9bb] focus:border-[#6754e7] focus:ring-[3px] focus:ring-[#6754e7]/15"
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
            <div className="mb-[17px]">
              <label
                className="mb-[7px] block text-xs font-semibold text-[#404057]"
                htmlFor="login-password"
              >
                Password
              </label>
              <input
                className="h-[46px] w-full rounded-[9px] border border-[#e1e0ed] bg-white px-[13px] text-[13px] text-[#28283f] outline-none transition placeholder:text-[#aaa9bb] focus:border-[#6754e7] focus:ring-[3px] focus:ring-[#6754e7]/15"
                id="login-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
              />
            </div>
            <div className="-mt-[5px] mb-[17px] flex justify-end">
              <button
                className="border-0 bg-transparent p-0 text-[11px] font-semibold text-[#5541d5] hover:underline"
                type="button"
                onClick={() => setError("Password reset is not set up yet.")}
              >
                Forgot password?
              </button>
            </div>
            {error && (
              <p
                className="mb-[10px] text-xs leading-[1.5] text-[#b42336]"
                role="alert"
              >
                {error}
              </p>
            )}
            {success && (
              <p
                className="mb-[10px] text-xs leading-[1.5] text-[#07854a]"
                role="status"
              >
                {success}
              </p>
            )}
            <button
              className="mt-1 min-h-[45px] w-full rounded-[9px] border-0 bg-[#5b48df] text-[13px] font-semibold text-white transition hover:bg-[#4d3acd] disabled:cursor-wait disabled:opacity-70"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Logging in…" : "Log in"}
            </button>
          </form>
          <p className="mt-[18px] text-center text-xs text-[#858499]">
            New here?{" "}
            <button
              className="border-0 bg-transparent p-0 font-semibold text-[#5541d5] hover:underline"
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
