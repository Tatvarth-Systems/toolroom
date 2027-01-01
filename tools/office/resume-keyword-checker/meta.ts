import { ScanSearch } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "resume-keyword-checker",
  name: "Resume Keyword Checker",
  seoTitle: "Resume Keyword Checker: Compare Your CV With a Job Ad",
  description:
    "Paste a job ad and open your resume to see which skills it doesn't mention. Also shows if software can read the file. No made-up score, nothing uploaded.",
  tagline: "See which skills from a job ad your resume leaves out.",
  category: "office",
  group: "career",
  audiences: ["job-seekers"],
  keywords: [
    "resume keyword checker",
    "ats resume checker",
    "match resume to job description",
    "resume scanner",
    "cv keyword finder",
    "job description keywords",
    "ats friendly resume check",
  ],
  icon: ScanSearch,
  related: [
    "resume-builder",
    "word-frequency-counter",
    "pdf-to-text",
    "readability-checker",
  ],
  addedAt: "2026-12-28",
  updatedAt: "2026-12-30",
  status: "beta",
});
