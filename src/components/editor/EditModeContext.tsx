"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

interface EditModeContextValue {
  isAuthenticated: boolean;
  isEditMode: boolean;
  loading: boolean;
  error: string | null;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  setEditMode: (value: boolean) => void;
  clearError: () => void;
}

const EditModeContext = createContext<EditModeContextValue | null>(null);

export function EditModeProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => res.json())
      .then((data) => setIsAuthenticated(Boolean(data.active)))
      .catch(() => setIsAuthenticated(false))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (password: string) => {
    setError(null);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "סיסמה שגויה");
        return false;
      }
      setIsAuthenticated(true);
      setIsEditMode(true);
      return true;
    } catch {
      setError("שגיאת תקשורת עם השרת המקומי");
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth", { method: "DELETE" }).catch(() => null);
    setIsAuthenticated(false);
    setIsEditMode(false);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <EditModeContext.Provider
      value={{
        isAuthenticated,
        isEditMode,
        loading,
        error,
        login,
        logout,
        setEditMode: setIsEditMode,
        clearError,
      }}
    >
      {children}
    </EditModeContext.Provider>
  );
}

export function useEditMode(): EditModeContextValue {
  const ctx = useContext(EditModeContext);
  if (!ctx) throw new Error("useEditMode חייב להיות בתוך EditModeProvider");
  return ctx;
}
