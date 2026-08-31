import type { Metadata } from "next";
import "./globals.css";
import { getCategoriesTree } from "@/lib/content/categories";
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { LayoutShell } from "@/components/layout/LayoutShell";

export const metadata: Metadata = {
  title: "הנחיות קליניות",
  description: "אתר הנחיות קליניות פנים-ארגוני",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const tree = await getCategoriesTree();

  return (
    <html lang="he" dir="rtl">
      <body className="min-h-screen bg-slate-50 font-sans text-[16px] text-slate-900 antialiased">
        <EditModeProvider>
          <LayoutShell tree={tree}>{children}</LayoutShell>
        </EditModeProvider>
      </body>
    </html>
  );
}
