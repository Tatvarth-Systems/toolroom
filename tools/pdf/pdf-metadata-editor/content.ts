import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box to see what it says about itself.",
    "Change the title, author, dates or keywords, or press Remove everything.",
    "Decide what happens to entries that programs added and to hidden traces.",
    "Press Save PDF. The new file is read again to check the result.",
  ],
  sections: [
    {
      heading: "What a PDF tells about you",
      paragraphs: [
        "Every program that saves a PDF writes a few lines about it: the title, who wrote it, with which program, when it was made and when it was changed. Often the author is the name of your computer account, and the title is that of an old template.",
        "Nobody sees this on the page, but anyone can open the properties of the file and read it. An offer may show the name of another client, and an anonymous complaint may carry the name of its writer.",
      ],
    },
    {
      heading: "The places that are easy to miss",
      paragraphs: [
        "The details are kept twice, in an old list and in a newer block called XMP. Changing only one leaves the other behind, and some programs show that one. This tool reads both and writes both, so they agree. The newer block can also hold entries that the old list lacks, such as a copyright note or an internal number; those are not shown, and saving leaves them out.",
        "There is more in other places. Comments carry the names of their writers, photos can hold the camera and even the place where they were taken, and design programs leave notes for themselves. These are listed under Hidden traces, and one tick takes them out.",
      ],
      table: {
        caption: "Where details are found",
        head: ["Place", "What it can hold"],
        rows: [
          ["Properties and XMP", "Title, author, programs, dates, keywords"],
          ["Added by programs", "Company, template, internal numbers"],
          ["Comments", "Names of the people who wrote them"],
          ["Photos", "Camera, date and sometimes the location"],
        ],
      },
    },
    {
      heading: "When it pays to fill them in",
      paragraphs: [
        "Details aren't only a risk. A good title helps people who use a screen reader, shows up in the results of search engines and appears on the tab of the browser. If you publish a PDF, give it a title that says what it is, and tick the box that shows it instead of the file name.",
        "Names and dates that are printed on the pages aren't touched. To take those out, use [Redact PDF](/tools/redact-pdf). For a full report on a file, including fonts and attachments, open the [PDF Inspector](/tools/pdf-inspector). Photos outside of a PDF can be cleaned with the [Image Metadata Remover](/tools/image-metadata-remover).",
      ],
    },
  ],
  useCases: [
    "Offers and applications made from an older document.",
    "Papers for a blind review, without the names of the authors.",
    "Reports for a website that need a proper title.",
    "Files passed on without a trace of who worked on them.",
  ],
  faq: [
    {
      question: "Can I change the creation date of a PDF?",
      answer:
        "Yes, both dates in the file can be changed. Your computer keeps dates of its own for each file, and those show when you saved the new copy. Don't use this to make a document look older in order to deceive someone.",
    },
    {
      question: "Is a PDF anonymous once everything is removed?",
      answer:
        "The usual details are gone, but the content can still give you away: names on the pages, a letterhead, your way of writing or a photo. Check those yourself, and the file name too.",
    },
    {
      question:
        "Why does the browser tab show another title than the file name?",
      answer:
        "Because the PDF has a title and browsers show it. Change the title here, or empty it so that the file name is used.",
    },
    {
      question: "Does removing details change how the pages look?",
      answer:
        "No. Text and pictures stay the same. Camera data is cut out of photos without saving them again, so they lose no quality.",
    },
    {
      question: "Can others see that I changed the details?",
      answer:
        "The new file holds no older version of them. But whoever has the original can compare the two.",
    },
  ],
});
