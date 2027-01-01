import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop all your PDFs onto the box, or press Choose files and select several at once.",
    "Drag the rows into the order you want, or press Sort by name if the files are numbered.",
    "To take only some pages of a file, type them in its Pages box, such as `1-3, 7`. Leave it empty for the whole file.",
    "Choose whether each file gets a bookmark and whether it should start on a new sheet.",
    "Press Merge PDFs. The joined file is saved to your device.",
  ],
  sections: [
    {
      heading: "One file instead of ten attachments",
      paragraphs: [
        "Application portals, banks and visa offices often accept a single PDF, while your papers are spread over many: marksheets, ID proof, a bank statement, a signed form. This tool puts them into one file in the order you choose.",
        "Your files are joined by your own browser. That matters here more than in most tools, because the papers people merge are usually the ones they would least like to leave on somebody's server.",
      ],
    },
    {
      heading: "Pick pages while you merge",
      paragraphs: [
        "You don't have to trim files first. Each row has a box for the pages to take: `2` for one page, `1-3` for a run, `5-` for everything from page 5, and `4-1` to take pages backwards. The order you type is the order you get.",
        "A file can be added more than once. To put a page of one document into the middle of another, add the long file twice, with `1-4` in the first row and `5-` in the second, and place the other file between them.",
      ],
    },
    {
      heading: "What stays and what doesn't",
      paragraphs: [
        "Pages are copied as they are. Text stays sharp and searchable, pictures aren't compressed again and every page keeps its own size, so a landscape sheet can sit between portrait ones.",
      ],
      table: {
        caption: "What happens to the parts of your files",
        head: ["Part", "In the merged file"],
        rows: [
          [
            "Links inside a file",
            "Kept if the page they lead to is in the same row",
          ],
          ["Bookmarks", "Kept, under a bookmark for each file if you want"],
          [
            "Filled form fields",
            "Kept. A name used in two files gets a number, so the values don't mix",
          ],
          ["Passwords", "Asked for once. The merged file has none"],
          ["Digital signatures", "End, because the document has changed"],
          ["Attached files and accessibility tags", "Not carried over"],
        ],
      },
    },
    {
      heading: "Printing the result on both sides",
      paragraphs: [
        "If one document has three pages, two-sided printing would put the first page of the next one on the back of it. Turn on Start each file on a new sheet and an empty page is added after every file with an odd number of pages, so each document can be pulled apart after printing.",
        "Is the merged file too large for a form? Leave out pages nobody asked for, cut it into smaller files with [Split PDF](/tools/split-pdf), or type the limit into [Compress PDF to Size](/tools/compress-pdf-to-size).",
      ],
    },
  ],
  useCases: [
    "Applicants who need marksheets, ID proof and a form as a single PDF.",
    "Accountants who file a month of invoices and receipts as one document.",
    "Students who join a cover page, an assignment and its appendix.",
    "Teams who put a proposal, a price list and terms into one file for a client.",
  ],
  faq: [
    {
      question: "How many PDFs can I merge?",
      answer:
        "The tool sets no limit on files or pages. The work happens in your device's memory, so a phone will manage less than a laptop. If a very large job fails, merge it in two halves.",
    },
    {
      question: "Does merging reduce quality?",
      answer:
        "No. Pages are copied, not redrawn, so text and pictures are exactly the ones in your files.",
    },
    {
      question: "Can I merge a password-protected PDF?",
      answer:
        "Yes, if you know its password. The tool asks for it and uses it only on your device. The merged file isn't protected, so take care where you send it.",
    },
    {
      question: "Are my documents uploaded?",
      answer:
        "No. The files are opened and joined inside your browser tab. If you want to check, open the Network tab of your browser's developer tools while you merge: no request carries your files.",
    },
    {
      question:
        "Why is the merged file larger or smaller than the files together?",
      answer:
        "Fonts and pictures are copied from every file, which adds up. At the same time leftovers from earlier edits are dropped and the file is packed more tightly, so it can also come out smaller.",
    },
  ],
});
