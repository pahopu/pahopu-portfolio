import { headingId, type Block, type Inline } from "@/content/writing";
import { cn } from "@/lib/utils";
import { Fragment } from "react";

export function InlineRuns({ content }: { content: Inline[] }) {
  return (
    <>
      {content.map((run, index) => {
        if (typeof run === "string") return <Fragment key={index}>{run}</Fragment>;
        let node: React.ReactNode = run.text;
        if (run.code) {
          node = (
            <code className="rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground">
              {node}
            </code>
          );
        }
        if (run.italic) node = <em>{node}</em>;
        if (run.bold) node = <strong className="font-bold">{node}</strong>;
        return <Fragment key={index}>{node}</Fragment>;
      })}
    </>
  );
}

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function ArticleTable({ block, id }: { block: Extract<Block, { type: "table" }>; id: string }) {
  const captionId = `${id}-caption`;
  return (
    // A wide table scrolls inside this region instead of the page; the region is focusable
    // and named so keyboard and screen-reader users can reach and scroll it.
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className={cn("my-8 overflow-x-auto rounded-xl border border-border bg-card", focusRing)}
    >
      <table className="w-full min-w-[34rem] border-collapse text-left text-[0.95rem] leading-snug">
        <caption id={captionId} className="px-4 pb-2 pt-4 text-left text-sm font-bold text-muted-foreground">
          {block.caption}
        </caption>
        <thead>
          <tr className="border-b border-border bg-muted">
            {block.headers.map((header) => (
              <th key={header} scope="col" className="px-4 py-3 font-bold text-foreground">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row, r) => (
            <tr key={r} className="border-b border-border/70 last:border-0 align-top">
              {row.map((cell, col) =>
                col === 0 ? (
                  <th key={col} scope="row" className="whitespace-nowrap px-4 py-3 font-bold text-foreground">
                    <InlineRuns content={cell} />
                  </th>
                ) : (
                  <td key={col} className="px-4 py-3">
                    <InlineRuns content={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ArticleBody({ blocks, id }: { blocks: Block[]; id: string }) {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 2 ? "h2" : "h3";
            return (
              <Tag
                key={index}
                id={headingId(block.text)}
                className={cn(
                  "scroll-mt-24 font-bold text-foreground [font-kerning:none]",
                  block.level === 2 ? "mb-4 mt-14 text-2xl md:text-[1.75rem] leading-snug" : "mb-3 mt-10 text-xl",
                )}
              >
                {block.text}
              </Tag>
            );
          }
          case "paragraph":
            return (
              <p key={index} className="my-5">
                <InlineRuns content={block.content} />
              </p>
            );
          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={index}
                className={cn(
                  "my-5 space-y-2 pl-6 marker:font-bold marker:text-primary-ink",
                  block.ordered ? "list-decimal" : "list-disc",
                )}
              >
                {block.items.map((item, i) => (
                  <li key={i} className="pl-1">
                    <InlineRuns content={item} />
                  </li>
                ))}
              </Tag>
            );
          }
          case "table":
            return <ArticleTable key={index} block={block} id={`${id}-table-${index}`} />;
        }
      })}
    </>
  );
}
