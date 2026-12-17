import { describe, expect, it } from "vitest";
import { getEmbedUrl, getTrack, getTrackUrl } from "./spotify";

describe("spotify helpers", () => {
  it("maps each theme to its own EP track", () => {
    expect(getTrack("light")).toMatchObject({ id: "1h2fJJlJdUBmixEhxkYEJW", ep: "CONGBDAY" });
    expect(getTrack("dark")).toMatchObject({ id: "7MZgcR3LP4pXhgDEA3yXOt", ep: "CONGB812" });
  });

  it("only ever builds official open.spotify.com embed URLs", () => {
    expect(getEmbedUrl("light")).toBe("https://open.spotify.com/embed/track/1h2fJJlJdUBmixEhxkYEJW");
    expect(getEmbedUrl("dark")).toBe("https://open.spotify.com/embed/track/7MZgcR3LP4pXhgDEA3yXOt?theme=0");
  });

  it("never requests autoplay", () => {
    for (const theme of ["light", "dark"] as const) {
      expect(getEmbedUrl(theme)).not.toMatch(/autoplay/i);
    }
  });

  it("links the credit line to the public track page", () => {
    expect(getTrackUrl("dark")).toBe("https://open.spotify.com/track/7MZgcR3LP4pXhgDEA3yXOt");
  });
});
