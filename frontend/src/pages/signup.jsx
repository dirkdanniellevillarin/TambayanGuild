import { useState } from "react";
import BrandPanel from "../components/BrandPanel.jsx";

export default function SignUpPage({ onSwitchToLogin }) {
  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    <div className="auth-page grid min-h-screen grid-cols-1 bg-[#f6f5fd] text-[#20203a] md:grid-cols-[42%_58%]">
      <BrandPanel />
      <main className="flex items-center justify-center px-6 py-[42px] md:px-7 md:py-12">
        <div className="w-full max-w-[410px]">
          <header className="mb-[25px]">
            <h2 className="mb-[7px] text-[29px] font-bold leading-[1.2] tracking-[-.65px] text-[#20203a]">
              Create your account
            </h2>
            <p className="m-0 text-[13px] text-[#77778d]">
              Join a guild and start earning XP with your classmates.
            </p>
          </header>
          <form onSubmit={handleSubmit}>
            <div className="mb-[17px]">
              <label
                className="mb-[7px] block text-xs font-semibold text-[#404057]"
                htmlFor="displayName"
              >
                Display name
              </label>
              <input
                className="h-[46px] w-full rounded-[9px] border border-[#e1e0ed] bg-white px-[13px] text-[13px] text-[#28283f] outline-none transition placeholder:text-[#aaa9bb] focus:border-[#6754e7] focus:ring-[3px] focus:ring-[#6754e7]/15"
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
            <div className="mb-[17px]">
              <label
                className="mb-[7px] block text-xs font-semibold text-[#404057]"
                htmlFor="signup-email"
              >
                School email
              </label>
              <input
                className="h-[46px] w-full rounded-[9px] border border-[#e1e0ed] bg-white px-[13px] text-[13px] text-[#28283f] outline-none transition placeholder:text-[#aaa9bb] focus:border-[#6754e7] focus:ring-[3px] focus:ring-[#6754e7]/15"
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
            <div className="mb-[17px]">
              <label
                className="mb-[7px] block text-xs font-semibold text-[#404057]"
                htmlFor="signup-password"
              >
                Password
              </label>
              <input
                className="h-[46px] w-full rounded-[9px] border border-[#e1e0ed] bg-white px-[13px] text-[13px] text-[#28283f] outline-none transition placeholder:text-[#aaa9bb] focus:border-[#6754e7] focus:ring-[3px] focus:ring-[#6754e7]/15"
                id="signup-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={handleChange}
              />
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
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>
          <p className="mt-[18px] text-center text-xs text-[#858499]">
            Already have an account?{" "}
            <button
              className="border-0 bg-transparent p-0 font-semibold text-[#5541d5] hover:underline"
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