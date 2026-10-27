import { refreshAccessToken } from "./api/userApi/refreshToken";

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

// Endpoints that should NEVER trigger a token refresh on 401
const AUTH_BYPASS_PATHS = [
  "/api/auth/login",
  "/api/auth/refresh",
  "/api/auth/logout",
  "/api/auth/reqpassreset",
  "/api/auth/resetpass",
  "/api/contests/join",
];

// Public frontend routes that shouldn't force a redirect when unauthenticated
const PUBLIC_FRONTEND_PATHS = ["/", "/login", "/playground"];

// Shared lock to deduplicate concurrent refresh calls when multiple requests 401 simultaneously
let refreshPromise = null;

const isBypassUrl = (url) => {
  const urlStr = typeof url === "string" ? url : url?.url || "";
  return AUTH_BYPASS_PATHS.some((path) => urlStr.includes(path));
};

const isPublicFrontendRoute = (pathname) => {
  if (PUBLIC_FRONTEND_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/test/") && pathname !== "/test/questions") return true;
  if (pathname.startsWith("/resetpassword")) return true;
  return false;
};

/**
 * Wrapper around native fetch that:
 * 1. Automatically attaches `credentials: "include"` for backend requests
 * 2. Intercepts 401 responses on protected endpoints
 * 3. Calls POST /api/auth/refresh (deduplicating concurrent 401s via refreshPromise)
 * 4. Retries the original request once if refresh succeeds
 * 5. Notifies AuthContext and redirects to /login if the refresh token itself is expired or revoked
 */
export const setupAuthInterceptor = () => {
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const urlStr = typeof input === "string" ? input : input?.url || "";
    const isBackendRequest = SERVER_URL && urlStr.startsWith(SERVER_URL);

    const requestInit = isBackendRequest
      ? { ...init, credentials: init.credentials || "include" }
      : init;

    // 1. Perform initial request
    let response = await originalFetch(input, requestInit);

    // 2. If not a 401 from our backend, or if it's an auth endpoint (e.g. wrong login password), return as-is
    if (
      !isBackendRequest ||
      response.status !== 401 ||
      isBypassUrl(urlStr) ||
      requestInit._retry
    ) {
      return response;
    }

    // 3. Access token expired (401) -> Trigger or await in-flight refresh request
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const res = await originalFetch(`${SERVER_URL}/api/auth/refresh`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          });
          return res.ok;
        } catch {
          return false;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    const refreshed = await refreshPromise;

    // 4. Case A: Refresh succeeded -> Retry original request once with new HttpOnly cookie
    if (refreshed) {
      return originalFetch(input, { ...requestInit, _retry: true });
    }

    // 5. Case B: Refresh failed (refresh token expired/revoked) -> Notify AuthContext & redirect if on protected route
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth:unauthorized"));

    if (
      !urlStr.includes("/api/auth/me") &&
      !isPublicFrontendRoute(window.location.pathname)
    ) {
      window.location.href = "/login";
    }

    return response;
  };
};

export { refreshAccessToken };
