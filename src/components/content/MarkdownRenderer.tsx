import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { DosageTable } from "./DosageTable";

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="content-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          table: ({ children }) => <DosageTable>{children}</DosageTable>,
          th: ({ children }) => (
            <th className="whitespace-nowrap border-b border-slate-200 bg-slate-50 px-3 py-2 text-right font-semibold text-slate-700">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-slate-100 px-3 py-2 align-top">{children}</td>
          ),
          a: ({ children, href }) => (
            <a href={href} className="text-brand-700 underline hover:text-brand-800">
              {children}
            </a>
          ),
        }}
      >
        {content || "*אין עדיין תוכן בדף זה.*"}
      </ReactMarkdown>
    </div>
  );
}
