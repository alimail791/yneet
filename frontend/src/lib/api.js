import axios from "axios";
import { raiseEntryUrl } from "../utils/appMode";
import { isWhiteLabel, apiBase, portalHeaders } from "../utils/brand";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api/v1", withCredentials: true });

api.interceptors.request.use((config) => {
  // White-label portal: same-origin API (and the partner pick header in local testing).
  if (isWhiteLabel()) { config.baseURL = apiBase(); Object.assign(config.headers, portalHeaders()); }
  const token = localStorage.getItem("yneet_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      // Session invalid/expired — there's no local login page anymore, so bounce
      // back to Raise Academy to re-authenticate and re-enter via the SSO bridge.
      localStorage.removeItem("yneet_token");
      localStorage.removeItem("yneet_user");
      if (isWhiteLabel()) {
        // Portal login page; keep the reason (e.g. "logged in on another device").
        if (window.location.pathname !== "/login") {
          try { sessionStorage.setItem("portal_logout_reason", err.response?.data?.message || ""); } catch { /* ignore */ }
          window.location.replace("/login");
        }
      } else window.location.replace(raiseEntryUrl());
    } else if (err.response?.status === 402) {
      // Valid session, but no active subscription — send to pricing, not logout.
      if (window.location.pathname !== "/pricing") window.location.href = "/pricing";
    } else if (err.response?.status === 403 && err.response?.data?.verifyRequired) {
      // Free trial paused until WhatsApp/email is confirmed.
      if (window.location.pathname !== "/verify") window.location.href = "/verify";
    }
    return Promise.reject(err);
  }
);
export default api;
