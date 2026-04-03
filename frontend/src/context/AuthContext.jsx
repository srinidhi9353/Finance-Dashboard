import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { isAccessTokenExpired } from "../utils/token.js";

const AuthContext = createContext(null);

const STORAGE_TOKEN = "fd_token";
const STORAGE_USER = "fd_user";

function readStoredSession() {
  const token = localStorage.getItem(STORAGE_TOKEN);
  if (token && isAccessTokenExpired(token)) {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    return { token: null, user: null };
  }
  let user = null;
  try {
    const raw = localStorage.getItem(STORAGE_USER);
    user = raw ? JSON.parse(raw) : null;
  } catch {
    user = null;
  }
  if (!token || !user) {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    return { token: null, user: null };
  }
  return { token, user };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());

  const user = session.user;
  const token = session.token;

  const login = useCallback((nextUser, accessToken) => {
    localStorage.setItem(STORAGE_TOKEN, accessToken);
    localStorage.setItem(STORAGE_USER, JSON.stringify(nextUser));
    setSession({ user: nextUser, token: accessToken });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
    setSession({ user: null, token: null });
  }, []);

  const setUser = useCallback((next) => {
    setSession((prev) => {
      if (!prev.token) return prev;
      const u = typeof next === "function" ? next(prev.user) : next;
      if (u) localStorage.setItem(STORAGE_USER, JSON.stringify(u));
      return { ...prev, user: u };
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      setUser,
    }),
    [user, token, login, logout, setUser]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}

export function homePathForRole(role) {
  if (role === "admin") return "/admin";
  if (role === "analyst") return "/analyst";
  return "/viewer";
}
