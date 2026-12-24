import config from "../playwright.config";

/* The site defaults to CONGB812 whatever the OS says, so a test that wants a given theme starts as a
   visitor who saved that choice. It only seeds the context: later toggles are kept as usual. */
export const savedTheme = (theme: "light" | "dark") => ({
  storageState: {
    cookies: [],
    origins: [{ origin: config.use!.baseURL!, localStorage: [{ name: "theme", value: theme }] }],
  },
});
