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

/* Below `sm` the table is laid out as one card per row, so nothing scrolls sideways. The table
   elements keep explicit ARIA roles because `display: block` strips their native table semantics in
   some browsers; the header row stays in the accessibility tree (visually hidden) and the visible
   per-cell labels are aria-hidden, so a screen reader hears each header once. */
function ArticleTable({ block, id }: { block: Extract<Block, { type: "table" }>; id: string }) {
  const captionId = `${id}-caption`;
  return (
    <div className="my-8 sm:overflow-hidden sm:rounded-xl sm:border sm:border-border sm:bg-card">
      <table
        role="table"
        aria-labelledby={captionId}
        className="block w-full border-collapse text-left text-[0.95rem] leading-snug sm:table"
      >
        <caption
          id={captionId}
          className="mb-3 block text-left text-sm font-bold text-muted-foreground sm:table-caption sm:mb-0 sm:px-4 sm:pb-2 sm:pt-4"
        >
          {block.caption}
        </caption>
        <thead role="rowgroup" className="sr-only sm:not-sr-only sm:table-header-group">
          <tr role="row" className="sm:table-row sm:border-b sm:border-border sm:bg-muted">
            {block.headers.map((header) => (
              <th key={header} role="columnheader" scope="col" className="px-4 py-3 font-bold text-foreground">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block sm:table-row-group">
          {block.rows.map((row, r) => (
            <tr
              key={r}
              role="row"
              className="mb-3 block rounded-xl border border-border bg-card p-4 align-top last:mb-0 sm:mb-0 sm:table-row sm:rounded-none sm:border-0 sm:border-b sm:border-border/70 sm:bg-transparent sm:p-0 sm:last:border-b-0"
            >
              {row.map((cell, col) =>
                col === 0 ? (
                  <th
                    key={col}
                    role="rowheader"
                    scope="row"
                    className="block text-base font-bold text-foreground sm:table-cell sm:whitespace-nowrap sm:px-4 sm:py-3 sm:text-[0.95rem]"
                  >
                    <InlineRuns content={cell} />
                  </th>
                ) : (
                  <td key={col} role="cell" className="mt-2 block sm:mt-0 sm:table-cell sm:px-4 sm:py-3">
                    <span aria-hidden className="block text-xs font-bold uppercase tracking-wide text-muted-foreground sm:hidden">
                      {block.headers[col]}
                    </span>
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

/* A list carries the data for screen readers (name then value); the bars are decoration. Each row
   stacks the name over its bar below `sm`. The highlighted row also differs by weight, not only colour. */
function ArticleChart({ block, id }: { block: Extract<Block, { type: "chart" }>; id: string }) {
  const min = Math.min(0, ...block.data.map((d) => d.value));
  const span = Math.max(0, ...block.data.map((d) => d.value)) - min;
  const percent = (value: number) => `${(value / span) * 100}%`;
  return (
    <figure aria-labelledby={`${id}-caption`} className="my-8 rounded-xl border border-border bg-card p-4 sm:p-5">
      <figcaption id={`${id}-caption`} className="mb-4 text-sm font-bold text-muted-foreground">
        {block.caption}
      </figcaption>
      <ul role="list" className="!m-0 !list-none space-y-3 !p-0">
        {block.data.map((d) => (
          <li
            key={d.label}
            data-highlight={d.highlight}
            className={cn(
              "grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 text-[0.95rem] leading-snug text-foreground sm:grid-cols-[13rem_1fr_3.5rem]",
              d.highlight && "font-extrabold",
            )}
          >
            <span>{d.label}</span>
            <span className="text-right tabular-nums sm:col-start-3 sm:row-start-1">{d.text}</span>
            <span aria-hidden className="relative col-span-2 block h-5 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              <span
                data-testid="chart-bar"
                className={cn(
                  "absolute inset-y-0 min-w-[2px] rounded-sm",
                  d.highlight ? "bg-primary-ink forced-colors:bg-[Highlight]" : "bg-muted-foreground/45 forced-colors:bg-[GrayText]",
                )}
                style={{ left: percent(Math.min(d.value, 0) - min), width: percent(Math.abs(d.value)) }}
              />
              <span className="absolute -inset-y-1 w-px bg-foreground/60" style={{ left: percent(-min) }} />
            </span>
          </li>
        ))}
      </ul>
      <p className="!mb-0 !mt-4 text-sm text-muted-foreground">{block.note}</p>
    </figure>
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
          case "chart":
            return <ArticleChart key={index} block={block} id={`${id}-chart-${index}`} />;
          case "table":
            return <ArticleTable key={index} block={block} id={`${id}-table-${index}`} />;
        }
      })}
    </>
  );
}
