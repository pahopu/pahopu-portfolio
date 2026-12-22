import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";
import path from "node:path";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// Inline styles are load-bearing here (Framer Motion + the hand-rolled star-particle
// effects set `style.cssText` directly), so style-src keeps 'unsafe-inline'. Next.js'
// App Router streaming payload also relies on inline <script> tags without a nonce
// wired up, so script-src does too — this CSP mainly blocks loading *external*
// script/style/frame sources, not inline execution. The only allowed frame source is the
// official Spotify embed behind the floating "picks" player (loaded on click).
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self' https://api.emailjs.com",
  "frame-src https://open.spotify.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://api.emailjs.com",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  async redirects() {
    // Old CV URLs, still linked from outside. Vercel names a download after the file, so the files carry the name.
    return [
      { source: "/files/resume.pdf", destination: "/files/Pham_Hoang_Phuc_CV.pdf", permanent: true },
      { source: "/files/resume-vi.pdf", destination: "/files/Pham_Hoang_Phuc_CV_VI.pdf", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: CSP },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // accelerometer/gyroscope stay unrestricted — used by the shake easter egg
          // and the hero's device-orientation parallax.
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
