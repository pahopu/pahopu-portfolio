"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

const SVG_ICONS = "link[rel~='icon'][type='image/svg+xml']";

/* /favicon.svg already switches on the OS colour scheme, but the visitor can pick the opposite
   theme on the site. Point every SVG icon link at the file for the theme actually shown. Next's
   metadata link can be (re)inserted after hydration or on navigation, so a head observer re-syncs. */
export const DynamicFavicon = () => {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    const href = resolvedTheme === "dark" ? "/favicon-dark.svg" : "/favicon-light.svg";

    const sync = () => {
      const links = document.querySelectorAll<HTMLLinkElement>(SVG_ICONS);
      if (links.length === 0) {
        const link = document.createElement("link");
        link.rel = "icon";
        link.type = "image/svg+xml";
        link.href = href;
        document.head.appendChild(link);
        return;
      }
      links.forEach((link) => {
        if (link.getAttribute("href") !== href) link.setAttribute("href", href);
      });
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, [resolvedTheme]);

  return null;
};
