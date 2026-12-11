import { parseMarkdown, inline } from "@/lib/markdown";

/**
 * Book prose. Same markdown engine as lessons so the reading experience is
 * identical, but set at a book measure — slightly larger type, wider leading,
 * and a serif treatment for pull quotes.
 */
export function BookProse({ text }: { text: string }) {
  const blocks = parseMarkdown(text);
  return (
    <div className="mt-2 max-w-[68ch] space-y-4">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "h":
            return (
              <h4 key={i} className="pt-1 font-display text-[1.1rem] leading-snug text-heading" style={{ fontWeight: 500 }}>
                <span dangerouslySetInnerHTML={{ __html: inline(b.text) }} />
              </h4>
            );
          case "p":
            return (
              <p key={i} className="text-[15px] leading-[1.75] text-body">
                <span dangerouslySetInnerHTML={{ __html: inline(b.text) }} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-1.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2.5 text-[14.5px] leading-[1.7] text-body">
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-accent" aria-hidden />
                    <span><span dangerouslySetInnerHTML={{ __html: inline(it) }} /></span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-1.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-2.5 text-[14.5px] leading-[1.7] text-body">
                    <span className="mt-0.5 shrink-0 font-mono text-[10px] tabular text-muted">{j + 1}</span>
                    <span><span dangerouslySetInnerHTML={{ __html: inline(it) }} /></span>
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote key={i} className="border-l-2 border-accent pl-4 font-display text-[1.05rem] italic leading-relaxed text-heading">
                <span dangerouslySetInnerHTML={{ __html: inline(b.text) }} />
              </blockquote>
            );
          case "code":
            return (
              <pre key={i} className="overflow-x-auto rounded-md border border-line bg-line/30 p-3.5 font-mono text-[12px] leading-relaxed text-heading">
                <code>{b.lines.join("\n")}</code>
              </pre>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-md border border-line">
                <table className="w-full text-[12.5px]">
                  <thead className="bg-line/40 text-left">
                    <tr>{b.head.map((h, j) => <th key={j} className="px-3 py-2 font-medium text-heading"><span dangerouslySetInnerHTML={{ __html: inline(h) }} /></th>)}</tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {b.rows.map((r, j) => (
                      <tr key={j}>{r.map((c, k) => <td key={k} className="px-3 py-2 text-body"><span dangerouslySetInnerHTML={{ __html: inline(c) }} /></td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "hr":
            return <hr key={i} className="border-line" />;
          default:
            return null;
        }
      })}
    </div>
  );
}
