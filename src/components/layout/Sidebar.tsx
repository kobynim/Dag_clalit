"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { CategoriesTree } from "@/types/content";
import { useEditMode } from "@/components/editor/EditModeContext";
import { NewPageDialog } from "@/components/editor/NewPageDialog";

export function Sidebar({
  tree,
  onNavigate,
}: {
  tree: CategoriesTree;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { isEditMode } = useEditMode();
  const [showNewDialog, setShowNewDialog] = useState(false);

  return (
    <nav aria-label="ניווט ראשי" className="space-y-1 p-3">
      <Link
        href="/posts"
        onClick={onNavigate}
        className={`block rounded-lg px-3 py-2 text-sm font-medium ${
          pathname === "/posts"
            ? "bg-brand-100 text-brand-800"
            : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        📰 עדכונים ומאמרים
      </Link>

      <div className="pt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        קטגוריות
      </div>

      {tree.categories.map((category) => (
        <CategoryNode
          key={category.id}
          category={category}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}

      {isEditMode && (
        <button
          type="button"
          onClick={() => setShowNewDialog(true)}
          className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border border-dashed border-brand-300 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
        >
          + הוספת תוכן חדש
        </button>
      )}

      {showNewDialog && <NewPageDialog onClose={() => setShowNewDialog(false)} />}
    </nav>
  );
}

function CategoryNode({
  category,
  pathname,
  onNavigate,
}: {
  category: CategoriesTree["categories"][number];
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActiveBranch = pathname.startsWith(`/${category.slug}`);
  const [open, setOpen] = useState(isActiveBranch);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-right text-sm font-semibold text-slate-800 hover:bg-slate-100"
        aria-expanded={open}
      >
        <span>{category.title}</span>
        <span className={`transition-transform ${open ? "rotate-90" : ""}`}>‹</span>
      </button>
      {open && (
        <div className="mr-3 border-r border-slate-200 pr-2">
          {(category.pages ?? []).length > 0 && (
            <ul className="space-y-0.5 py-1">
              {(category.pages ?? []).map((page) => {
                const href = `/${category.slug}/${page.slug}`;
                const active = pathname === href;
                return (
                  <li key={page.slug}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      className={`block rounded-lg px-3 py-1.5 text-sm ${
                        active
                          ? "bg-brand-100 font-medium text-brand-800"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {page.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          {category.subcategories.map((sub) => {
            const subActive = pathname.startsWith(`/${category.slug}/${sub.slug}`);
            return (
              <SubcategoryNode
                key={sub.id}
                categorySlug={category.slug}
                sub={sub}
                pathname={pathname}
                onNavigate={onNavigate}
                defaultOpen={subActive}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function SubcategoryNode({
  categorySlug,
  sub,
  pathname,
  onNavigate,
  defaultOpen,
}: {
  categorySlug: string;
  sub: CategoriesTree["categories"][number]["subcategories"][number];
  pathname: string;
  onNavigate?: () => void;
  defaultOpen: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-right text-sm text-slate-600 hover:bg-slate-100"
        aria-expanded={open}
      >
        <span>{sub.title}</span>
        <span className={`transition-transform ${open ? "rotate-90" : ""}`}>‹</span>
      </button>
      {open && (
        <ul className="mr-3 space-y-0.5 border-r border-slate-100 pr-2">
          {sub.pages.map((page) => {
            const href = `/${categorySlug}/${sub.slug}/${page.slug}`;
            const active = pathname === href;
            return (
              <li key={page.slug}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  className={`block rounded-lg px-3 py-1.5 text-sm ${
                    active
                      ? "bg-brand-100 font-medium text-brand-800"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {page.title}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
