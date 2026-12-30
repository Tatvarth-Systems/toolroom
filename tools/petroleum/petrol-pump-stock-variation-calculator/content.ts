import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose petrol or diesel, and work out each product on its own.",
    "Enter the opening dip and everything received since then.",
    "Enter the sales by the meters, and the litres that were tested and poured back.",
    "Enter today's dip and the days in between.",
    "Compare the variation with both limits.",
  ],
  sections: [
    {
      heading: "At the inspection",
      paragraphs: [
        "The sales officer has the dips, the meter readings and a pile of invoices. The dealer waits. The question is short: does the fuel in the tank fit the papers? The sum is not hard, but the limits have several parts, and in the forecourt heat one of them is easily forgotten.",
        "Take petrol over 30 days. Opening 9,240 litres, received 36,000, sold by the meters 34,585, of which 150 were tested and poured back. The book says 10,805 litres, the dip 10,530. So 275 litres are missing, and up to 679 would be within the limits.",
      ],
    },
    {
      heading: "What the guidelines allow",
      paragraphs: [
        "IOCL, BPCL and HPCL share one set of Marketing Discipline Guidelines, last issued in October 2024. Point 5.1.11 sets the normal variation at 4% of the tank stock. Handling and evaporation losses are allowed for as well. They go by the quantity sold, with a lower rate for the part above an annual average of 600 KL.",
      ],
      table: {
        caption: "Allowances in the guidelines of 2024",
        head: ["Allowance", "Petrol (MS)", "Diesel (HSD)"],
        rows: [
          ["Operational variation, of tank stock", "4%", "4%"],
          ["Handling loss, sales up to 600 KL a year", "0.75%", "0.25%"],
          ["Handling loss, sales beyond that", "0.60%", "0.20%"],
        ],
      },
      formula: [
        "Book stock = Opening + Received − Shrinkage − (Meters − Testing)",
        "Variation = Dip − Book stock",
        "May be missing = 4% of the dip stock + Handling loss",
        "May be over = 4% of the dip stock",
      ],
    },
    {
      heading: "How this page reads them",
      paragraphs: [
        "The 600 KL are shared out by days, so 30 days count for about 49 KL. The loss allowance is used only when fuel is missing, because evaporation can't add any. The text of the guidelines leaves room on both points, so agree with your office if a case is close.",
        "Where the invoice carries a shrinkage or temperature allowance, enter its percentage. The guidelines find it by dividing the allowance per KL by the net price per KL. In their sample for a hill station, that gives 0.63% for petrol and 0.39% for diesel.",
      ],
    },
    {
      heading: "Missing and over are not treated alike",
      paragraphs: [
        "More fuel than the papers show is the graver finding, as it may point to product from elsewhere. Beyond the limit, sales and supplies stop at once and samples go to the laboratory. If fuel is missing beyond the limit, samples are drawn too, but sales go on while the dealer explains.",
        "Before anyone writes that down, dip again. Look for water, for a delivery entered on the wrong day, for testing that was not booked, and for a nozzle that gives too much. Loads that arrived short belong in the [tank lorry calculator](/tools/tank-lorry-shortage-calculator).",
      ],
    },
  ],
  useCases: [
    "Sales officers during an inspection.",
    "Dealers who check themselves every morning.",
    "Managers who compare several months of one tank.",
    "Accountants who close the books of an outlet.",
  ],
  faq: [
    {
      question: "Is the 4% taken from sales or from stock?",
      answer:
        "From the stock in the tank. Annexure 9 compares the book with the dip, plus or minus 4% of the dip. With a nearly empty tank, the limit is therefore very small.",
    },
    {
      question: "Can I add two tanks of the same product?",
      answer:
        "Yes, if the same nozzles draw from both or if sales can't be split. Add the dips and use the total. For separate nozzles, work out each tank by itself.",
    },
    {
      question: "What if the meters were reset or replaced?",
      answer:
        "Work out the sales in two parts, before and after, and enter the sum. Note the readings of both meters, as the inspection record will need them.",
    },
    {
      question: "Do these limits hold for private brands?",
      answer:
        "No. They come from the three public sector companies. Private brands and other countries have their own rules. The book stock itself is worked out in the same way everywhere.",
    },
    {
      question: "Is the result valid for an inspection?",
      answer:
        "It is a check, not a record. The company's own form and the officer's findings count. No outlet name or code is asked for, and nothing is stored.",
    },
  ],
});
