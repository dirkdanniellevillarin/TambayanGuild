export async function api(path, options = {}) {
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
    if (apiError.name === "AbortError") {
      if (!didTimeOut) throw apiError;
      throw new Error("The server took too long to respond. Please try again.");
    }
    throw new Error(
      "Could not reach the server. Check that the backend is running.",
    );
  } finally {
    window.clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", abortFetch);
  }

  const responseText = await response.text();
  let responseData = null;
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
    if (response.status === 401 && path !== "/api/session") {
      window.dispatchEvent(
        new CustomEvent("app:unauthorized", { detail: { path } }),
      );
    }
    throw apiError;
  }
  return responseData;
}

export const apiPost = (path, body) => api(path, { method: "POST", body });
export const apiPut = (path, body) => api(path, { method: "PUT", body });
export const apiDelete = (path) => api(path, { method: "DELETE" });
