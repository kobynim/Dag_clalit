"use client";

import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { SearchBox } from "@/components/search/SearchBox";
import type { CategoriesTree } from "@/types/content";

export function LayoutShell({
  tree,
  children,
}: {
  tree: CategoriesTree;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col">
      <Header onMenuClick={() => setMobileOpen(true)} />

      <div className="border-b border-slate-200 bg-white p-3 md:hidden">
        <SearchBox />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside className="hidden w-72 shrink-0 border-l border-slate-200 bg-white lg:block">
          <div className="sticky top-[65px] max-h-[calc(100vh-65px)] overflow-y-auto">
            <Sidebar tree={tree} />
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div
              className="absolute inset-0 bg-slate-900/40"
              onClick={() => setMobileOpen(false)}
            />
            <div className="absolute inset-y-0 right-0 w-72 max-w-[85vw] overflow-y-auto bg-white shadow-xl" dir="rtl">
              <div className="flex items-center justify-between border-b border-slate-200 p-3">
                <span className="font-bold text-brand-700">ניווט</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                  aria-label="סגירת תפריט"
                >
                  ✕
                </button>
              </div>
              <Sidebar tree={tree} onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
