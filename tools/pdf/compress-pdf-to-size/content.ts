import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF that is too large onto the box.",
    "Type the limit you were given, or press one of the common ones, such as 200 KB.",
    "Press Make it fit. The tool tries several settings and keeps a good one that fits.",
    "Compare the pages with your original, above all signatures and small print.",
    "If the limit is still out of reach, allow pages as pictures and try once more.",
    "Press Download PDF and upload the file where it is needed.",
  ],
  sections: [
    {
      heading: "For forms that say “maximum 200 KB”",
      paragraphs: [
        "Exam boards, job portals, visa forms and banks set limits that have little to do with how scanners and phones work. One photographed certificate can be 4 MB while the form takes 200 KB. Usual compressors offer low, medium and high, so you try, look at the size and try again.",
        "Here you give the number and the tool does the trying. It has some twenty combinations of sharpness and picture quality to choose from, closes in on the best one that stays below your limit (in files with many pictures it judges by a part of them), and measures the finished file before it says that it fits.",
      ],
    },
    {
      heading: "What it does to reach the limit",
      paragraphs: [
        "First it only tidies the file up. If that is enough, no picture is touched. Otherwise pictures lose dots they don't need at the size they are shown, and then some quality. Text that is real text stays sharp and can still be searched.",
        "The last step is to turn whole pages into pictures. It can get below a limit that nothing else reaches, for instance when large fonts take the space, but afterwards the text can't be selected. That is why you have to switch it on yourself. For papers without important colors, add gray, which leaves more room for sharpness.",
      ],
    },
    {
      heading: "If the result is hard to read",
      paragraphs: [
        "A limit is shared by all pages, so ten pages in 200 KB leaves 20 KB for each, which is very little for a scan. Leaving out pages nobody asked for with [Delete PDF Pages](/tools/delete-pdf-pages) does more for legibility than any setting.",
        "Many forms accept several files. Then [Split PDF](/tools/split-pdf) can cut the document into parts that stay below the limit without losing any quality.",
      ],
    },
  ],
  useCases: [
    "Applicants whose marksheet has to be below 100 or 200 KB.",
    "Job seekers with a portfolio and a portal that stops at 2 MB.",
    "Anyone filing papers on a government or bank website.",
    "Office staff who send scans through a mail server with a strict limit.",
  ],
  faq: [
    {
      question: "How do I compress a PDF to 100 KB?",
      answer:
        "Open the file, press 100 KB and then Make it fit. One or two scanned pages usually manage it. With many pages, leave some out or allow pages as pictures.",
    },
    {
      question: "Does 100 KB mean 100,000 or 102,400 bytes?",
      answer:
        "Both are in use. The tool counts 1 KB as 1000 bytes, which is the stricter one, so the file passes either way. Your computer may show a slightly smaller number for the same file.",
    },
    {
      question: "Why is the result well below my limit?",
      answer:
        "Settings move in steps, and the next better one would have gone over. If your original was already smaller than the limit, nothing had to be done to its pictures.",
    },
    {
      question: "What if the limit can't be reached?",
      answer:
        "The tool tells you the smallest size it got to and still lets you save that file. Allowing pages as pictures, choosing gray or leaving out pages gets you further.",
    },
    {
      question: "Are my certificates and ID papers uploaded?",
      answer:
        "No. The file is opened, changed and measured in your browser. It only leaves your device when you send it to the form yourself.",
    },
  ],
});
