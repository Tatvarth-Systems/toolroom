import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter who prepared the solutions, and your lab if you like.",
    "Fill in one card for each solution with its strength and lot number.",
    "Say how long it is good for; the use-by date is worked out.",
    "Pick your label sheet, and how many labels on it are already used.",
    "Print on plain paper first, then on the labels at a scale of 100%.",
  ],
  sections: [
    {
      heading: "What a reagent label should say",
      paragraphs: [
        "An unlabelled flask is waste, because no one can trust it. A good label answers five questions: what is it, how strong is it, who made it, when, and until when may I use it? Auditors look for exactly these points, and the lot number leads back to the page in the notebook with weights and calculations.",
      ],
      table: {
        caption: "Example for a volumetric solution",
        head: ["Line", "Example"],
        rows: [
          ["Name and strength", "Hydrochloric acid 0.1 N"],
          ["Lot", "HCL-014"],
          ["Prepared", "30 Dec 2026"],
          ["Good for", "3 months"],
          ["Use by", "30 Mar 2027"],
          ["Hazard", "Corrosive"],
        ],
      },
    },
    {
      heading: "How long is a solution good for?",
      paragraphs: [
        "There is no single answer, so the page doesn't suggest one. It depends on the substance, the strength, the bottle and how often you open it. Follow the method or pharmacopoeia you work to, or your own records from restandardising. Dilute alkali takes up carbon dioxide, iodine escapes, and buffers grow mould, so these need shorter periods or fresh checks. The [titration calculator](/tools/titration-calculator) works out the new strength after a check.",
        "Months are counted by the calendar. Three months after 30 December is 30 March. If the day doesn't exist, the last day of that month is used.",
      ],
    },
    {
      heading: "What the QR code holds",
      paragraphs: [
        "The code contains the text of the label and nothing else. Any phone camera reads it, without an app, an account or a connection. That is handy when ink has run or when you want to paste the details into a log. It isn't a link, so it doesn't lead to a record in a system. On very small labels the squares would get too fine to scan, and the page leaves the code out and tells you.",
      ],
    },
    {
      heading: "Printing that hits the labels",
      paragraphs: [
        "Choose the sheet by the number and size of labels on its pack. In the print window, pick the same paper, a scale of 100% and no margins. Hold a print on plain paper behind the label sheet against a window to see if it lines up. A sheet that is half used can go in again: enter how many labels are gone, counted from the top left.",
        "Ink from inkjet printers runs when it meets solvents. A laser printer, or clear tape over the label, lasts longer in the lab.",
      ],
    },
    {
      heading: "Hazard words or a full GHS label",
      paragraphs: [
        "For a flask on your own bench, name, strength and a word such as “Corrosive” often do, but your site rules decide. For stock bottles and anything that leaves the lab, use the [GHS label maker](/tools/ghs-label-maker) with the codes of the data sheet.",
      ],
    },
  ],
  useCases: [
    "Label ten solutions in one print, each with its own date and lot.",
    "Replace handwritten tape by labels that all show the same details.",
    "Give each group a labelled bottle for the titration practical.",
  ],
  faq: [
    {
      question: "Are my labels saved?",
      answer:
        "No. Nothing is stored or sent, so the page starts afresh when you reload it. Save the sheet as a PDF from the print window if you want to print it again.",
    },
    {
      question: "My label sheet isn't in the list. What now?",
      answer:
        "Compare the size and number of labels, not the brand, since most makers share the same layouts. If nothing fits, print on plain paper with lines, cut the labels and fix them with clear tape.",
    },
    {
      question: "Why does the text get smaller?",
      answer:
        "The letters are as large as the space allows. Every extra line makes them smaller. If the text can't be read any more, the page says that it doesn't fit.",
    },
    {
      question: "Can I use a label printer with a roll?",
      answer:
        "Not directly, as the page prints whole sheets. You can save a sheet as SVG or PNG and cut a label out in another program.",
    },
  ],
});
