"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { marked } from "marked";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";
import { useEditMode } from "@/components/editor/EditModeContext";
import { EditableBlock } from "@/components/editor/EditableBlock";
import { SaveBar } from "@/components/editor/SaveBar";
import { VersionHistory } from "@/components/editor/VersionHistory";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { LastUpdated } from "./LastUpdated";

const turndownService = new TurndownService({
  headingStyle: "atx",
  bulletListMarker: "-",
});
turndownService.use(gfm);

export function ContentEditorView({
  apiBase,
  historyUrl,
  initialTitle,
  initialContent,
  initialUpdatedAt,
}: {
  apiBase: string;
  historyUrl: string;
  initialTitle: string;
  initialContent: string;
  initialUpdatedAt: string;
}) {
  const router = useRouter();
  const { isEditMode } = useEditMode();

  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [updatedAt, setUpdatedAt] = useState(initialUpdatedAt);
  const [editHtml, setEditHtml] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const originalHtmlRef = useRef<string>("");
  const originalTitleRef = useRef<string>(initialTitle);

  useEffect(() => {
    if (isEditMode && editHtml === null) {
      const html = marked.parse(content || "") as string;
      originalHtmlRef.current = html;
      originalTitleRef.current = title;
      setEditHtml(html);
    }
    if (!isEditMode) {
      setEditHtml(null);
      setDirty(false);
      setError(null);
      setSavedMessage(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode]);

  function handleContentChange(html: string) {
    setEditHtml(html);
    setSavedMessage(null);
    setDirty(html !== originalHtmlRef.current || title !== originalTitleRef.current);
  }

  function handleTitleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setTitle(e.target.value);
    setSavedMessage(null);
    setDirty(true);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const markdown = editHtml !== null ? turndownService.turndown(editHtml) : content;
      const res = await fetch(apiBase, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: markdown, title }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "שגיאה בשמירה");

      setContent(data.content);
      setUpdatedAt(data.frontmatter.updatedAt);
      originalHtmlRef.current = editHtml ?? "";
      originalTitleRef.current = title;
      setDirty(false);
      setSavedMessage("נשמר בהצלחה");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה לא צפויה בשמירה");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setTitle(originalTitleRef.current);
    setEditHtml(originalHtmlRef.current);
    setDirty(false);
    setError(null);
  }

  return (
    <div>
      {isEditMode ? (
        <input
          value={title}
          onChange={handleTitleChange}
          className="mb-2 w-full rounded-lg border border-dashed border-brand-300 px-3 py-2 text-2xl font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-400 sm:text-3xl"
        />
      ) : (
        <h1 className="mb-2 text-2xl font-bold text-slate-800 sm:text-3xl">{title}</h1>
      )}
      <LastUpdated isoDate={updatedAt} />

      {isEditMode && editHtml !== null ? (
        <EditableBlock html={editHtml} onChange={handleContentChange} />
      ) : (
        <MarkdownRenderer content={content} />
      )}

      {isEditMode && (
        <SaveBar
          dirty={dirty}
          saving={saving}
          error={error}
          savedMessage={savedMessage}
          onSave={handleSave}
          onCancel={handleCancel}
          onShowHistory={() => setShowHistory(true)}
        />
      )}

      {showHistory && (
        <VersionHistory
          historyUrl={historyUrl}
          onClose={() => setShowHistory(false)}
          onRestored={() => router.refresh()}
        />
      )}
    </div>
  );
}
