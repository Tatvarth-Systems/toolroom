import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a picture with a QR code on the box, or paste a screenshot.",
    "Or press Scan with the camera and allow access when your browser asks.",
    "Read what the code holds. Nothing opens by itself.",
    "Look at any warning, then copy the details or open the link.",
  ],
  sections: [
    {
      heading: "When the code is already on your screen",
      paragraphs: [
        "A phone can't scan its own screen, and a code in an email on a laptop is awkward too. Take a screenshot and paste it here with Ctrl+V, or ⌘V on a Mac. On a phone, choose the screenshot from your gallery.",
      ],
    },
    {
      heading: "Look before you open",
      paragraphs: [
        "You can't tell where a QR code goes by looking at it, and that is why cheats like them. Some paste their own sticker over the one on a parking meter or a shop counter. This page shows the site's name on its own line, before the long address, and warns you about common tricks.",
      ],
      table: {
        caption: "What the warnings are about",
        head: ["What you see", "Why to be careful"],
        rows: [
          ["mybank.com@evil.example", "The real site is what follows the @"],
          ["bit.ly and similar", "The final address is hidden"],
          ["http and not https", "What you type can be read on the way"],
          [
            "Letters from another alphabet",
            "A name that only looks like a known one",
          ],
          ["Numbers in place of a name", "Honest businesses rarely do this"],
        ],
      },
    },
    {
      heading: "UPI codes: scanning is for paying",
      paragraphs: [
        "A common fraud in India goes like this. Someone “buys” what you are selling online and sends a QR code so that you can receive the money. Scanning it and entering your UPI PIN sends money from your account to theirs. You never need a scan or a PIN to receive money. For a UPI code, this page shows the name, the UPI ID and the amount, so you can see what it would do.",
        "The name in the code can be anything its maker typed. The name that your payment app shows after checking with the bank is the one that counts.",
      ],
    },
    {
      heading: "If no code is found",
      paragraphs: [
        "Crop the picture so that the code fills most of it, and keep the white margin. Take a new photo straight on, in even light and without glare. One code is read at a time, so cut the picture if there are several. Codes with a big logo, or with pale colours, may not be readable at all. Ordinary barcodes with stripes aren't read here.",
      ],
    },
    {
      heading: "The camera stays private",
      paragraphs: [
        "The camera is on only after you press the button. It stops when a code is found, when you press Stop or when you leave the tab. Each frame is checked on your device and thrown away. To take back the permission, use the icon beside the address in your browser.",
      ],
    },
  ],
  useCases: [
    "Reading a code from an email or a PDF on your computer.",
    "Checking a link on a poster or a parking sticker first.",
    "Finding the Wi-Fi password inside a code.",
    "Testing codes you have made before printing them.",
  ],
  faq: [
    {
      question: "Can I scan a QR code from a screenshot?",
      answer:
        "Yes. Paste it, drop it or choose the file. PNG, JPG and WebP work in every browser.",
    },
    {
      question: "Is it safe to scan a QR code?",
      answer:
        "Reading it is. The risk comes from opening the link or paying, so this page shows you the content first.",
    },
    {
      question: "Are my pictures uploaded?",
      answer: "No. The reader is a small program that runs in your browser.",
    },
    {
      question: "Why does the camera not start?",
      answer:
        "Your browser may have blocked it. Allow the camera for this site, and close other apps that are using it.",
    },
    {
      question: "How do I get a Wi-Fi password from a QR code?",
      answer:
        "Scan the code or its screenshot. The network's name and password appear, each with a Copy button.",
    },
  ],
});
