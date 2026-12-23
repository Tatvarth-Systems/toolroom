import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Save the winmail.dat from the email to your device.",
    "Drop it here, or choose it with the button.",
    "Download the files that were hidden in it.",
  ],
  sections: [
    {
      heading: "Where the winmail.dat comes from",
      paragraphs: [
        "Somebody sent you a PDF, and what arrived is a file called winmail.dat that nothing opens. Neither you nor the sender did anything wrong. Outlook can send emails in a format of its own, called Rich Text. It then packs the formatting and all attachments into one parcel, and only Outlook knows how to unpack it.",
        "This page unpacks it. You get the attachments with their proper names, and the formatted text if there was one.",
        "You can also save the whole parcel as a normal email in EML format, with the text and the files together, and keep that instead.",
      ],
    },
    {
      heading: "On an iPhone or an Android phone",
      paragraphs: [
        "Touch and hold the attachment in your mail app, save it to your files, and choose it here. Some programs give the parcel another name, such as `noname` in Gmail or ATT00001.dat. That doesn't matter, because the content is what counts.",
      ],
    },
    {
      heading: "How the sender can stop it",
      paragraphs: [
        "The next email from the same person will probably bring the next winmail.dat. Send them these tips. The names are from the classic Outlook for Windows.",
      ],
      table: {
        caption: "Settings in Outlook",
        head: ["Where", "What to choose"],
        rows: [
          [
            "File, Options, Mail, Compose messages",
            "HTML as the format for new messages",
          ],
          [
            "File, Options, Mail, Message format",
            "Convert to HTML for Rich Text messages to the internet",
          ],
          [
            "Your entry in their contacts",
            "No special format for this address",
          ],
          ["Format Text in a new message", "HTML instead of Rich Text"],
        ],
      },
    },
    {
      heading: "If there is nothing in it",
      paragraphs: [
        "A winmail.dat can hold only formatting. Then there was no attachment, and you didn't miss anything: the text of the email is all there is. The page says so, and it shows you the text if the parcel holds one.",
        "Files in the parcel come from the sender like any other attachment. Be as careful as always with programs and with documents that you didn't expect. If you aren't sure what a file is, the [File Type Checker](/tools/file-type-checker) looks at its content.",
      ],
    },
  ],
  useCases: [
    "Getting an invoice or a contract out of a winmail.dat.",
    "Opening one on an iPad or a Chromebook.",
    "Helping somebody who keeps receiving them.",
    "Unpacking old winmail.dat files from an archive.",
  ],
  faq: [
    {
      question: "Is winmail.dat a virus?",
      answer:
        "The file itself is only a container. What is in it can be harmless or not, exactly like any attachment, so look at the sender first.",
    },
    {
      question: "Can I just rename it to .pdf or .docx?",
      answer:
        "No. The document is packed inside together with other data. It has to be taken out.",
    },
    {
      question: "Why do others receive the same email without a problem?",
      answer:
        "They read it in Outlook, which unpacks the parcel without a word.",
    },
    {
      question: "Do you see my attachments?",
      answer: "No. The file is opened in your browser and isn't sent anywhere.",
    },
  ],
});
