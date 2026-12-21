"use client";

import { createContext, useContext, type ReactNode } from "react";

const PublishedWritingContext = createContext<readonly string[]>([]);

/** Gives client components the slugs of published articles without bundling the article text. */
export const PublishedWritingProvider = ({ slugs, children }: { slugs: readonly string[]; children: ReactNode }) => (
  <PublishedWritingContext.Provider value={slugs}>{children}</PublishedWritingContext.Provider>
);

export const useIsArticlePublished = (slug: string | undefined) => {
  const slugs = useContext(PublishedWritingContext);
  return slug !== undefined && slugs.includes(slug);
};
