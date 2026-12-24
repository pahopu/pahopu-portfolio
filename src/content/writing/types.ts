/** A run of inline text. A bare string is plain text. */
export type Run = { text: string; bold?: true; italic?: true; code?: true };
export type Inline = string | Run;

export type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; content: Inline[] }
  | { type: "list"; ordered?: true; items: Inline[][] }
  | { type: "table"; caption: string; headers: string[]; rows: Inline[][][] }
  /** Horizontal bars around zero; `text` is the value as printed. */
  | { type: "chart"; caption: string; note: string; data: { label: string; value: number; text: string; highlight?: true }[] };

export type Article = {
  slug: string;
  title: string;
  description: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  language: "en";
  /** Drafts are hidden everywhere in production. Flip to true to publish. */
  published: boolean;
  blocks: Block[];
};

export const b = (text: string): Run => ({ text, bold: true });
export const i = (text: string): Run => ({ text, italic: true });
export const c = (text: string): Run => ({ text, code: true });
