"use client";

import Link from "next/link";
import { SearchBox } from "@/components/search/SearchBox";
import { EditModeToggle } from "@/components/editor/EditModeToggle";

export function Header({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="פתיחת תפריט ניווט"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M3 6h18M3 12h18M3 18h18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <Link href="/" className="flex items-center gap-2 whitespace-nowrap">
        <span className="text-xl font-bold text-brand-700">🩺 הנחיות קליניות</span>
      </Link>

      <div className="flex-1" />

      <div className="hidden md:block">
        <SearchBox />
      </div>

      <EditModeToggle />
    </header>
  );
}
