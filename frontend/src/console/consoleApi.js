import axios from "axios";
import { apiBase, portalHeaders } from "../utils/brand";

// Partner-console client: its own token; a 401 sends the partner to /login.
export const PARTNER_TOKEN = "partner_console_token";
const consoleApi = axios.create();

consoleApi.interceptors.request.use((config) => {
  config.baseURL = apiBase();
  Object.assign(config.headers, portalHeaders());
  try { const t = localStorage.getItem(PARTNER_TOKEN); if (t) config.headers.Authorization = `Bearer ${t}`; } catch { /* ignore */ }
  return config;
});
consoleApi.interceptors.response.use((r) => r, (err) => {
  const url = err.config?.url || "";
  if (err.response?.status === 401 && !/\/partner\/(login|apply|forgot-password|reset-password)/.test(url)) {
    try { localStorage.removeItem(PARTNER_TOKEN); } catch { /* ignore */ }
    if (!/^\/(login|apply|forgot)/.test(window.location.pathname)) window.location.href = "/login";
  }
  return Promise.reject(err);
});

export const errMsg = (e, f = "Something went wrong") => e?.response?.data?.message || f;
export default consoleApi;
