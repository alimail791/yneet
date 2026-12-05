import { createContext, useContext, useState, useEffect } from "react";
import { raiseEntryUrl, raiseLogoutUrl } from "../utils/appMode";
import api from "../lib/api";
import { isWhiteLabel } from "../utils/brand";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("yneet_user")); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("yneet_token");
    if (token) {
      api.get("/auth/me")
        .then(r => { setUser(r.data.user); localStorage.setItem("yneet_user", JSON.stringify(r.data.user)); })
        .catch(() => { localStorage.removeItem("yneet_token"); localStorage.removeItem("yneet_user"); setUser(null); })
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  // The only way a session starts on YNeet: exchange a Raise Academy token
  // (handed to us via the /bridge?token=... redirect) for a provisioned local user.
  const bridgeLogin = async (raiseAcademyToken) => {
    const { data } = await api.post("/auth/bridge", { token: raiseAcademyToken });
    localStorage.setItem("yneet_token", data.token);
    localStorage.setItem("yneet_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  // White-label portal: phone + password login on the partner's own portal.
  const portalLogin = async (token) => {
    localStorage.setItem("yneet_token", token);
    const { data } = await api.get("/auth/me");
    localStorage.setItem("yneet_user", JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("yneet_token");
    localStorage.removeItem("yneet_user");
    setUser(null);
    // replace(), not href: the app page leaves the history, so Back can't return to it.
    window.location.replace(isWhiteLabel() ? "/login" : raiseLogoutUrl());
  };

  const updateUser = (updates) => {
    const merged = { ...user, ...updates };
    setUser(merged);
    localStorage.setItem("yneet_user", JSON.stringify(merged));
  };

  const refreshUser = async () => {
    const { data } = await api.get("/auth/me");
    setUser(data.user);
    localStorage.setItem("yneet_user", JSON.stringify(data.user));
    return data.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, bridgeLogin, portalLogin, logout, updateUser, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
