"use client";

import { useEffect, useRef } from "react";
import { Toolbar } from "./Toolbar";

export function EditableBlock({
  html,
  onChange,
}: {
  html: string;
  onChange: (html: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const didInit = useRef(false);

  useEffect(() => {
    if (ref.current && !didInit.current) {
      ref.current.innerHTML = html || "<p><br></p>";
      didInit.current = true;
    }
  }, [html]);

  function runCommand(command: string, value?: string) {
    ref.current?.focus();
    document.execCommand(command, false, value);
    if (ref.current) onChange(ref.current.innerHTML);
  }

  return (
    <div>
      <Toolbar onCommand={runCommand} />
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        dir="rtl"
        onInput={() => ref.current && onChange(ref.current.innerHTML)}
        className="content-prose min-h-[300px] rounded-lg border border-dashed border-brand-300 bg-white p-4 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-400"
      />
    </div>
  );
}
