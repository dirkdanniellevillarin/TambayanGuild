let activeOfflineUserId = null;

function readSavedSession() {
  try {
    return JSON.parse(localStorage.getItem("tambayan-offline-user") || "null");
  } catch {
    return null;
  }
}

function canSaveOffline(path, options) {
  const method = (options.method || "GET").toUpperCase();
  return method === "GET" && [
    /^\/api\/session\/quests$/,
    /^\/api\/guilds$/,
    /^\/api\/decks\/getAllDecks$/,
    /^\/api\/flashcards\/getFlashcardsByDeck\/\d+$/,
  ].some((pattern) => pattern.test(path));
}

function savedResponse(path) {
  const session = readSavedSession();
  const userId = activeOfflineUserId || session?.id;
  if (!userId) return null;
  try {
    const entry = JSON.parse(
      localStorage.getItem(`tambayan-offline-${userId}:${path}`) || "null",
    );
    return entry?.data ?? null;
  } catch {
    return null;
  }
}

function saveResponse(path, data) {
  const session = readSavedSession();
  const userId = activeOfflineUserId || session?.id;
  if (!userId) return;
  try {
    localStorage.setItem(
      `tambayan-offline-${userId}:${path}`,
      JSON.stringify({ savedAt: Date.now(), data }),
    );
  } catch {
    // Keep the app working when browser storage is unavailable or full.
  }
}

export function saveOfflineResponse(path, data) {
  saveResponse(path, data);
}

export function setOfflineUser(user) {
  activeOfflineUserId = user?.id || null;
  if (!user?.id) return;
  try {
    localStorage.setItem("tambayan-offline-user", JSON.stringify(user));
  } catch {
    // Offline sign-in is optional when browser storage is unavailable.
  }
}

export function getOfflineUser() {
  return readSavedSession();
}

export function clearOfflineData() {
  const savedUser = readSavedSession();
  const userId = activeOfflineUserId || savedUser?.id;
  activeOfflineUserId = null;
  try {
    if (userId) {
      const prefix = `tambayan-offline-${userId}:`;
      Object.keys(localStorage)
        .filter((key) => key.startsWith(prefix))
        .forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem(`tambayan-study-minutes-${userId}`);
      localStorage.removeItem(`tambayan-study-queue-${userId}`);
      localStorage.removeItem(`tambayan-study-seconds-${userId}`);
      localStorage.removeItem(`tambayan-pomodoro-${userId}`);
      localStorage.removeItem(`tambayan-study-syncing-${userId}`);
    }
    localStorage.removeItem("tambayan-offline-user");
  } catch {
    // Clearing offline data must not prevent a user from logging out.
  }
}

export async function api(path, options = {}) {
  const useOfflineCache = canSaveOffline(path, options);
  const requestHeaders = new Headers(options.headers || {});
  if (options.body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  let response;
  const requestController = new AbortController();
  let didTimeOut = false;
  const timeoutId = window.setTimeout(() => {
    didTimeOut = true;
    requestController.abort();
  }, 12000);
  const abortFetch = () => requestController.abort();
  options.signal?.addEventListener("abort", abortFetch, { once: true });
  try {
    response = await fetch(path, {
      ...options,
      headers: requestHeaders,
      credentials: "same-origin",
      signal: requestController.signal,
      body:
        options.body === undefined || typeof options.body === "string"
          ? options.body
          : JSON.stringify(options.body),
    });
  } catch (apiError) {
    const cachedData = useOfflineCache ? savedResponse(path) : null;
    if (cachedData !== null) return cachedData;
    if (apiError.name === "AbortError") {
      if (!didTimeOut) throw apiError;
      throw new Error("The server took too long to respond. Please try again.", {
        cause: apiError,
      });
    }
    throw new Error(
      "Could not reach the server. Check that the backend is running.",
      { cause: apiError },
    );
  } finally {
    window.clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", abortFetch);
  }

  const responseText = await response.text();
  let responseData;
  try {
    responseData = responseText ? JSON.parse(responseText) : null;
  } catch {
    responseData = responseText;
  }
  if (!response.ok) {
    const errorMessage =
      responseData?.detail ||
      responseData?.message ||
      responseData?.error ||
      (typeof responseData === "string" ? responseData : null);
    const apiError = new Error(
      errorMessage || `Request failed (${response.status})`,
    );
    apiError.status = response.status;
    if (path === "/api/session" && response.status === 401) {
      clearOfflineData();
    }
    if (response.status === 401 && path !== "/api/session") {
      window.dispatchEvent(
        new CustomEvent("app:unauthorized", { detail: { path } }),
      );
    }
    throw apiError;
  }
  if (useOfflineCache) saveResponse(path, responseData);
  if (path === "/api/session" && responseData?.id) {
    setOfflineUser(responseData);
  }
  return responseData;
}

export const apiPost = (path, body) => api(path, { method: "POST", body });
export const apiPut = (path, body) => api(path, { method: "PUT", body });
export const apiDelete = (path) => api(path, { method: "DELETE" });
