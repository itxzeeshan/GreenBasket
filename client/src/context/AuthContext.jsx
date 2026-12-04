import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { apiRequest, setAuthTokenGetter } from "../api/client.js";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Access token lives in memory only (never localStorage) so XSS cannot steal a persistent token
  const accessTokenRef = useRef(null);
  const didBootRef = useRef(false);

  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true until boot refresh finishes

  const getAccessToken = useCallback(() => accessTokenRef.current, []);

  // Boot refresh: runs once on mount so a page reload does not log the user out
  useEffect(() => {
    // Guard: React StrictMode runs effects twice in dev, and refresh rotation
    // would invalidate the cookie on the second call
    if (didBootRef.current) return;
    didBootRef.current = true;

    setAuthTokenGetter(getAccessToken);

    async function boot() {
      try {
        const data = await apiRequest("/api/auth/refresh", { method: "POST" });
        accessTokenRef.current = data.accessToken;

        // Option B for boot: refresh response may not include the user, so ask /me
        const me = await apiRequest("/api/auth/me");
        setUser({ ...me.user, displayName: me.profile?.displayName ?? null });
      } catch {
        // No valid session: simply stay logged out
        accessTokenRef.current = null;
        setUser(null);
      } finally {
        setIsLoading(false); // always clear loading, or ProtectedRoute spins forever
      }
    }

    boot();
  }, [getAccessToken]);

  const login = useCallback(async (email, password) => {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    // Option A: login response already includes the user
    accessTokenRef.current = data.accessToken;
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    (formData) =>
      apiRequest("/api/auth/register", { method: "POST", body: formData }),
    [],
  );

  const verifyOtp = useCallback(
    (email, otp) =>
      apiRequest("/api/auth/verify-otp", {
        method: "POST",
        body: { email, otp },
      }),
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } catch {
      // Even if the API call fails, the local session must be cleared
    } finally {
      accessTokenRef.current = null;
      setUser(null);
    }
  }, []);

  // useMemo keeps the same object between renders so consumers don't re-render needlessly
  const value = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null, // derived, never stored separately
      isLoading,
      login,
      register,
      verifyOtp,
      logout,
      getAccessToken,
    }),
    [user, isLoading, login, register, verifyOtp, logout, getAccessToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
