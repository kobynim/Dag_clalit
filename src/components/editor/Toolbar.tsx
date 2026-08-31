"use client";

const TABLE_HTML =
  "<table><thead><tr><th>עמודה 1</th><th>עמודה 2</th></tr></thead>" +
  "<tbody><tr><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p><br></p>";

interface ToolbarProps {
  onCommand: (command: string, value?: string) => void;
}

function ToolbarButton({
  label,
  title,
  onClick,
  className = "",
}: {
  label: string;
  title?: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      title={title || label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`rounded-md px-2.5 py-1.5 text-sm text-slate-700 hover:bg-brand-50 hover:text-brand-700 ${className}`}
    >
      {label}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 w-px self-stretch bg-slate-200" />;
}

export function Toolbar({ onCommand }: ToolbarProps) {
  return (
    <div
      className="sticky top-[65px] z-20 mb-2 flex flex-wrap items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-1.5 shadow-sm"
      dir="rtl"
    >
      <ToolbarButton label="B" title="מודגש" className="font-bold" onClick={() => onCommand("bold")} />
      <ToolbarButton label="I" title="נטוי" className="italic" onClick={() => onCommand("italic")} />
      <ToolbarButton label="U" title="קו תחתון" className="underline" onClick={() => onCommand("underline")} />
      <Divider />
      <ToolbarButton label="כותרת 2" onClick={() => onCommand("formatBlock", "H2")} />
      <ToolbarButton label="כותרת 3" onClick={() => onCommand("formatBlock", "H3")} />
      <ToolbarButton label="פסקה" onClick={() => onCommand("formatBlock", "P")} />
      <Divider />
      <ToolbarButton label="• רשימה" onClick={() => onCommand("insertUnorderedList")} />
      <ToolbarButton label="1. רשימה" onClick={() => onCommand("insertOrderedList")} />
      <Divider />
      <ToolbarButton
        label="קישור"
        onClick={() => {
          const url = window.prompt("כתובת הקישור:");
          if (url) onCommand("createLink", url);
        }}
      />
      <ToolbarButton label="טבלה" onClick={() => onCommand("insertHTML", TABLE_HTML)} />
      <Divider />
      <ToolbarButton label="↩ בטל" onClick={() => onCommand("undo")} />
    </div>
  );
}
