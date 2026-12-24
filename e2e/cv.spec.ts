import { expect, test, type Page } from "@playwright/test";

const CASES = [
  { locale: "en", label: "Download CV", href: "/files/Pham_Hoang_Phuc_CV.pdf", file: "Pham_Hoang_Phuc_CV.pdf" },
  { locale: "vi", label: "Tải CV", href: "/files/Pham_Hoang_Phuc_CV_VI.pdf", file: "Pham_Hoang_Phuc_CV_VI.pdf" },
] as const;

async function expectPdf(page: Page, href: string) {
  const res = await page.request.get(href);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("pdf");
  expect((await res.body()).subarray(0, 5).toString()).toBe("%PDF-");
}

for (const c of CASES) {
  test.describe(`CV download (${c.locale})`, () => {
    test("desktop navbar links to the CV for this language", async ({ page }) => {
      await page.goto(`/${c.locale}`);
      const link = page.getByRole("banner").getByRole("link", { name: c.label });
      await expect(link).toHaveAttribute("href", c.href);
      await expect(link).toHaveAttribute("download", c.file);
      await expectPdf(page, c.href);
    });

    test.describe("mobile", () => {
      test.use({ viewport: { width: 390, height: 844 } });

      test("hero button and menu sheet link to the same CV", async ({ page }) => {
        await page.goto(`/${c.locale}`);
        const hero = page.locator("#home").getByRole("link", { name: c.label });
        await expect(hero).toHaveAttribute("href", c.href);
        await expect(hero).toHaveAttribute("download", c.file);

        await page.getByRole("button", { name: /^(Open menu|Mở menu)$/ }).click();
        const sheet = page.getByRole("dialog").getByRole("link", { name: c.label });
        await expect(sheet).toHaveAttribute("href", c.href);
        await expect(sheet).toHaveAttribute("download", c.file);
      });
    });
  });
}

test("no CV link on the page points at the other language's file", async ({ page }) => {
  for (const c of CASES) {
    const other = CASES.find((o) => o !== c)!;
    await page.goto(`/${c.locale}`);
    await expect(page.locator(`a[href="${other.href}"]`)).toHaveCount(0);
  }
});

test("old CV URLs redirect permanently to the new files", async ({ page }) => {
  for (const [old, c] of [["/files/resume.pdf", CASES[0]], ["/files/resume-vi.pdf", CASES[1]]] as const) {
    const res = await page.request.get(old, { maxRedirects: 0 });
    expect(res.status()).toBe(308);
    expect(res.headers()["location"]).toBe(c.href);
  }
});
