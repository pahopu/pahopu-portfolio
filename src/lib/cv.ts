// One photo-free CV per language. Files live in /public/files.
export const CV_FILES = {
  en: { href: "/files/resume.pdf", fileName: "Pham_Hoang_Phuc_CV.pdf" },
  vi: { href: "/files/resume-vi.pdf", fileName: "Pham_Hoang_Phuc_CV_VI.pdf" },
} as const;

export const getCv = (locale: string) => (locale === "vi" ? CV_FILES.vi : CV_FILES.en);
