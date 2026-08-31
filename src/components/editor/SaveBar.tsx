"use client";

export function SaveBar({
  dirty,
  saving,
  error,
  savedMessage,
  onSave,
  onCancel,
  onShowHistory,
}: {
  dirty: boolean;
  saving: boolean;
  error: string | null;
  savedMessage: string | null;
  onSave: () => void;
  onCancel: () => void;
  onShowHistory: () => void;
}) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 mt-6 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:-mx-6 lg:-mx-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          {error ? (
            <span className="font-medium text-red-600">{error}</span>
          ) : dirty ? (
            <span className="font-medium text-amber-600">יש שינויים שלא נשמרו</span>
          ) : savedMessage ? (
            <span className="font-medium text-emerald-600">{savedMessage}</span>
          ) : (
            <span className="text-slate-400">במצב עריכה</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onShowHistory}
            className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
          >
            היסטוריית גרסאות
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={!dirty}
            className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            בטל שינויים
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving || !dirty}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? "שומר..." : "שמור"}
          </button>
        </div>
      </div>
    </div>
  );
}
