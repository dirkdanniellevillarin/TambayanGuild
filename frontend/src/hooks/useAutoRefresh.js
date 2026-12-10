import { useEffect, useRef } from "react";

// Refresh visible screens periodically and immediately after a tab reconnects
// or returns to the foreground. REST polling keeps updates flowing across users.
export default function useAutoRefresh(refresh, intervalMs = 5000) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    let running = false;
    async function runRefresh() {
      if (running || !navigator.onLine || document.visibilityState === "hidden") return;
      running = true;
      try {
        await refreshRef.current();
      } finally {
        running = false;
      }
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") runRefresh();
    }

    const timer = window.setInterval(runRefresh, intervalMs);
    window.addEventListener("focus", runRefresh);
    window.addEventListener("online", runRefresh);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", runRefresh);
      window.removeEventListener("online", runRefresh);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [intervalMs]);
}
