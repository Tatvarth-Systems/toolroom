import { FileUser } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "resume-builder",
  name: "Resume Builder",
  seoTitle: "Free Resume Builder: PDF and Word, No Sign-up",
  description:
    "Write a resume and save it as PDF or Word with real, selectable text. Three plain designs, checks for gaps and missing facts. No account and no watermark.",
  tagline: "Write a resume and save it as PDF or Word.",
  category: "office",
  group: "career",
  audiences: ["job-seekers", "students"],
  keywords: [
    "resume builder",
    "free resume maker",
    "cv maker",
    "resume format for freshers",
    "resume builder without sign up",
    "resume in word format",
    "biodata maker for job",
    "simple resume template",
  ],
  icon: FileUser,
  related: [
    "resume-keyword-checker",
    "in-hand-salary-calculator",
    "offer-letter-generator",
    "compress-pdf-to-size",
    "typing-test",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "stable",
});
