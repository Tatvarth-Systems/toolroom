import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Save the file, but don't open it.",
    "Drop it on this page or choose it. You can check several at once.",
    "Compare what it really is with what you were told.",
    "Delete it if the two don't fit, and ask the sender in another way.",
  ],
  sections: [
    {
      heading: "The wedding invitation that is an app",
      paragraphs: [
        "Police in several Indian states have warned about the same trick: a WhatsApp message with a wedding invitation, a traffic challan or a PM Kisan update as an attached file. It isn't a picture or a PDF but an .apk, which is an Android app. Once installed, it can read your messages, and with them the OTPs from your bank.",
        "This page looks at the content of a file and not only at its name. An app stays an app, even if it is called Invitation.pdf.",
      ],
    },
    {
      heading: "How a file shows what it is",
      paragraphs: [
        "Most files begin with a few fixed bytes, a kind of signature. Whoever renames a file changes only the label. If name and content don't fit, you get a warning.",
      ],
      table: {
        caption: "How some files begin",
        head: ["File", "First characters"],
        rows: [
          ["PDF", "%PDF"],
          ["JPEG photo", "FF D8 FF"],
          ["PNG picture", "89 PNG"],
          ["Windows program", "MZ"],
          ["ZIP, but also Word, Excel and Android apps", "PK"],
        ],
      },
    },
    {
      heading: "More than the first bytes",
      paragraphs: [
        "Word files, Excel files and Android apps are all ZIP archives inside. The page reads the list of their contents to tell them apart, and shows it to you. It also looks for macros in Office files, scripts in PDFs and drawings, and programs hidden in an archive.",
        "In the name it looks for a second ending, as in `invoice.pdf.exe`, for rows of spaces that push the real ending out of sight, and for invisible characters that make part of a name run backwards. With one of these, a program that ends in gpj.exe looks as if it ended in exe.jpg.",
      ],
    },
    {
      heading: "This is not a virus scanner",
      paragraphs: [
        "The page tells you what a file is, not whether it is harmful. A real PDF or Word file can still carry something bad, and a program can be perfectly fine. Keep the protection of your computer or phone switched on and up to date.",
        "Files from a maker you trust can be compared with the number published on their site, using the [File Checksum](/tools/file-checksum) tool.",
      ],
    },
  ],
  useCases: [
    "Checking an attachment from a sender you don't know.",
    "Finding out what a file without an ending is, to open it with the right app.",
    "Seeing what is in an archive before you unpack it.",
    "Finding out why a photo or document can't be opened.",
  ],
  faq: [
    {
      question: "Can the file harm my device while it is checked?",
      answer:
        "It isn't opened, unpacked or run. The page only reads some of its bytes, and a harmful file can do nothing with that. Just don't tap the file itself.",
    },
    {
      question: "Is the file uploaded?",
      answer:
        "No. It is read on your device. That is a difference to online virus scanners, which receive your file and may pass it on to others.",
    },
    {
      question: "I have already installed such an app. What should I do?",
      answer:
        "Switch on flight mode, remove the app, and call your bank from another phone to block payments. Change your passwords from another device. If money is missing, call 1930 at once.",
    },
    {
      question: "Why does it say plain text for my file?",
      answer:
        "Lists, program code and settings are all plain text and have no signature. In that case the ending can't be checked, and nearly any would be right.",
    },
    {
      question: "How large may a file be?",
      answer:
        "Size hardly matters, because only parts of the file are read. A video of several gigabytes is checked in a moment.",
    },
  ],
});
