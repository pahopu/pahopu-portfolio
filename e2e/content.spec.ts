import { expect, test, type Page } from "@playwright/test";

const SITE = "https://pahopu-portfolio.vercel.app";

const LOCALES = [
  {
    locale: "en",
    name: "Pham Hoang Phuc",
    cv: { label: "Download CV", href: "/files/Pham_Hoang_Phuc_CV.pdf", file: "Pham_Hoang_Phuc_CV.pdf" },
    a11yGroup: "Accessibility & Quality",
  },
  {
    locale: "vi",
    name: "Phạm Hoàng Phúc",
    cv: { label: "Tải CV", href: "/files/Pham_Hoang_Phuc_CV_VI.pdf", file: "Pham_Hoang_Phuc_CV_VI.pdf" },
    a11yGroup: "Khả năng tiếp cận & chất lượng",
  },
] as const;

const EMAILJS = "https://api.emailjs.com/**";

async function stubEmailJs(page: Page) {
  const sent: string[] = [];
  await page.route(EMAILJS, async (route) => {
    sent.push(route.request().postData() ?? "");
    await route.fulfill({ status: 200, contentType: "text/plain", body: "OK" });
  });
  return sent;
}

async function fillForm(page: Page) {
  const form = page.locator("#contact form");
  await form.getByPlaceholder("Your name").fill("Test Person");
  await form.getByPlaceholder("you@email.com").fill("test@example.com");
  await form.locator("input").nth(3).fill("Hello"); // subject (after name, email, honeypot)
  await form.locator("textarea").fill("A real message");
  return form;
}

test.describe("skills", () => {
  for (const c of LOCALES) {
    test(`${c.locale}: core group first, new accessibility group, no dropped chips`, async ({ page }) => {
      await page.goto(`/${c.locale}`);
      const groups = page.getByTestId("skill-group");
      await expect(groups.first()).toHaveAttribute("data-group", "core");
      await expect(groups.first().locator("li")).toHaveCount(4);

      const a11y = page.locator('[data-group="a11y"]');
      await expect(a11y).toContainText(c.a11yGroup);
      const polly = c.locale === "vi" ? "Đọc to bằng Amazon Polly" : "Amazon Polly read-aloud";
      for (const chip of ["Android TalkBack", "iPhone VoiceOver", polly, "Vitest", "Playwright"]) {
        await expect(a11y.getByText(chip, { exact: true })).toBeVisible();
      }

      const chips = await page.locator("#skills li").count();
      expect(chips).toBeGreaterThanOrEqual(24);
      expect(chips).toBeLessThanOrEqual(29);

      for (const gone of ["Axios", "Framer Motion", "shadcn/ui", "Vercel"]) {
        await expect(page.locator("#skills").getByText(gone, { exact: true })).toHaveCount(0);
      }
      await expect(page.locator('[data-group="frontend"]').getByText("Next.js", { exact: true })).toBeVisible();
      // OpenCV/Keras only live in the small CS group
      await expect(page.locator('[data-group="cs"]').getByText("Keras", { exact: true })).toBeVisible();
    });
  }
});

test.describe("about", () => {
  test("stats lead with the ERP reach; GPA and badge sit in the education line", async ({ page }) => {
    await page.goto("/en");
    const about = page.locator("#about");
    await expect(about.getByText("2,700+", { exact: true })).toBeVisible();
    await expect(about.getByText("Employees using the ERP")).toBeVisible();
    await expect(about.getByText("GPA / 10.0", { exact: true })).toHaveCount(0);
    await expect(about.getByText("GPA 9.14 / 10.0")).toBeVisible();
    await expect(about.getByText("Top 8% Excellence")).toBeVisible();
    await expect(about).not.toContainText("code that scales");
  });
});

test.describe("structured data", () => {
  for (const c of LOCALES) {
    test(`${c.locale}: JSON-LD parses and describes the person and site`, async ({ page }) => {
      const violations: string[] = [];
      page.on("console", (m) => {
        if (/content security policy/i.test(m.text())) violations.push(m.text());
      });
      await page.goto(`/${c.locale}`);
      await page.waitForLoadState("networkidle");

      const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(raw).toHaveLength(1);
      expect(raw[0]).not.toContain("<");
      const data = JSON.parse(raw[0]);
      expect(data["@context"]).toBe("https://schema.org");
      const person = data["@graph"].find((n: { "@type": string }) => n["@type"] === "Person");
      const site = data["@graph"].find((n: { "@type": string }) => n["@type"] === "WebSite");
      expect(person).toMatchObject({
        name: c.name,
        jobTitle: "Front-End Developer",
        url: SITE,
        sameAs: ["https://github.com/pahopu", "https://www.linkedin.com/in/pahopu"],
      });
      expect(person.knowsAbout).toEqual(expect.arrayContaining(["Vue 3", "TypeScript", "Web accessibility"]));
      expect(site).toMatchObject({ inLanguage: c.locale, url: `${SITE}/${c.locale}` });
      expect(violations).toEqual([]);
    });
  }

  test("the CSP header allows the page and the JSON data block is inert", async ({ page }) => {
    const res = await page.goto("/en");
    expect(res?.headers()["content-security-policy"]).toContain("script-src 'self' 'unsafe-inline'");
    // JSON data blocks never execute, so a hostile "<" can't run: confirm no script ran from it
    expect(await page.evaluate(() => document.querySelector('script[type="application/ld+json"]')?.textContent?.includes("<"))).toBe(false);
  });
});

test.describe("contact", () => {
  for (const c of LOCALES) {
    test(`${c.locale}: Download CV in the contact column follows the locale`, async ({ page }) => {
      await page.goto(`/${c.locale}`);
      const link = page.locator("#contact").getByRole("link", { name: c.cv.label });
      await expect(link).toHaveAttribute("href", c.cv.href);
      await expect(link).toHaveAttribute("download", c.cv.file);
    });
  }

  test("shows the neutral talk line and location, never an availability claim", async ({ page }) => {
    await page.goto("/en");
    const contact = page.locator("#contact");
    await expect(contact.getByText("Happy to talk about Vue, accessibility and large front-end systems.")).toBeVisible();
    await expect(contact.getByText("Ho Chi Minh City (UTC+7)")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/open to work|available for hire/i);
  });

  test("honeypot is hidden from keyboard and assistive tech", async ({ page }) => {
    await page.goto("/en");
    const field = page.getByTestId("contact-website");
    await expect(field).toHaveAttribute("tabindex", "-1");
    await expect(field.locator("xpath=..")).toHaveAttribute("aria-hidden", "true");
  });

  test("a filled honeypot silently drops the submission", async ({ page }) => {
    const sent = await stubEmailJs(page);
    await page.clock.install();
    await page.goto("/en");
    const form = await fillForm(page);
    await page.clock.fastForward(3500); // clear the time check so only the honeypot is under test
    await page.getByTestId("contact-website").fill("https://spam.example");
    await form.getByRole("button", { name: /Send Message/ }).click();
    await expect(form.getByRole("button", { name: "Message Sent" })).toBeVisible();
    expect(sent).toHaveLength(0);
  });

  test("a submission faster than ~3 s is not sent and can be retried", async ({ page }) => {
    const sent = await stubEmailJs(page);
    await page.clock.install(); // deterministic time: no real waiting, no flakiness on slow machines
    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    await page.clock.pauseAt(new Date(Date.now() + 1000)); // freeze so a slow machine can't run past the 3 s window
    const form = await fillForm(page);
    await form.getByRole("button", { name: /Send Message/ }).click();
    await expect(form.getByText("Something went wrong")).toBeVisible();
    expect(sent).toHaveLength(0);

    await page.clock.fastForward(3500);
    await form.getByRole("button", { name: /Send Message/ }).click();
    await expect(form.getByRole("button", { name: "Message Sent" })).toBeVisible();
    expect(sent).toHaveLength(1);
    expect(sent[0]).not.toContain("website");
  });
});
