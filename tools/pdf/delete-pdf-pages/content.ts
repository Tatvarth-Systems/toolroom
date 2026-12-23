import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF onto the box, and its pages appear.",
    "Click each page that should go. It turns red and pale.",
    "For long files, type the pages instead, such as `2, 15-20` or `last`.",
    "Read the line beside the button, which says how many pages go and how many stay.",
    "Press Delete pages to save the shorter file.",
  ],
  sections: [
    {
      heading: "For the pages nobody needs",
      paragraphs: [
        "The empty sheet at the end of a scan. The bank's six pages of terms behind a one-page statement. The advert in a ticket. Removing them makes a document shorter to read, cheaper to print and often a good deal smaller.",
        "Click a page to mark it and click again to change your mind. Nothing happens to your file until you press the button, and even then the result is a new file. The original stays where it is.",
      ],
    },
    {
      heading: "Deleted should mean deleted",
      paragraphs: [
        "A PDF is a collection of parts with a list of pages on top. The quick way to delete a page is to take it off the list and leave its text and pictures in the file. The page is no longer shown, but the file is as large as before and anyone with the right program can read what was on it.",
        "This tool writes a new file and copies only what the remaining pages use. Text, pictures, comments and filled form fields of deleted pages don't come along, and links or bookmarks that led to them are taken out.",
      ],
    },
    {
      heading: "Pages are not passages",
      paragraphs: [
        "Deleting works on whole pages. If a page has to stay but a name or an account number on it must go, removing pages won't help, and drawing a white box over the text in another program won't either, because the text stays underneath it.",
        "To see at a glance what is left, open the new file and scroll through it before you send it. If you need just a few pages of a long document, marking those with [Extract PDF Pages](/tools/extract-pdf-pages) is quicker than marking everything else. For a scan with many empty backs, [Remove Blank Pages](/tools/remove-blank-pages) finds them for you.",
      ],
    },
  ],
  useCases: [
    "Taking blank or crooked pages out of a scan.",
    "Removing internal notes or price pages before a file goes to a client.",
    "Dropping terms and adverts from a statement or ticket before printing.",
    "Shortening a report to get below an upload limit.",
  ],
  faq: [
    {
      question: "Can I undo deleting a page?",
      answer:
        "Before saving, click the page again and it stays. After saving, go back to your original file, which this tool never changes.",
    },
    {
      question: "Will the file get smaller?",
      answer:
        "Usually, since the pictures and text of the deleted pages are gone. If the deleted pages were plain text and the rest is scans, the difference is small. A font used on the remaining pages has to stay whole.",
    },
    {
      question: "How do I delete the last page of a PDF?",
      answer:
        "Type last in the box, or scroll to the end and click the page. Then press Delete pages.",
    },
    {
      question: "Can I remove pages from a PDF that is locked?",
      answer:
        "If it needs a password to open, type the password. If it opens but the author limited changes, the tool asks you to confirm that you are allowed to change it.",
    },
  ],
});
