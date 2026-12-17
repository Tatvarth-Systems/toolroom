import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the amount. Commas, the rupee sign and paise are all fine.",
    "For several amounts, put each one on its own line or paste a column from a spreadsheet.",
    "Choose English or Hindi, and capital letters if your bank or format asks for them.",
    "Copy the words onto your cheque, invoice or receipt.",
  ],
  sections: [
    {
      heading: "How amounts are written in words in India",
      paragraphs: [
        "Indian documents count in thousand, lakh and crore. The words start with Rupees and end with Only, which makes it hard for anyone to add to them later. Paise go at the end, after “and”.",
      ],
      table: {
        caption: "Common amounts in words",
        head: ["Amount", "In words"],
        rows: [
          ["₹1,500", "Rupees One Thousand Five Hundred Only"],
          ["₹25,000", "Rupees Twenty Five Thousand Only"],
          ["₹1,00,000", "Rupees One Lakh Only"],
          [
            "₹1,25,750.50",
            "Rupees One Lakh Twenty Five Thousand Seven Hundred Fifty and Fifty Paise Only",
          ],
          ["₹10,00,000", "Rupees Ten Lakh Only"],
          ["₹2,35,00,000", "Rupees Two Crore Thirty Five Lakh Only"],
        ],
      },
    },
    {
      heading: "Filling in a cheque",
      paragraphs: [
        "Start writing at the far left of the line, leave no gaps between words, and draw a line through any space after “Only”. Many cheque leaves already have the word Rupees printed, so skip it there and begin with the number.",
        "Check that the words and the figures agree. Under section 18 of the Negotiable Instruments Act, if they differ, the amount in words is the one that counts. In practice a bank may simply return the cheque.",
      ],
    },
    {
      heading: "Lakh or lac, forty or fourty",
      paragraphs: [
        "Both “lakh” and “lac” are seen on paperwork, and this tool writes “lakh”. The spelling that trips people up most is forty, which has no “u”, though four and fourteen do. Ninety keeps its “e” and so does nineteen.",
        "Hindi is harder to do from memory, because every number up to 99 has its own word: 45 is पैंतालीस and 54 is चौवन. Choose हिन्दी to get the whole amount, ending in मात्र.",
      ],
    },
    {
      heading: "Doing a whole column from Excel",
      paragraphs: [
        "Excel has no built-in way to write rupees in words. Copy the column of amounts, paste it here, then press Copy for Excel. You get two columns, the amount and its words, ready to paste back. Up to 2,000 rows convert at once.",
        "If you only need the words for a bill, the [GST invoice generator](/tools/gst-invoice-generator) adds them for you.",
      ],
    },
    {
      heading: "Other currencies",
      paragraphs: [
        "Dollars, euros, pounds and the other currencies in the list are written in thousands, millions and billions, as readers abroad expect. Ten lakh dollars comes out as US Dollars One Million Only.",
      ],
    },
  ],
  useCases: [
    "Writing a cheque for an amount with lakh and paise in it.",
    "Filling in the amount line on a receipt, voucher or agreement.",
    "Preparing a sheet of salary or vendor payments with words for each row.",
    "Writing amounts in Hindi for government forms and local receipts.",
    "Billing a client abroad with the amount in millions.",
  ],
  faq: [
    {
      question: "How do I write 1.5 lakh in words?",
      answer:
        "Rupees One Lakh Fifty Thousand Only. Type the full figure, 150000, because the tool reads 1.5 as one rupee and fifty paise.",
    },
    {
      question: "Should I write “Only” at the end of a cheque amount?",
      answer:
        "Yes, it is good practice. It closes the line so nobody can add more words. Draw a line through the empty space after it as well.",
    },
    {
      question: "How do I write paise in words?",
      answer:
        "Add them after the rupees with “and”. ₹500.75 is Rupees Five Hundred and Seventy Five Paise Only. Anything smaller than a paisa is rounded.",
    },
    {
      question: "What is the largest amount this can write?",
      answer:
        "₹1 lakh crore, which is a one followed by twelve zeros. Beyond that, browsers can't be relied on to keep the paise exact.",
    },
    {
      question: "Is it lakh or lakhs in an amount in words?",
      answer:
        "Use lakh and crore without an “s” in a written amount, the same way you write five hundred and not five hundreds. “Lakhs of rupees” is fine in ordinary sentences.",
    },
  ],
});
