import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my estimate and add your business and the customer.",
    "List labor and materials as separate items, with hours or quantities.",
    "Set the last day the price stands. It starts at 30 days.",
    "Add tax if you charge it, and a deposit if you need money before you start.",
    "Download the PDF and send it. When the customer agrees, press Make the invoice.",
  ],
  sections: [
    {
      heading: "What an estimate promises",
      paragraphs: [
        "An estimate is your best guess at a price before you know everything about the job. The final bill can be a little higher or lower. That suits repairs, renovation and any work where you find out more once you open the wall.",
        "A quote is different. It is a fixed price, and once the customer accepts it you normally have to keep to it. So choose the word with care. If you know exactly what the work costs, a [quotation](/tools/quotation-generator) looks more certain to the customer.",
      ],
      table: {
        caption: "Estimate, quote and invoice",
        head: ["Paper", "When you send it", "Can the price change?"],
        rows: [
          ["Estimate", "Before the job, with some things unknown", "Yes"],
          ["Quote", "Before the job, with everything known", "No"],
          ["Invoice", "When payment is due", "No"],
        ],
      },
    },
    {
      heading: "How to price a job",
      paragraphs: [
        "Split the work into parts that you can count: hours, materials, travel, waste removal. Small parts are easier to guess well than one big number, and the customer sees where the money goes.",
        "The example is a sign fitter's job. The lettering is 420, six hours of fitting are 330, and two hours for removing the old letters are 110. That is 860 before tax. With 8.25% sales tax it comes to $930.95, and a deposit of 25% is $232.74.",
      ],
      formula: [
        "Estimated total = Labor + Materials + Tax",
        "Deposit = Estimated total × Deposit % ÷ 100",
      ],
    },
    {
      heading: "Words that prevent an argument",
      paragraphs: [
        "Say what is included, and also what isn't. Write down how far the price may move before you stop and ask. The example uses 10%, which is a common habit and not a law. Some places do have rules on written estimates, such as those for car repairs in many US states, so check what applies to your trade.",
        "Put an end date on it. Prices for wood, copper or fuel can change within weeks, and you don't want to be held to last year's figure.",
      ],
    },
    {
      heading: "From estimate to invoice",
      paragraphs: [
        "The PDF has a line where the customer signs. Once the work is done, open the estimate again and press Make the invoice. The customer, items and prices move to the [invoice generator](/tools/invoice-generator) inside your browser, and the estimate number goes in as the reference. Change the hours to what they really were before you send it.",
      ],
    },
  ],
  useCases: [
    "Builders, painters and plumbers pricing a job after a visit.",
    "Repair shops telling a customer the likely cost before they start.",
    "Cleaners and gardeners offering regular work.",
    "Designers who can't know the number of hours yet.",
  ],
  faq: [
    {
      question: "Is an estimate legally binding?",
      answer:
        "Usually not, because it says that the price may change. A signed estimate can still be used to show what both sides agreed, and some trades have their own rules. Keep the final bill close to it and explain any difference.",
    },
    {
      question: "How far can the final price be above the estimate?",
      answer:
        "There is no general rule. Many businesses use 10% to 15% and say so on the page. Ask the customer before you go past it, best in writing.",
    },
    {
      question: "Should I charge for an estimate?",
      answer:
        "Most trades don't for small jobs. If you need a long visit or have to take something apart, it is fair to charge, as long as you say so first.",
    },
    {
      question: "How large should the deposit be?",
      answer:
        "Enough to cover the materials you must buy. A quarter to a half is common. Some US states limit what a home improvement contractor may take up front, so check your state.",
    },
    {
      question: "Do my customer's details leave my computer?",
      answer:
        "No. The estimate and the PDF are made in your browser. Nothing is uploaded, and nothing is saved unless you ask for it.",
    },
  ],
});
