export function DosageTable({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full min-w-[480px] border-collapse text-right text-sm">
        {children}
      </table>
    </div>
  );
}
