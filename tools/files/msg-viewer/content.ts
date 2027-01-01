import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more .msg files on the page.",
    "Read the message and check who sent it and when.",
    "Save the attachments you need.",
    "Press Save as EML if the message should go into another mail program.",
  ],
  sections: [
    {
      heading: "Why MSG files are a dead end elsewhere",
      paragraphs: [
        "When you drag a message out of the classic Outlook for Windows, it becomes a .msg file. The format belongs to Outlook. Most other programs show nothing at all, or a page full of strange signs. The person who sent it to you usually has no idea, because it works on their own computer.",
        "This page reads the format itself, so you need neither Outlook nor Windows. Letters from older versions come out right as well, also in Russian, Greek, Chinese or Japanese.",
      ],
    },
    {
      heading: "Turn MSG into EML",
      paragraphs: [
        "EML is the open format for single emails. Apple Mail, Thunderbird and Outlook all open it. Drop a whole stack of .msg files and press Save all as EML to get them in one ZIP. Text, people, date and attachments are carried over. What only Outlook knows, such as categories and reminders, is left behind.",
        "The new files are named like the old ones, so you find every message again. Your .msg files stay where they are, in case you go back to Outlook one day.",
      ],
    },
    {
      heading: "More than emails",
      paragraphs: [
        "Outlook saves other things as .msg files too, and they open here with what matters most.",
      ],
      table: {
        caption: "What an MSG file can hold",
        head: ["Kind", "What you see"],
        rows: [
          ["Email", "Text, people, date, attachments"],
          ["Meeting", "Also the start, the end and the place"],
          ["Contact", "Also phone numbers, email and address"],
          ["Task", "Also the day when it is due"],
          [
            "Signed email",
            "Text and attachments, without a check of the signature. A note if the text is packed inside the signature",
          ],
        ],
      },
    },
    {
      heading: "If something is missing",
      paragraphs: [
        "A few attachments can't be taken out: links to a file on a company server, and objects such as a drawing that was pasted from another program. The page names them, so that you can ask for the file itself.",
        "Addresses inside a company sometimes consist only of a name. Outlook looks up the rest on the server and doesn't write it into the file.",
      ],
    },
  ],
  useCases: [
    "Opening messages from an office that works with Outlook on your Mac.",
    "Moving saved messages from Outlook to Thunderbird or Apple Mail.",
    "Reading attached messages in an application or a legal case.",
    "Getting a PDF out of a message on a phone.",
  ],
  faq: [
    {
      question: "How do I open an MSG file on a Mac?",
      answer:
        "Drop it on this page. To read it in Apple Mail, save it as EML here and double-click the result.",
    },
    {
      question: "Can I turn a message into a PDF?",
      answer:
        "Yes. Press Print or save as PDF above the text, and choose PDF as the printer.",
    },
    {
      question: "Does it open PST or OST files?",
      answer:
        "No. Those are whole mailboxes in another format. Save the messages you need one by one in Outlook.",
    },
    {
      question: "Is it safe for confidential messages?",
      answer:
        "The file never leaves your device. The page also loads no pictures from the internet, so the sender isn't told that you read it.",
    },
  ],
});
