"use client";
import { ThemeProvider } from "next-themes";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  addRecentTool,
  legacyRecentToolsKey,
  parseRecentTools,
  recentToolsKey,
} from "@/lib/recent-tools";
interface PreferencesValue {
  favorites: string[];
  recent: string[];
  historyEnabled: boolean;
  historyReady: boolean;
  historyStorageError: boolean;
  setHistoryEnabled: (enabled: boolean) => void;
  clearHistory: () => void;
  toggleFavorite: (id: string) => void;
  recordRecent: (id: string) => void;
}
const PreferencesContext = createContext<PreferencesValue | null>(null);
const read = (key: string) => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
};
function PreferencesProvider({ children }: { children: React.ReactNode }) {
  // Keep the server and the client's first render identical. Browser-only
  // preferences are restored immediately after hydration.
  const [favorites, setFavorites] = useState<string[]>([]);
  const [history, setHistory] = useState<string[] | null>(null);
  const [historyReady, setHistoryReady] = useState(false);
  const [historyStorageError, setHistoryStorageError] = useState(false);
  const historyDisabledLocally = useRef(false);
  const historyRef = useRef<string[] | null>(null);
  const updateHistory = useCallback((value: string[] | null) => {
    historyRef.current = value;
    setHistory(value);
  }, []);
  useEffect(() => {
    function syncHistory() {
      if (historyDisabledLocally.current) return;
      try {
        updateHistory(parseRecentTools(localStorage.getItem(recentToolsKey)));
      } catch {
        updateHistory(null);
        setHistoryStorageError(true);
      }
    }
    const restorePreferences = window.setTimeout(() => {
      setFavorites(read("toolnest:favorites"));
      // The previous key was written automatically and has no opt-in signal.
      try {
        localStorage.removeItem(legacyRecentToolsKey);
      } catch {}
      syncHistory();
      setHistoryReady(true);
    }, 0);
    function onStorage(event: StorageEvent) {
      if (event.key === recentToolsKey || event.key === null) syncHistory();
    }
    window.addEventListener("storage", onStorage);
    return () => {
      window.clearTimeout(restorePreferences);
      window.removeEventListener("storage", onStorage);
    };
  }, [updateHistory]);
  const persist = useCallback((key: string, value: string[]) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, []);
  const toggleFavorite = useCallback(
    (id: string) =>
      setFavorites((current) => {
        const next = current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id];
        persist("toolnest:favorites", next);
        return next;
      }),
    [persist],
  );
  const saveHistory = useCallback(
    (value: string[]) => {
      try {
        localStorage.setItem(recentToolsKey, JSON.stringify(value));
        updateHistory(value);
        setHistoryStorageError(false);
      } catch {
        updateHistory(null);
        setHistoryStorageError(true);
      }
    },
    [updateHistory],
  );
  const setHistoryEnabled = useCallback(
    (enabled: boolean) => {
      historyDisabledLocally.current = !enabled;
      if (enabled) {
        saveHistory([]);
        return;
      }
      updateHistory(null);
      try {
        localStorage.removeItem(recentToolsKey);
        setHistoryStorageError(false);
      } catch {
        // If only removal is blocked, overwrite the history with an off value.
        try {
          localStorage.setItem(recentToolsKey, "null");
          setHistoryStorageError(false);
        } catch {
          setHistoryStorageError(true);
        }
      }
    },
    [saveHistory, updateHistory],
  );
  const clearHistory = useCallback(() => {
    if (historyRef.current !== null) saveHistory([]);
  }, [saveHistory]);
  const recordRecent = useCallback(
    (id: string) => {
      if (historyRef.current === null) return;
      try {
        const saved = parseRecentTools(localStorage.getItem(recentToolsKey));
        if (saved === null) {
          updateHistory(null);
          return;
        }
        const next = addRecentTool(saved, id);
        if (next !== saved) saveHistory(next);
      } catch {
        updateHistory(null);
        setHistoryStorageError(true);
      }
    },
    [saveHistory, updateHistory],
  );
  const value = useMemo(
    () => ({
      favorites,
      recent: history ?? [],
      historyEnabled: history !== null,
      historyReady,
      historyStorageError,
      setHistoryEnabled,
      clearHistory,
      toggleFavorite,
      recordRecent,
    }),
    [
      favorites,
      history,
      historyReady,
      historyStorageError,
      setHistoryEnabled,
      clearHistory,
      toggleFavorite,
      recordRecent,
    ],
  );
  return (
    <PreferencesContext.Provider value={value}>
      {children}
    </PreferencesContext.Provider>
  );
}
export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <PreferencesProvider>{children}</PreferencesProvider>
    </ThemeProvider>
  );
}
export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value)
    throw new Error("usePreferences must be used inside AppProviders");
  return value;
}
