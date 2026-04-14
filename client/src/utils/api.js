// Simple fetch wrapper that uses an injected auth token (set via setAuthToken)
// and returns a unified { ok, status, data } shape. Export helpers to set/clear token.
import API_BASE_URL from "../config";

let authToken = null;

export function setAuthToken(token) {
  authToken = token;
}

export function clearAuthToken() {
  authToken = null;
}

export default async function api(path, { method = "GET", body, headers = {}, ...rest } = {}) {
  const token = authToken || null;

  const isFormData = body instanceof FormData;

  const opts = {
    method,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...headers,
    },
    ...rest,
  };

  if (body) {
    opts.body = isFormData ? body : JSON.stringify(body);
  }

  if (token) {
    opts.headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE_URL}${path}`, opts);

  if (res.status === 401 && !path.startsWith("/api/auth/")) {
    // clear in-memory token and redirect to login
    authToken = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
    return { ok: false, status: 401, data: { message: "Unauthorized" } };
  }

  if (res.status === 403) {
    // peek at body to check if account was deactivated
    let body = null;
    try { body = await res.clone().json(); } catch (e) { /* ignore */ }
    if (body?.message?.toLowerCase().includes("deactivated")) {
      authToken = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/account-inactive";
      return { ok: false, status: 403, data: body };
    }
  }

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // ignore json parse errors
  }

  return { ok: res.ok, status: res.status, data };
}
