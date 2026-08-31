export function LastUpdated({ isoDate }: { isoDate: string }) {
  const date = new Date(isoDate);
  const formatted = isNaN(date.getTime())
    ? isoDate
    : date.toLocaleString("he-IL", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

  return (
    <p className="mb-4 text-sm text-slate-400">
      עודכן לאחרונה: <time dateTime={isoDate}>{formatted}</time>
    </p>
  );
}
