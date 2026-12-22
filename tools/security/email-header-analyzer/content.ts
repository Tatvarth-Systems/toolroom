import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open the email and show its headers. In Gmail on a computer, press ⋮ next to Reply and choose Show original.",
    "Copy everything, or save the email as an .eml file.",
    "Paste it here or open the file.",
    "Read the warning signs first, then the three checks below them.",
  ],
  sections: [
    {
      heading: "Why the sender you see proves nothing",
      paragraphs: [
        "The name and address at the top of an email are written by the sender, like the return address on an envelope. Anybody can write State Bank of India there. That is why mail servers check in the background where a message comes from and note the result in the headers, lines that mail programs normally hide.",
        "This page reads those lines and tells you what they mean. It also compares the parts that scams get wrong: a bank's name with an unrelated address, or replies that would go to somebody else.",
      ],
    },
    {
      heading: "SPF, DKIM and DMARC in plain words",
      paragraphs: [
        "DMARC is the one that counts, because it is the only one that looks at the address you see. The other two can pass although the visible sender is forged: the email was then sent properly, but by a different domain.",
      ],
      table: {
        caption: "The three checks",
        head: ["Check", "Question", "If it fails"],
        rows: [
          [
            "SPF",
            "May this server send mail for the domain?",
            "Common with forwarded mail",
          ],
          [
            "DKIM",
            "Is the signature valid and the text unchanged?",
            "Common with mailing lists",
          ],
          [
            "DMARC",
            "Does one of the two match the visible sender?",
            "Treat the sender as unconfirmed",
          ],
        ],
      },
    },
    {
      heading: "A pass is not a promise",
      paragraphs: [
        "If all three checks pass, the email really comes from the domain it names. But the domain may belong to a scammer, who can set up these checks in an hour. An email from sbi-kyc-desk.example can pass everything and still be a scam. So look at the domain itself. The [Suspicious Link Checker](/tools/suspicious-link-checker) helps with that, and with the links in the email.",
      ],
    },
    {
      heading: "Reading the way of an email",
      paragraphs: [
        "Every server that passes an email on adds a Received line at the top. This page turns the order around, so you can follow the message from start to end and see where it waited. A long wait at one step explains a late email, though clocks that are set wrong can distort the times.",
        "Only trust the last steps. They were written by your own mail provider. A sender can put invented lines below them, and also invented check results. For this reason the page uses only the results of the topmost server.",
      ],
    },
  ],
  useCases: [
    "Checking an email from a bank, a courier or your boss that feels wrong.",
    "Finding out why your own emails end up in spam.",
    "Seeing at which server a delayed email got stuck.",
    "Collecting facts for a report to the IT department or the police.",
  ],
  faq: [
    {
      question: "How do I find the headers in Outlook or on a phone?",
      answer:
        "Outlook hides them under the properties or the message details, depending on the version. Most phone apps can't show them, so open the mailbox in a browser on a computer.",
    },
    {
      question: "Are the headers private?",
      answer:
        "Yes, they contain addresses and server names. They stay in your browser here. If you post headers in a forum, take out your own address first.",
    },
    {
      question: "Can I find out where the sender lives?",
      answer:
        "Hardly. Large mail services don't include the sender's internet address, so you see only their servers. Where an address is shown, it leads to a provider and not to a person.",
    },
    {
      question: "Why does a genuine email fail the check?",
      answer:
        "Often because it was forwarded or went through a mailing list, which changes the server or the text. Small companies also set the checks up wrongly. Ask the sender in another way before you act on it.",
    },
    {
      question: "Does the page check the text and attachments?",
      answer:
        "No, only the headers. Check links and attachments separately, and don't open an attachment you didn't expect.",
    },
  ],
});
