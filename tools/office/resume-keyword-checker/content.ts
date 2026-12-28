import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the whole job ad, along with its headings.",
    "Open your resume as PDF or Word, or paste its text.",
    "Go through the list of terms that your resume doesn't mention.",
    "Remove terms that don't matter with the cross, and look for others by hand.",
    "Add what is true to your resume and check the file again.",
  ],
  sections: [
    {
      heading: "There is no ATS score",
      paragraphs: [
        "Many sites give your resume a score such as 72 out of 100. Employers don't see that number. Hiring systems store, sort and search applications, and every company sets its own filters. Some let people search for words, some only list applications by date.",
        "So this page doesn't invent a score. It answers two questions that you can act on: which words of the ad are missing in your resume, and does the text come out of your file in a readable form?",
      ],
    },
    {
      heading: "How the terms are found",
      paragraphs: [
        "The ad is searched for about 240 skills that often appear in Indian job ads, including other ways to write them. MS Excel counts as Excel, and ReactJS as React. Added to that are names in capitals, words after phrases such as knowledge of, and pairs of words that the ad repeats.",
        "Headings matter. What stands below Requirements is marked Required, and what stands below Good to have goes to the end of the list. Lines about benefits and the company are left out.",
      ],
      table: {
        caption: "What the example shows",
        head: ["Term in the ad", "In the resume", "Result"],
        rows: [
          ["advanced Excel", "MS Excel", "Found"],
          ["TDS", "TDS", "Found"],
          ["accounts payable", "not mentioned", "Missing"],
          [
            "bank reconciliation",
            "Reconcile four bank accounts",
            "Missing, although it was done",
          ],
        ],
      },
    },
    {
      heading: "The last row is the useful one",
      paragraphs: [
        "In the example, the person reconciles four bank accounts every week but never uses the term bank reconciliation. A recruiter who searches for it won't find them. Rewriting the line to Bank reconciliation for four accounts every week fixes that without inventing anything.",
        "That is what this comparison is for. Copying the whole list into a resume, or hiding words in white text, backfires in the interview at the latest.",
      ],
    },
    {
      heading: "When the file can't be read",
      paragraphs: [
        "If hardly any text comes out of your PDF, it is a picture: a scan, or a design exported as an image. People can read it, but software sees an empty page. Export it again as a PDF with text, or write it new in the [resume builder](/tools/resume-builder). Letters with gaps between them and icons instead of words cause smaller problems, and the page points them out.",
      ],
    },
  ],
  useCases: [
    "Checking a resume against an ad before you apply.",
    "Finding out why a good profile gets no answers.",
    "Testing if the PDF from a design program has real text.",
    "Career advisers who go through an application with students.",
  ],
  faq: [
    {
      question: "Why is this tool marked Beta?",
      answer:
        "Job ads are written in many ways, and the search for terms can miss some or list words that aren't skills. Look through the ad yourself as well.",
    },
    {
      question: "Is my resume uploaded?",
      answer:
        "No. The file is read in your browser and nothing is stored. Once you close the page, both texts are gone.",
    },
    {
      question: "Do I need every term in my resume?",
      answer:
        "No. Few people match an ad completely. Look first at the terms marked Required, and use only what you can explain in an interview.",
    },
    {
      question: "Does it work with ads in Hindi or other languages?",
      answer:
        "Only partly. The list of skills and the headings are in English. You can still look for single terms in any language with the field below the lists.",
    },
    {
      question: "Which files can I open?",
      answer:
        "PDF, Word files that end in .docx, and plain text. Save an old .doc file as .docx first. A PDF with a password has to be saved without one.",
    },
  ],
});
