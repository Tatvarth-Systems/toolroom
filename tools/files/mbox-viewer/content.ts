import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Unpack the ZIP from Google Takeout if you have one.",
    "Drop the .mbox file on the page and wait for the list.",
    "Search, or filter by year, label or attachments.",
    "Click a message to read it.",
    "Save what is in the list as EML files, or only the attachments.",
  ],
  sections: [
    {
      heading: "One file with all your mail",
      paragraphs: [
        "MBOX is the format for whole mailboxes. Google gives you one when you download your Gmail data, and Thunderbird and Apple Mail use it for exports. It is a single long text in which one email follows the other, often tens of thousands of them. Text editors give up on it, and a mail program first wants to import everything.",
        "Here you can look into it at once. The file isn't loaded as a whole. The page reads through it piece by piece, notes where each message begins, and opens only the one you click. So its size hardly matters, as long as it lies on your device and not only in the cloud.",
      ],
    },
    {
      heading: "Find the one message",
      paragraphs: [
        "The search looks at people and subjects. Several words narrow it down, so `invoice sharma` finds messages with both. The text of the emails isn't searched. If your file comes from Gmail, your labels are there too and can be used as a filter.",
        "The newest message comes first. Turn the order around if you want to read a conversation from its beginning, or pick a single year to make a long list manageable.",
      ],
    },
    {
      heading: "What you can take out",
      paragraphs: [
        "All ways of saving use the list as you see it. Filter first, and you get only those messages.",
      ],
      table: {
        caption: "Ways to save",
        head: ["Choice", "You get"],
        rows: [
          [
            "Messages as EML files",
            "A ZIP with one file per email, named by day and subject",
          ],
          [
            "Only their attachments",
            "A ZIP with a folder for each email that has some",
          ],
          ["List as CSV", "Date, people, subject and labels for Excel"],
          ["Single message", "Print or save as PDF"],
        ],
      },
    },
    {
      heading: "Getting the file from Google",
      paragraphs: [
        "Open Google Takeout, choose only Mail, and pick the labels you want if you don't need everything. Google sends a link once the export is ready. You get a ZIP file, which the [ZIP Extractor](/tools/zip-extractor) opens if your computer doesn't. The mailbox in it is often called `All mail Including Spam and Trash.mbox`.",
      ],
    },
  ],
  useCases: [
    "Reading an old Gmail account after closing it.",
    "Collecting all invoices of a year from an export.",
    "Handing over the emails of a project as single files.",
    "Making a list of who wrote when for a spreadsheet.",
  ],
  faq: [
    {
      question: "How large can the file be?",
      answer:
        "There is no fixed limit. A larger file only takes longer to read through once. Saving very many attachments at a time needs memory, so do that year by year.",
    },
    {
      question: "Are my emails uploaded?",
      answer:
        "No. They are read on your device, which would be the only sensible way for a complete mailbox anyway.",
    },
    {
      question: "Can I open a PST file from Outlook?",
      answer:
        "No, that is a different format. Outlook itself can open it and export what is in it.",
    },
    {
      question: "Apple Mail gave me a folder and not a file. What now?",
      answer:
        "Drop the whole folder. The mailbox is the file named mbox in it, and the page finds it.",
    },
    {
      question: "Why do some emails show no date?",
      answer:
        "The message has no valid date line. That happens with drafts and with very old or automatic messages.",
    },
  ],
});
