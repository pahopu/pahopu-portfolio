// Official Spotify embeds only — no audio files are bundled with the site.
// Light theme (CONGBDAY) plays a CONGBDAY EP track, dark theme (CONGB812) a CONGB812 EP track.

export type ThemeKey = "light" | "dark";

export type Track = {
  id: string;
  title: string;
  artist: string;
  ep: string;
};

export const TRACKS: Record<ThemeKey, Track> = {
  // CONGBDAY EP — Spotify album 6GJV5HSWrRhiM6TLg5dqhn
  light: { id: "1h2fJJlJdUBmixEhxkYEJW", title: "Nhớ Em 8 Lần", artist: "CONGB, Mason Nguyen & TEZ", ep: "CONGBDAY" },
  // CONGB812 EP — Spotify album 0H8OVwq9RHmjVFrXHZEJ1g
  dark: { id: "7MZgcR3LP4pXhgDEA3yXOt", title: "mặt trăng và hoa hướng dương", artist: "CONGB", ep: "CONGB812" },
};

export const getTrack = (theme: ThemeKey): Track => TRACKS[theme];

/** Embed URL for the iframe. No autoplay parameter is ever added. */
export const getEmbedUrl = (theme: ThemeKey): string =>
  `https://open.spotify.com/embed/track/${TRACKS[theme].id}${theme === "dark" ? "?theme=0" : ""}`;

export const getTrackUrl = (theme: ThemeKey): string =>
  `https://open.spotify.com/track/${TRACKS[theme].id}`;
