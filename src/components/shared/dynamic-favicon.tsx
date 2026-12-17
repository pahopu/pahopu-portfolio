"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

const FAVICONS = { light: "/favicon-light.svg", dark: "/favicon-dark.svg" } as const;

/* /favicon.svg already switches on the OS colour scheme, but the visitor can pick the opposite
   theme on the site. Point the SVG icon at the file for the theme actually shown. */
export const DynamicFavicon = () => {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    const href = resolvedTheme === "dark" ? FAVICONS.dark : FAVICONS.light;
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon'][type='image/svg+xml']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      document.head.appendChild(link);
    }
    link.href = href;
  }, [resolvedTheme]);

  return null;
};
