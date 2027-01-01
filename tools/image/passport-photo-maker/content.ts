import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the country and document, or Another size to type millimeters.",
    "Drop a photo with some space around the head and shoulders.",
    "Move and resize the area until the chin sits on the lowest dashed line and the top of the head between the two upper ones.",
    "Press Download for the digital file.",
    "For prints, tick the sheet option, pick your paper and download the sheet.",
  ],
  sections: [
    {
      heading: "Getting the head size right",
      paragraphs: [
        "Most rejected photos fail on the size of the head. Offices measure from the chin to the crown, which is the top of the skull and not the top of the hair. Visas for the United States are an exception, where the hair counts. The guide shows both ends of the official range: with the chin on the lowest line, the crown has to lie between the two lines above it.",
        "If the head is too large even with the widest crop, the photo was taken too close. Take it again from about one and a half meters away and leave room above the hair. A crop can always be tighter, but it can't add what the camera didn't see.",
      ],
      table: {
        caption: "Printed size and head height",
        head: ["Document", "Photo", "Head"],
        rows: [
          ["India, passport", "35 × 45 mm", "80–85% of the height"],
          ["United States", "51 × 51 mm (2 × 2 in)", "50–69% of the height"],
          ["United Kingdom", "35 × 45 mm", "29–34 mm"],
          ["Germany", "35 × 45 mm", "32–36 mm"],
          ["Australia", "35–40 × 45–50 mm", "32–36 mm"],
        ],
      },
    },
    {
      heading: "Some offices refuse edited photos",
      paragraphs: [
        "Several authorities, among them those of the United States, the United Kingdom and India, say that a photo must not be altered by software. That is aimed at retouching, filters and replaced backgrounds. This page does none of that: it cuts and scales, and leaves the face, the light and the background as they were.",
        "Even so, read the rules of your office first. For an online application in the United Kingdom you upload the uncropped photo, and Canada wants photos from a commercial photographer, which is why it isn't in the list. Inside Germany only photos sent digitally by a photographer or taken at the office are accepted.",
      ],
    },
    {
      heading: "Printing at home or in a shop",
      paragraphs: [
        "The sheet has 300 dots per inch and thin lines to cut along. A 10 × 15 cm print, the cheapest size in most photo shops, holds eight photos of 35 × 45 mm. Use photo paper, print at 100% and measure one photo with a ruler before cutting, because printers like to shrink a page to fit.",
      ],
    },
  ],
  useCases: [
    "Printing eight passport photos on one 10 × 15 cm sheet.",
    "Preparing a square photo for an Indian e-Visa or a US visa form.",
    "Checking whether the head in an existing photo has the right size.",
    "Making photos of an unusual size for a club card or a local permit.",
  ],
  faq: [
    {
      question: "What size is a passport photo in pixels?",
      answer:
        "At 300 dots per inch, 35 × 45 mm is 413 × 531 pixels and 2 × 2 inches is 600 × 600. Online forms often want other numbers: India's photo guidelines for passports ask for 630 × 810.",
    },
    {
      question: "Can it change the background to white?",
      answer:
        "No, and that is on purpose, because many offices reject replaced backgrounds. Stand about half a meter in front of a white wall in daylight, so that your shadow falls beside you.",
    },
    {
      question: "Will my photo be accepted?",
      answer:
        "Size and shape will be right. Expression, light, sharpness and background are judged by the office, so compare your photo with the samples in its own guide.",
    },
    {
      question: "Can I make a passport photo from a selfie?",
      answer:
        "Better not. At arm's length a phone makes the nose look larger and the ears smaller. Ask somebody to take the photo from one to two meters away with the main camera.",
    },
    {
      question: "Is my photo sent to a server?",
      answer:
        "No. It is cut in your browser and stays on your device. You can see in the network tools of your browser that no picture is sent.",
    },
  ],
});
