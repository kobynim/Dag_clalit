"use client";

import { useEffect, useState } from "react";

interface BackupEntry {
  name: string;
  createdAt: string;
}

export function VersionHistory({
  historyUrl,
  onClose,
  onRestored,
}: {
  historyUrl: string;
  onClose: () => void;
  onRestored: () => void;
}) {
  const [entries, setEntries] = useState<BackupEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(historyUrl)
      .then((res) => res.json())
      .then((data) => setEntries(data.history ?? []))
      .catch(() => setError("שגיאה בטעינת היסטוריית הגרסאות"))
      .finally(() => setLoading(false));
  }, [historyUrl]);

  async function handleRestore(name: string) {
    if (!window.confirm("לשחזר את הגרסה הזו? הגרסה הנוכחית תישמר כגיבוי.")) {
      return;
    }
    setRestoring(name);
    setError(null);
    try {
      const res = await fetch(historyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ backupName: name }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "שגיאה בשחזור הגרסה");
      }
      onRestored();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה בשחזור הגרסה");
    } finally {
      setRestoring(null);
    }
  }

  function formatTimestamp(name: string): string {
    const match = name.match(/\.md\.(.+?)(\.deleted)?\.bak$/);
    if (!match) return name;
    const [datePart, timePart] = match[1].split("T");
    if (!timePart) return match[1];
    const [h, m, s, msZ] = timePart.split("-");
    const date = new Date(`${datePart}T${h}:${m}:${s}.${msZ}`);
    return isNaN(date.getTime()) ? match[1] : date.toLocaleString("he-IL");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">היסטוריית גרסאות</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            ✕
          </button>
        </div>

        {loading && <p className="text-sm text-slate-500">טוען...</p>}
        {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
        {!loading && entries.length === 0 && (
          <p className="text-sm text-slate-500">אין עדיין גרסאות קודמות שמורות לדף זה.</p>
        )}

        <ul className="space-y-2">
          {entries.map((entry) => (
            <li
              key={entry.name}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2"
            >
              <span className="text-sm text-slate-700">{formatTimestamp(entry.name)}</span>
              <button
                onClick={() => handleRestore(entry.name)}
                disabled={restoring === entry.name}
                className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-100 disabled:opacity-50"
              >
                {restoring === entry.name ? "משחזר..." : "שחזר גרסה זו"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
