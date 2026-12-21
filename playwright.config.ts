import { defineConfig, devices } from "@playwright/test";

// E2E_DRAFTS=1 runs only e2e/writing-drafts.spec.ts against a build made with NEXT_PUBLIC_SHOW_DRAFTS=1
// (the flag is inlined at build time, so it needs its own build). Every other spec runs against the normal build.
const DRAFTS = process.env.E2E_DRAFTS === "1";

// PORT lets parallel checkouts run the suite side by side without reusing each other's server.
const PORT = process.env.PORT ?? (DRAFTS ? "3100" : "3000");

export default defineConfig({
  testDir: "./e2e",
  testMatch: DRAFTS ? /writing-drafts\.spec\.ts$/ : undefined,
  testIgnore: DRAFTS ? undefined : /writing-drafts\.spec\.ts$/,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "dot" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: {
    // In CI, `pnpm run build` already ran as a separate step — just start it.
    command: process.env.CI && !DRAFTS ? "pnpm run start" : "pnpm run build && pnpm run start",
    url: `http://localhost:${PORT}`,
    // Dummy EmailJS ids so the contact form's send path is reachable (the network call is stubbed in the tests).
    env: {
      NEXT_PUBLIC_EMAILJS_SERVICE_ID: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "dummy",
      NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "dummy",
      NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "dummy",
      // A draft article that only exists in e2e builds, to test the draft gating (see src/content/writing)
      NEXT_PUBLIC_E2E_DRAFT_FIXTURE: "1",
      ...(DRAFTS ? { NEXT_PUBLIC_SHOW_DRAFTS: "1" } : {}),
      PORT,
    },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
