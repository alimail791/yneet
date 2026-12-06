import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ConsoleAuthPage from "./ConsoleAuthPage";
import ConsoleAgreement from "./ConsoleAgreement";
import ConsoleDashboard from "./ConsoleDashboard";
import ConsoleLanding from "./ConsoleLanding";
import OwnerAdmin, { OwnerLogin } from "./OwnerAdmin";
import { PARTNER_TOKEN } from "./consoleApi";

const hasToken = () => { try { return !!localStorage.getItem(PARTNER_TOKEN); } catch { return false; } };

// Admin "Open dashboard" hands a short-lived token in the URL fragment.
function takeImpersonation() {
  const m = /[#&]imp=([^&]+)/.exec(window.location.hash || "");
  if (!m) return;
  try { localStorage.setItem(PARTNER_TOKEN, decodeURIComponent(m[1])); } catch { /* ignore */ }
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
takeImpersonation();

function Private({ children }) {
  return hasToken() ? children : <Navigate to="/login" replace />;
}

// Partner console (served on the neutral partner host).
export default function ConsoleApp() {
  useEffect(() => { takeImpersonation(); }, []);
  return (
    <Routes>
      <Route path="/apply" element={<ConsoleAuthPage mode="apply" />} />
      <Route path="/login" element={<ConsoleAuthPage mode="login" />} />
      <Route path="/forgot" element={<ConsoleAuthPage mode="forgot" />} />
      <Route path="/agreement" element={<ConsoleAgreement />} />
      <Route path="/" element={<ConsoleLanding />} />
      <Route path="/dashboard" element={<Private><ConsoleDashboard /></Private>} />
      <Route path="/admin" element={<OwnerAdmin />} />
      <Route path="/admin/login" element={<OwnerLogin mode="login" />} />
      <Route path="/admin/forgot" element={<OwnerLogin mode="forgot" />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
