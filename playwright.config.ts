import { defineConfig, devices } from "@playwright/test";

// PORT lets parallel checkouts run the suite side by side without reusing each other's server.
const PORT = process.env.PORT ?? "3000";

export default defineConfig({
  testDir: "./e2e",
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
    command: process.env.CI ? "pnpm run start" : "pnpm run build && pnpm run start",
    url: `http://localhost:${PORT}`,
    // Dummy EmailJS ids so the contact form's send path is reachable (the network call is stubbed in the tests).
    env: {
      NEXT_PUBLIC_EMAILJS_SERVICE_ID: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "dummy",
      NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "dummy",
      NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "dummy",
      PORT,
    },
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
