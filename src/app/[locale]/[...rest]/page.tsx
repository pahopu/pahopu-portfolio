import { notFound } from "next/navigation";

// Unmatched URLs under a locale land here so the themed [locale]/not-found.tsx renders
// inside the locale layout (theme provider, navbar, translations) instead of the bare default 404.
export default function CatchAll() {
  notFound();
}
