"use client";

import { useState } from "react";
import { useEditMode } from "./EditModeContext";

export function EditModeToggle() {
  const { isAuthenticated, isEditMode, login, logout, setEditMode, error, clearError } =
    useEditMode();
  const [showModal, setShowModal] = useState(false);
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleToggleClick() {
    if (isEditMode) {
      setEditMode(false);
      return;
    }
    if (isAuthenticated) {
      setEditMode(true);
      return;
    }
    clearError();
    setShowModal(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const ok = await login(password);
    setSubmitting(false);
    if (ok) {
      setShowModal(false);
      setPassword("");
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleToggleClick}
        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isEditMode
            ? "bg-brand-600 text-white hover:bg-brand-700"
            : "bg-white text-brand-700 ring-1 ring-inset ring-brand-300 hover:bg-brand-50"
        }`}
        aria-pressed={isEditMode}
      >
        {isEditMode ? "✓ מצב עריכה פעיל" : "מצב עריכה"}
      </button>

      {isAuthenticated && (
        <button
          type="button"
          onClick={() => logout()}
          className="hidden text-xs text-slate-400 hover:text-slate-600 sm:inline"
        >
          התנתקות ממצב עריכה
        </button>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            dir="rtl"
          >
            <h2 className="mb-4 text-lg font-bold text-slate-800">
              כניסה למצב עריכה
            </h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="password"
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="סיסמת עריכה"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
                >
                  ביטול
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
                >
                  {submitting ? "בודק..." : "כניסה"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
