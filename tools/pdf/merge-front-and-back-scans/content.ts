import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Scan the stack with the fronts facing the scanner and save that as one PDF.",
    "Turn the whole stack over without sorting it, and scan the backs as a second PDF.",
    "Drop the first file under Front sides and the second under Back sides.",
    "Look at the pictures: each back should follow its front. If not, change the two options above them.",
    "Click empty backs to leave them out, then press Save two-sided PDF.",
  ],
  sections: [
    {
      heading: "Two-sided scans from a one-sided scanner",
      paragraphs: [
        "Many office machines and nearly all home printers with a sheet feeder read one side only. For a contract printed on both sides you end up with two files: pages 1, 3, 5, 7 and then the backs. Sorting forty of them by hand is an evening gone.",
        "This tool puts the two runs together like a zip. It takes a page from the first file, then its partner from the second, and shows you the result before anything is saved.",
      ],
    },
    {
      heading: "Why the backs come out in reverse",
      paragraphs: [
        "When you turn over a whole stack, the last sheet is on top. The scanner therefore reads the back of the last sheet first and the back of page 1 at the very end. That is so common that the option for it is switched on from the start.",
        "If you laid the sheets back into their first order before the second run, switch it off. If the backs stand on their heads, because the stack was turned over its short edge, choose Turn backs upside down.",
      ],
    },
    {
      heading: "When the numbers don't match",
      paragraphs: [
        "Both runs should have the same number of pages. If they don't, the feeder has probably pulled in two sheets at once or skipped one, and from that point on every pair is wrong. The tool warns you and still shows the pairs, so you can see where it starts.",
        "Scanning the missing sheet again is the safest cure. For a single misplaced page, save the file and move the page with [Reorder PDF Pages](/tools/reorder-pdf-pages). If many backs are empty, [Remove Blank Pages](/tools/remove-blank-pages) finds them for you.",
      ],
    },
  ],
  useCases: [
    "Filing two-sided contracts and bank letters scanned at home.",
    "Turning double-sided exam papers into one file for marking.",
    "Digitizing old records with a scanner that reads only one side.",
    "Repairing a scan whose odd and even pages were saved separately.",
  ],
  faq: [
    {
      question:
        "My scanner put fronts and backs into one file. Can I still use this?",
      answer:
        "Yes. Choose One file, fronts then backs. The first half is taken as the fronts and the second half as the backs.",
    },
    {
      question: "How do I combine odd and even pages of a PDF?",
      answer:
        "Put the file with the odd pages under Front sides and the one with the even pages under Back sides. Switch the reversed order off if the even pages run from 2 upward.",
    },
    {
      question: "Does the quality of my scans change?",
      answer:
        "No. Pages are copied as they are, and turning them upside down only changes a note in the file that says how to show them.",
    },
    {
      question: "Are the scans sent to a server?",
      answer:
        "No. Both files are opened and joined in your browser, which matters for papers such as contracts and medical letters.",
    },
  ],
});
