import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop Word, Excel or PowerPoint files on the page.",
    "Read what each file tells about you and others.",
    "Choose what happens to comments, tracked changes and notes.",
    "Save the clean copy and send that one.",
  ],
  sections: [
    {
      heading: "What a document says behind your back",
      paragraphs: [
        "An offer goes to a client. In its properties stand the name of a former colleague, the company the template came from, and 14 hours of editing. A comment says that the price has room. None of it is on the page, and all of it is two clicks away for anyone who has the file.",
        "This tool shows you those details first, in plain words, so that you can decide. Then it saves a copy without them.",
        "Photos are a special case. A picture from a phone can carry the exact place where it was taken, and it keeps it inside a Word file or a slide.",
      ],
    },
    {
      heading: "What is found, and what happens to it",
      paragraphs: [
        "Properties always go. For everything that belongs to the content, you choose.",
      ],
      table: {
        caption: "Details in Office files",
        head: ["Detail", "In the copy"],
        rows: [
          ["Author, company, dates, editing time", "Taken out"],
          ["Folder on your computer, preview picture", "Taken out"],
          ["Comments", "Taken out, or kept if you like"],
          [
            "Tracked changes in Word",
            "Accepted, or kept with or without names",
          ],
          ["Camera details and place in pictures", "Taken out"],
          ["Speaker notes", "Taken out if you choose it"],
          ["Hidden sheets, slides and text", "Stay, and you get a warning"],
        ],
      },
    },
    {
      heading: "Tracked changes need a decision",
      paragraphs: [
        "Accepting all changes means that deleted text is really gone and new text is normal text. That is right for a finished contract. For a paper in blind review, keep the changes and comments but without names: everyone becomes Author, and the dates disappear.",
        "At the start, changes are kept without names, because only you can know whether they are final.",
        "You can clean the same file twice with different choices, for example one copy for the archive and one for the client.",
      ],
    },
    {
      heading: "What no tool can decide for you",
      paragraphs: [
        "Names in the text itself, in headers or in the file name stay. So do hidden sheets, because formulas may need them. Look at the warnings, and read the document once more. If nobody has to edit it, send a PDF, and check that with the [PDF Metadata Editor](/tools/pdf-metadata-editor).",
      ],
    },
  ],
  useCases: [
    "Sending offers and contracts without internal comments.",
    "Handing in a paper for anonymous review.",
    "Publishing files on a website without names of staff.",
    "Passing on a template that began as a client's document.",
  ],
  faq: [
    {
      question: "Are my documents uploaded to find these details?",
      answer:
        "No. They are read and cleaned in your browser. For files with confidential comments, that is the whole point.",
    },
    {
      question: "Doesn't Office have a Document Inspector?",
      answer:
        "Yes, in the desktop versions for Windows, under File and Info. Use it if you have it. This page also works on a Mac, a Chromebook or a phone, and does several files at once.",
    },
    {
      question: "Why is my name back after I opened the copy?",
      answer:
        "Office writes your name into a file each time you save it. Clean the file last, and send it without saving it again.",
    },
    {
      question: "Does the clean copy look different?",
      answer:
        "Only if you accept tracked changes, or if a field in the text shows a property, such as the author in a footer. Such a field is empty once it is updated.",
    },
  ],
});
