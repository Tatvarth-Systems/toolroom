import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo or scan of the ID on the page.",
    "Type who gets the copy and what for, such as rental agreement, Sharma Properties.",
    "Draw on the picture to black out details they don't need.",
    "Choose colour, strength and size so that the ID stays readable.",
    "Save the picture and send that copy.",
  ],
  sections: [
    {
      heading: "Why write on a copy of your ID?",
      paragraphs: [
        "A clean copy of a PAN card or passport can be used by anyone who gets hold of it: to apply for a loan, to buy a SIM card or to open an account in your name. You can't know where a copy ends up once a shop or an agent has it on a phone.",
        "A copy that says Only for rental agreement, Sharma Properties · 23 Dec 2026 across the whole picture is of little use for anything else. Whoever receives it for another purpose sees at once that something is wrong. And if it does turn up somewhere, you know who had it.",
      ],
    },
    {
      heading: "What to write",
      paragraphs: [
        "Name the receiver and the purpose, and leave the date on. The more exact the text is, the less the copy can be reused.",
      ],
      table: {
        caption: "Examples",
        head: ["Situation", "Text"],
        rows: [
          ["Renting a flat", "Only for rental agreement, Sharma Properties"],
          ["Buying a SIM card", "Only for new SIM, name of the shop"],
          ["Checking in at a hotel", "Only for check-in, name of the hotel"],
          [
            "Applying for a job",
            "Only for background check, name of the company",
          ],
        ],
      },
    },
    {
      heading: "Why the text covers the whole picture",
      paragraphs: [
        "A single line in a corner can be cut off. Here the text runs across the photo, the name and the number, in shifted rows. To remove it, somebody would have to repair every part of the card.",
        "It isn't impossible. Editing programs get better at removing text, so a watermark makes misuse harder and easier to notice, but doesn't rule it out. Details that the receiver doesn't need at all are better blacked out. For an Aadhaar, hide the first 8 digits with [Aadhaar Masking](/tools/aadhaar-masking) first and add the watermark afterwards.",
      ],
    },
    {
      heading: "Keep it readable",
      paragraphs: [
        "If the text hides the name or the photo, the copy may be sent back. Medium strength suits most cards. Choose light for faded or dark cards and strong for clean white scans. Before you send it, check that you can read the name and the number without effort.",
      ],
    },
  ],
  useCases: [
    "Sending ID proof to a landlord, broker or hotel.",
    "Handing in documents for a SIM card, a loan or a job.",
    "Marking copies that your business passes on to an accountant.",
    "Sharing a passport scan with a travel agent.",
  ],
  faq: [
    {
      question: "Is a watermarked copy accepted?",
      answer:
        "Usually, as long as everything can be read. Automatic checks in apps and on government portals may reject it, since they compare the picture with a clean card. Upload the clean one there, directly on the official site.",
    },
    {
      question: "Is my ID uploaded?",
      answer:
        "No. The text is painted by your browser on your device, and the picture isn't sent anywhere or stored on this site.",
    },
    {
      question: "Can the watermark be removed?",
      answer:
        "It is part of the picture, so it can't simply be switched off. With effort or with AI tools it can be painted over, which is why it helps to run it across the photo and the text.",
    },
    {
      question: "Should I also sign the copy?",
      answer:
        "On paper, many people write the purpose and the date across the copy and sign it. That is the same idea and works well. For a file, the watermark takes its place. To print both sides on one sheet, use ID Card Front and Back on One Page.",
    },
    {
      question: "Can I write in Hindi or another language?",
      answer:
        "Yes. The words Only for are put in front, but the rest can be in any language that your device can show.",
    },
  ],
});
