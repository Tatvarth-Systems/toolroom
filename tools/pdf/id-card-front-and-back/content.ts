import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Add a photo or scan of the front, then one of the back. PDF files work too.",
    "Drag the four dots onto the corners of the card. A crooked photo gets straightened.",
    "Choose the type of card. ID, bank and PAN cards share the same size.",
    "Pick paper, layout and number of copies, and gray if you want it to look like a photocopy.",
    "Press Save PDF and print it at 100%.",
  ],
  sections: [
    {
      heading: "The photocopy, without the copier",
      paragraphs: [
        "Banks, landlords, mobile shops and offices like to have both sides of an ID on one page. A copier does that if you turn the card over by hand. With a phone you end up with two crooked photos in different sizes, each with a bit of table around it.",
        "Here you mark the corners of the card in each photo. What lies between them is pulled straight, even if you held the phone at an angle, and set on the sheet at the size of the real card. Lay the printed page next to your card, and the two should match.",
      ],
    },
    {
      heading: "Tips for a photo that gets accepted",
      paragraphs: [
        "Lay the card on a dark, plain surface near a window and switch off the flash, because it leaves a white spot on the plastic. Hold the phone above the middle of the card, and make sure that the small print is sharp before you go on.",
        "If front and back are on the same picture, as in many scans and downloaded cards, open the picture once and use the button for the second side. Then put the dots around the other half. For PDF files with several pages, pick the page above the picture.",
      ],
    },
    {
      heading: "Real size or larger",
      paragraphs: [
        "Most ID cards, bank cards, driving licences and PAN cards follow one standard: 85.6 by 54 mm. That is also the size of the prints. If the small print is hard to read on paper, choose 150% or 200%, as some offices ask for an enlarged copy.",
        "Print windows like to shrink pages a little. Choose Actual size or 100%, or the card comes out too small.",
      ],
      table: {
        caption: "Card sizes you can choose",
        head: ["Card", "Size in mm"],
        rows: [
          ["ID card, bank card, driving licence, PAN card", "85.6 × 54"],
          ["Passport, one page", "125 × 88"],
          ["Older and larger ID cards (ID-2)", "105 × 74"],
        ],
      },
    },
    {
      heading: "Before you hand it over",
      paragraphs: [
        "A copy of your ID can be misused, so write on it what it is for. [ID Card Watermark](/tools/id-card-watermark) puts a line such as For rent application only across the picture. If you share an Aadhaar card and the full number isn't required, cover the first eight digits with [Aadhaar Masking](/tools/aadhaar-masking) first.",
        "Your photos are opened and straightened on your own device. They aren't uploaded, and nothing is kept when you close the page. This tool makes copies of cards you may copy. It can't make a valid ID, and a printout doesn't replace the card.",
      ],
    },
  ],
  useCases: [
    "Applications for a bank account, SIM card or flat that ask for both sides.",
    "Students who upload an ID as one PDF for an exam or hostel.",
    "Hotels and offices that file one page per guest or employee.",
    "Anyone who needs a paper copy but has only a phone.",
  ],
  faq: [
    {
      question: "How do I print an ID card in its original size?",
      answer:
        "Keep Real size, save the PDF and print it with Actual size or 100% in the print window. Measure the printed card: it should be 85.6 mm wide.",
    },
    {
      question: "Can I use only one side?",
      answer:
        "Yes. Add the front and leave the back empty. Passport pages work the same way.",
    },
    {
      question: "My upload form wants a file below 200 KB. What now?",
      answer:
        "Save the PDF here, then make it smaller with Compress PDF to Size, which aims at an exact limit.",
    },
    {
      question: "Is it safe to use with my ID?",
      answer:
        "The picture is handled in your browser and isn't sent anywhere. Nothing is stored either, so the picture is gone when you close the page.",
    },
    {
      question: "Can I put several copies on one sheet?",
      answer:
        "Yes. At real size, four copies of front and back fit on an A4 sheet.",
    },
  ],
});
