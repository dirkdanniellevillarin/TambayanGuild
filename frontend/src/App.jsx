import { useEffect, useRef, useState } from "react";
import SignUpPage from "./pages/signup.jsx";
import { api } from "./services/api.js";

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const authenticated = useRef(false);

  useEffect(() => {
    authenticated.current = Boolean(user);
  }, [user]);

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

  return <SignUpPage onSwitchToLogin={() => {}} />;
}