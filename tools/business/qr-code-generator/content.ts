import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what the code should hold: a link, Wi-Fi, a contact or text.",
    "Fill in the details. The code changes as you type.",
    "Set the colours, and stronger protection if the code will get worn.",
    "Download a PNG for screens or an SVG for print.",
    "Scan it with your own phone before you print many copies.",
  ],
  sections: [
    {
      heading: "These codes don't expire",
      paragraphs: [
        "Some websites give you a code that points to their own address, which then sends people on to yours. They can count scans that way, but they can also switch the code off when a trial ends, after you have printed a thousand menus. The code made here holds your link itself. Nothing stands in between, so it works for as long as your page does.",
        "The other side of this is that a printed code can't be changed, and scans aren't counted. If your address may change, make the code for a page on your own site that you can redirect later.",
      ],
    },
    {
      heading: "A code for guest Wi-Fi",
      paragraphs: [
        "Put the code on the wall and visitors join without typing a password. Type the network name exactly as phones show it. The cameras of recent iPhones and Android phones offer to join when they see the code. Anyone who scans it can also read the password, so use a guest network and not the one your billing computer is on.",
      ],
    },
    {
      heading: "Printing it at the right size",
      paragraphs: [
        "A rough rule is that a code can be scanned from about ten times its width. Keep the empty margin around it, since scanners need that to find the edges. It is part of the downloaded file. Use the SVG for print, because it stays sharp at any size.",
      ],
      formula: ["Width of the code = Scanning distance ÷ 10"],
      table: {
        caption: "How large to print",
        head: ["Where", "Scanned from", "Width"],
        rows: [
          ["Visiting card, bill", "20 cm", "2 cm"],
          ["Table card, menu", "30 cm", "3 cm"],
          ["Poster", "1 m", "10 cm"],
          ["Shop window or stage", "3 m", "30 cm"],
        ],
      },
    },
    {
      heading: "Colours and damage",
      paragraphs: [
        "The squares must be clearly darker than the background, and the page warns you if they aren't. Avoid a glossy cover under a lamp.",
        "Every code holds spare data, so it can be read when part of it is dirty or torn. Normal protection survives about 15% damage and the strongest about 30%. More protection also means more and smaller squares, so for clean indoor use the normal level scans best.",
      ],
    },
    {
      heading: "Keep it short",
      paragraphs: [
        "The longer the content, the finer the pattern. A short link gives large squares that even an old phone reads at once. With normal protection a code can hold 2,331 bytes, but a code that full is hard to scan. For contacts, fill in only what people need. To take payments, use the [UPI QR code generator](/tools/upi-qr-code-generator), and for product labels the [barcode generator](/tools/barcode-generator).",
      ],
    },
  ],
  useCases: [
    "Linking a menu, a form or a review page from a printed card.",
    "Letting guests join the Wi-Fi at home, a café or an office.",
    "Putting your contact details on a visiting card.",
    "Adding a link to a poster or a slide.",
  ],
  faq: [
    {
      question: "Are the QR codes really free?",
      answer:
        "Yes, for any use, including commercial. There is no limit and no logo added.",
    },
    {
      question: "Do the codes expire?",
      answer:
        "No. The content is in the pattern itself, so there is nothing that can be switched off.",
    },
    {
      question: "Can I see how many people scanned it?",
      answer:
        "Not from the code. Add a tag such as `?from=poster` to your link and look at your own website's statistics.",
    },
    {
      question: "Can I put a logo in the middle?",
      answer:
        "Not here. A logo covers part of the pattern and is a frequent reason for codes that don't scan.",
    },
    {
      question: "Is my Wi-Fi password sent anywhere?",
      answer:
        "No. The code is drawn on your device. Nothing you type is uploaded or saved.",
    },
  ],
});
