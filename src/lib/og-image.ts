export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/* Chat apps keep a picture by its address: raise `v` whenever the picture changes, or they go on showing the old one. */
export const ogImage = (locale: string, alt: string) => ({
  url: `/${locale}/opengraph-image?v=2`,
  ...OG_IMAGE_SIZE,
  type: "image/jpeg",
  alt,
});
