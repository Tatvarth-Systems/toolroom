import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an .eml file on the page, or several.",
    "Read the email, formatted or as plain text.",
    "Preview the attachments, or save them one by one or all together.",
    "Print the email or save it as a PDF if you need a copy for your files.",
  ],
  sections: [
    {
      heading: "What an EML file is",
      paragraphs: [
        "An EML file is one email, saved exactly as it travelled: the text, the attachments and the technical lines about its way. Thunderbird, Apple Mail, Gmail and many others can save one. In Gmail, it is called Download message.",
        "On a computer without a mail program, a double click leads nowhere, or starts to set up an account. If you open the file in a text editor, the attachments look like endless rows of letters. This page puts everything back in order.",
      ],
    },
    {
      heading: "The sender doesn't notice",
      paragraphs: [
        "Many emails load a tiny picture from the internet to report when and where they were opened. Here nothing is loaded. You see how many items were left out, and pictures that came inside the email are shown as usual.",
        "If a link shows one address and leads to another, the page tells you. Newsletters do that to count clicks, but it is also the oldest trick of fraudsters. That makes this a calm place to look at an email that you don't trust.",
      ],
    },
    {
      heading: "What to do with the file",
      paragraphs: [
        "You can keep the email in a readable form, or only take out what you need.",
        "The attachments keep their names and their content. If two have the same name, the second one gets a number.",
      ],
      table: {
        caption: "Common tasks",
        head: ["You want", "Do this"],
        rows: [
          [
            "A PDF for your records",
            "Print or save as PDF, then choose PDF as the printer",
          ],
          ["All attachments", "Save as ZIP"],
          ["A hint at where it came from", "Open the technical lines"],
          ["An email inside the email", "Press Open next to the attachment"],
        ],
      },
    },
    {
      heading: "Encrypted and signed emails",
      paragraphs: [
        "Most signed emails open normally, with the signature listed as a small file named `smime.p7s`. A few mail programs pack the whole text inside the signature (`smime.p7m`); the page tells you when that is so, and a mail program can open it. This page doesn't check whether a signature is valid. An encrypted email needs the key of the person it was sent to, so only their mail program can open it. To follow the route of a message, copy the technical lines into the [Email Header Analyzer](/tools/email-header-analyzer).",
      ],
    },
  ],
  useCases: [
    "Reading emails that a lawyer, an authority or a colleague sent as files.",
    "Saving an email as a PDF for an expense report.",
    "Looking at a suspicious message without loading anything from it.",
    "Getting attachments out of old saved emails.",
  ],
  faq: [
    {
      question: "Is the email uploaded?",
      answer:
        "No. The file is read by your browser on your device. That is why it also works with confidential messages.",
    },
    {
      question: "Can I open several EML files at once?",
      answer:
        "Yes. Drop them together and switch between them with the list at the top.",
    },
    {
      question: "Can I reply to the email here?",
      answer:
        "No, this page only shows it. Open the file in a mail program to reply, or copy the address into a new message.",
    },
    {
      question: "Does it open EMLX files from Apple Mail?",
      answer:
        "Yes. If an attachment is missing, Apple Mail stored it in a separate folder next to the message and not in the file.",
    },
  ],
});
