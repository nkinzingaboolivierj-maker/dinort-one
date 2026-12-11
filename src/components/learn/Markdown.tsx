import { parseMarkdown, inline, type Block } from "@/lib/markdown";

/**
 * Renders authored lesson markdown with the DDL 2.0 type system.
 * Inline HTML is escaped inside `inline()`; only the block wrapper below is
 * produced by us, so a lesson body can never inject markup.
 */
export function Markdown({ source, className }: { source: string; className?: string }) {
  const blocks = parseMarkdown(source);
  return <div className={className}>{blocks.map((b, i) => render(b, i))}</div>;
}

function render(b: Block, i: number) {
  switch (b.type) {
    case "h": {
      const cls =
        b.level === 2
          ? "mt-9 mb-3 font-display text-[1.4rem] leading-snug text-heading first:mt-0"
          : b.level === 3
            ? "mt-7 mb-2.5 font-display text-[1.15rem] leading-snug text-heading first:mt-0"
            : "mt-6 mb-2 font-sans text-[13px] font-semibold uppercase tracking-[0.1em] text-muted first:mt-0";
      const Tag = b.level === 2 ? "h2" : b.level === 3 ? "h3" : "h4";
      return (
        <Tag key={i} className={cls} style={b.level === 2 ? { fontWeight: 480, letterSpacing: "-0.018em" } : undefined}>
          <span dangerouslySetInnerHTML={{ __html: inline(b.text) }} />
        </Tag>
      );
    }

    case "p":
      return (
        <p
          key={i}
          className="mb-4 max-w-[68ch] text-[14.5px] leading-[1.72] text-body"
          dangerouslySetInnerHTML={{ __html: inline(b.text) }}
        />
      );

    case "ul":
      return (
        <ul key={i} className="mb-5 max-w-[68ch] space-y-2">
          {b.items.map((it, j) => (
            <li key={j} className="relative pl-5 text-[14.5px] leading-[1.72] text-body">
              <span className="absolute left-0 top-[0.62em] h-1 w-1 rounded-full bg-accent" aria-hidden />
              <span dangerouslySetInnerHTML={{ __html: inline(it) }} />
            </li>
          ))}
        </ul>
      );

    case "ol":
      return (
        <ol key={i} className="mb-5 max-w-[68ch] space-y-2.5 counter-reset">
          {b.items.map((it, j) => (
            <li key={j} className="relative pl-7 text-[14.5px] leading-[1.72] text-body">
              <span className="absolute left-0 top-0 font-mono text-[11px] tabular text-muted">{String(j + 1).padStart(2, "0")}</span>
              <span dangerouslySetInnerHTML={{ __html: inline(it) }} />
            </li>
          ))}
        </ol>
      );

    case "code":
      return (
        <pre
          key={i}
          className="mb-5 overflow-x-auto rounded-md border border-line bg-line/30 p-4 font-mono text-[12px] leading-[1.65] text-heading"
        >
          <code>{b.lines.join("\n")}</code>
        </pre>
      );

    case "table":
      return (
        <div key={i} className="mb-5 overflow-x-auto rounded-md border border-line">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-line/40">
                {b.head.map((h, j) => (
                  <th key={j} className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    <span dangerouslySetInnerHTML={{ __html: inline(h) }} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, j) => (
                <tr key={j} className="border-t border-line">
                  {r.map((c, k) => (
                    <td key={k} className="px-3 py-2 text-[13px] leading-relaxed text-body">
                      <span dangerouslySetInnerHTML={{ __html: inline(c) }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "hr":
      return <hr key={i} className="my-8 border-0 border-t border-line" />;

    case "quote":
      return (
        <blockquote key={i} className="mb-5 max-w-[66ch] border-l-2 border-accent pl-4 text-[14.5px] italic leading-[1.7] text-body">
          <span dangerouslySetInnerHTML={{ __html: inline(`"${b.text}"`) }} />
        </blockquote>
      );
  }
}
