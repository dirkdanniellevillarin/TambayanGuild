import { useEffect, useRef, useState } from "react";
import SignUpPage from "./pages/signup.jsx";
import LoginPage from "./pages/login.jsx";
import { api } from "./services/api.js";

export default function App() {
  const [page, setPage] = useState("signup");
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const authenticated = useRef(false);

  useEffect(() => {
    authenticated.current = Boolean(user);
  }, [user]);

  // Send the user back to the login page when the server returns 401
  useEffect(() => {
    function handleUnauthorized() {
      if (!authenticated.current) return;
      authenticated.current = false;
      setUser(null);
      setPage("login");
    }
    window.addEventListener("app:unauthorized", handleUnauthorized);
    return () =>
      window.removeEventListener("app:unauthorized", handleUnauthorized);
  }, []);

  // Restore the logged-in user from the server session on page load
  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    api("/api/session", { signal: controller.signal })
      .then((sessionUser) => {
        if (live) setUser(sessionUser);
      })
      .catch(() => {})
      .finally(() => {
        if (live) setCheckingSession(false);
      });
    return () => {
      live = false;
      controller.abort();
    };
  }, []);

  function handleLogout() {
    authenticated.current = false;
    setUser(null);
    setPage("login");
    api("/api/auth/logout", { method: "POST" }).catch(() => {});
  }

  if (checkingSession)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f5fc] text-sm text-[#77749a]">
        Loading your account…
      </div>
    );

  // Logged-in app
  if (user)
    return (
      <div className="grid min-h-screen place-items-center bg-[#f6f5fc] text-sm text-[#211e3d]">
        <div className="text-center">
          <p>Logged in as {user.username}</p>
          <button onClick={handleLogout} className="mt-2 text-rose-500">
            Log out
          </button>
        </div>
      </div>
    );

  return page === "signup" ? (
    <SignUpPage onSwitchToLogin={() => setPage("login")} />
  ) : (
    <LoginPage onSwitchToSignUp={() => setPage("signup")} onLogin={setUser} />
  );
}