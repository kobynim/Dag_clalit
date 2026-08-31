"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { CategoriesTree } from "@/types/content";

type Mode = "page" | "category" | "subcategory";

export function NewPageDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("page");
  const [tree, setTree] = useState<CategoriesTree>({ categories: [] });
  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [subcategorySlug, setSubcategorySlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data: CategoriesTree) => {
        setTree(data);
        if (data.categories[0]) setCategorySlug(data.categories[0].slug);
      })
      .catch(() => null);
  }, []);

  const selectedCategory = tree.categories.find((c) => c.slug === categorySlug);

  useEffect(() => {
    if (selectedCategory?.subcategories[0]) {
      setSubcategorySlug(selectedCategory.subcategories[0].slug);
    } else {
      setSubcategorySlug("");
    }
  }, [categorySlug, selectedCategory]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("יש למלא כותרת");
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      if (mode === "category") {
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "category", title }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
      } else if (mode === "subcategory") {
        if (!categorySlug) throw new Error("יש לבחור קטגוריית אב");
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: "subcategory", title, categorySlug }),
        });
        if (!res.ok) throw new Error((await res.json()).error);
      } else {
        if (!categorySlug) {
          throw new Error("יש לבחור קטגוריה");
        }
        const res = await fetch("/api/pages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, category: categorySlug, subcategory: subcategorySlug }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        const pathSuffix = subcategorySlug
          ? `${subcategorySlug}/${data.frontmatter.slug}`
          : data.frontmatter.slug;
        router.push(`/${categorySlug}/${pathSuffix}`);
      }
      router.refresh();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה ביצירה");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        dir="rtl"
      >
        <h2 className="mb-4 text-lg font-bold text-slate-800">הוספת תוכן חדש</h2>

        <div className="mb-4 flex gap-2 rounded-lg bg-slate-100 p-1 text-sm">
          {(
            [
              { key: "page", label: "דף הנחיה" },
              { key: "subcategory", label: "תת-קטגוריה" },
              { key: "category", label: "קטגוריה" },
            ] as { key: Mode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMode(tab.key)}
              className={`flex-1 rounded-md px-2 py-1.5 font-medium ${
                mode === tab.key ? "bg-white text-brand-700 shadow-sm" : "text-slate-500"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {(mode === "page" || mode === "subcategory") && (
            <div>
              <label className="mb-1 block text-sm text-slate-600">קטגוריה</label>
              <select
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base"
              >
                {tree.categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === "page" && (
            <div>
              <label className="mb-1 block text-sm text-slate-600">תת-קטגוריה</label>
              <select
                value={subcategorySlug}
                onChange={(e) => setSubcategorySlug(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base"
              >
                <option value="">(ללא תת-קטגוריה)</option>
                {selectedCategory?.subcategories.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm text-slate-600">כותרת</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder="לדוגמה: דלקת ריאות נרכשת בקהילה"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100">
              ביטול
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {submitting ? "יוצר..." : "יצירה"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
