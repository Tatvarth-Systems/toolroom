import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Code 128 for your own stock codes, or EAN-13 for a number from GS1.",
    "Type one product, or paste a list with code, name and price.",
    "Set the size of your label sheet, or of one label on a roll.",
    "Download the PDF and print one page at 100% size.",
    "Scan that page with your own scanner or phone before you print the rest.",
  ],
  sections: [
    {
      heading: "Which barcode do you need?",
      paragraphs: [
        "It depends on who will scan it. Inside your own shop or godown, any code works as long as your software knows it. On a product that other shops sell, the number must be yours alone anywhere in the world, so it has to come from GS1.",
      ],
      table: {
        caption: "Choosing a type",
        head: ["Type", "Holds", "Use it for"],
        rows: [
          [
            "Code 128",
            "Letters, digits, symbols",
            "Stock, shelves, assets, orders",
          ],
          [
            "EAN-13",
            "13 digits",
            "Products sold in shops in India and most countries",
          ],
          ["UPC-A", "12 digits", "Products sold in shops in the US and Canada"],
        ],
      },
    },
    {
      heading: "We draw the barcode. GS1 gives the number",
      paragraphs: [
        "No website can make up a valid retail number for you. In India, only GS1 India issues them. You register your company, pay a subscription and get a block of numbers that usually starts with 890. Type one here to turn it into a label.",
        "Be careful with sellers of cheap single EAN codes. The number may be registered to another company, and a marketplace or a supermarket can reject your product for it. If you sell only from your own counter, you don't need a GS1 number at all. Make up a code such as KPW-CARTON-042 and use Code 128.",
      ],
    },
    {
      heading: "The last digit checks the others",
      paragraphs: [
        "The thirteenth digit of an EAN is worked out from the first twelve, so a scanner notices a misread. From the left, multiply the digits by 1 and 3 in turn and add them up. The check digit takes the sum to the next multiple of 10. Leave it off and the tool adds it. Type it and the tool checks it.",
      ],
      formula: [
        "950110153000 → 9 + 15 + 0 + 3 + 1 + 0 + 1 + 15 + 3 + 0 + 0 + 0 = 47",
        "Check digit = 50 − 47 = 3",
      ],
    },
    {
      heading: "Sizes that scan",
      paragraphs: [
        "At normal size, an EAN-13 is 37.3 mm wide with its blank margins, and its thinnest bar is 0.33 mm. GS1 lets you shrink it to 80%, which is about 30 mm. The tool makes the bars as wide as your label allows and warns you when they go below the limit.",
        "Code 128 grows with the text. Eight letters fit on a 38 mm label, but thirty don't. Pairs of digits take half the room of letters, so a code made mostly of digits prints wider bars in the same space.",
      ],
    },
    {
      heading: "Printing labels that work first time",
      paragraphs: [
        "Print at 100% or Actual size. Fit to page shrinks the bars and moves every label off its sticker. On A4 sheets, copy the numbers of labels, margin and gap from the packet, then test on plain paper held against the sticker sheet. If a sheet is half used, fill in Labels already used and printing starts at the next free one.",
        "For a label printer, choose Label printer and type the size of one label. The bars are then set to whole dots of a 203 dpi printer, the common kind, which keeps them even. Print black on white. Red bars look clear to you, but a laser scanner can't see them.",
      ],
    },
  ],
  useCases: [
    "Shops that label loose or repacked goods for their billing counter.",
    "Online sellers who need stock code labels for a shelf or a warehouse.",
    "Brands with GS1 numbers preparing artwork for packaging.",
    "Offices putting tags on laptops, chairs and files.",
    "Libraries and schools numbering books.",
  ],
  faq: [
    {
      question: "Are these barcodes free to use on products I sell?",
      answer:
        "The drawings are free, with no limit and no watermark. A Code 128 with your own code is yours to use. An EAN-13 or UPC-A needs a number registered to your business with GS1.",
    },
    {
      question: "Does a barcode starting with 890 mean made in India?",
      answer:
        "No. It means the number was issued by GS1 India. The goods can be made anywhere, and Indian-made goods can carry numbers from other countries.",
    },
    {
      question: "Is the price stored in the barcode?",
      answer:
        "No. The barcode holds only the code. The scanner types that code into your billing software, which looks up the price. The price on the label is printed for people to read.",
    },
    {
      question: "How do I make barcodes from an Excel sheet?",
      answer:
        "Put code, name and price in three columns, copy them and paste them under A list. If Excel has dropped the 0 at the start of a code, format that column as Text first. You can make labels for 500 products at a time.",
    },
    {
      question: "Why won't my barcode scan?",
      answer:
        "Usually the bars are too thin, the blank space beside them is cut off, or the print is faded or shiny. Use a wider label, keep the white margins and print in solid black. Some old scanners also have Code 128 turned off in their settings.",
    },
    {
      question: "PNG, SVG or PDF: which should I use?",
      answer:
        "PDF for printing labels. SVG for packaging artwork, since it stays sharp at any size. PNG for Word, Excel or a web page. Don't stretch a PNG wider, because uneven bars are hard to scan.",
    },
    {
      question: "Can I scan these with a phone?",
      answer:
        "Yes, with a barcode scanning app, and many phone cameras read them too. It is a good way to test a printed label before you make hundreds.",
    },
  ],
});
