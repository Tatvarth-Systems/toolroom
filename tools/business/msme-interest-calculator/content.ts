import { defineContent } from "@/catalog/types";
import { formatDay, parseDay } from "@/lib/dates";
import { formatPercent } from "@/lib/money";

import { BANK_RATES } from "./bank-rates";
import { RATE_MULTIPLE } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter the unpaid bill and the day the buyer accepted the goods or work.",
    "Say whether you agreed payment terms in writing, and for how many days.",
    "Enter the day you were paid, or press Use today if you are still waiting.",
    "Read the interest and the total now due.",
    "Download the month-by-month table and attach it to your reminder or claim.",
  ],
  sections: [
    {
      heading: "What the law gives you",
      paragraphs: [
        "If you are a registered micro or small enterprise and a buyer pays late, section 16 of the MSMED Act, 2006 entitles you to interest. It is charged at three times the RBI Bank Rate and compounded every month. You don't need an interest clause in your contract, and a contract that rules interest out doesn't take the right away.",
        "With the Bank Rate at 6.25%, that is 18.75% a year. On ₹1,00,000 the first full month comes to ₹1,562.50.",
      ],
      formula: [
        "Yearly rate = 3 × RBI Bank Rate",
        "Interest each month = Balance × Yearly rate ÷ 12",
        "Next month's balance = Balance + Interest",
      ],
    },
    {
      heading: "When the interest starts",
      paragraphs: [
        "With nothing agreed in writing, the buyer has 15 days from the day they accept the goods or services. With a written agreement, they have the agreed number of days, but never more than 45. A purchase order that says 90 days counts as 45.",
        "Acceptance normally means the day of delivery, or the day the work was done. If the buyer objects in writing within 15 days, it moves to the day you sort the problem out.",
      ],
      table: {
        caption: "Last day to pay for goods accepted on 1 June",
        head: ["Terms", "Last day to pay", "Interest runs from"],
        rows: [
          ["Nothing in writing", "16 June", "17 June"],
          ["30 days in writing", "1 July", "2 July"],
          ["45 days in writing", "16 July", "17 July"],
          ["90 days in writing", "16 July", "17 July"],
        ],
      },
    },
    {
      heading: "A worked example",
      paragraphs: [
        "You delivered goods worth ₹2,50,000 on 1 June 2026 with no written terms. The last day to pay was 16 June. The buyer pays on 15 December, 182 days late. RBI's Bank Rate moved from 5.5% to 5.75% in October and to 6.25% in December, so the yearly rate runs from 16.5% up to 18.75%. The interest comes to ₹21,743.22.",
      ],
    },
    {
      heading: "Which Bank Rate to use when it changes",
      paragraphs: [
        "The Act says three times the Bank Rate notified by RBI, but not what to do when the rate moves during the delay. By default this calculator uses the rate in force on each day, which follows RBI's changes as they happen. Some people use one rate for the whole period, so you can switch to that too. If you are filing a claim, ask your adviser which one your council expects.",
        "These are the rates behind the calculation, each taken from RBI's own circular.",
      ],
      table: {
        caption: "RBI Bank Rate since May 2020 and the interest it gives",
        head: ["In force from", "Bank Rate", "Three times"],
        rows: [...BANK_RATES]
          .reverse()
          .map((entry) => [
            formatDay(parseDay(entry.from)!),
            formatPercent(entry.rate),
            formatPercent(entry.rate * RATE_MULTIPLE),
          ]),
      },
    },
    {
      heading: "Who can claim, and who can't",
      paragraphs: [
        "The right belongs to micro and small enterprises that make goods or provide services and hold a Udyam registration. Medium enterprises aren't covered. Retail and wholesale traders can get a Udyam number, but the government opened that to them for bank lending, and facilitation councils have turned down their delayed payment claims.",
        "The buyer can be of any size. If a reminder with the interest worked out doesn't help, you can file a case with your state's facilitation council through the government's MSME ODR portal, odr.msme.gov.in. It has replaced MSME Samadhaan for new cases.",
      ],
    },
    {
      heading: "Why buyers should care",
      paragraphs: [
        "Late payment costs the buyer twice. The interest can't be claimed as a business expense. And under section 37(2)(g) of the Income-tax Act, 2025, which took over from section 43B(h), a bill to a micro or small enterprise that goes past the time limit is deducted only in the year it is paid.",
      ],
    },
  ],
  useCases: [
    "Small manufacturers chasing a large company for an overdue bill.",
    "Service firms adding interest to a final reminder.",
    "Suppliers preparing a claim for the facilitation council.",
    "Buyers working out what they owe before settling.",
    "Accountants preparing the MSME dues note for year-end accounts.",
    "Auditors checking a client's interest provision.",
  ],
  faq: [
    {
      question: "What is the MSME interest rate for late payment now?",
      answer:
        "18.75% a year, compounded monthly. That is three times the RBI Bank Rate of 6.25%, in force since 4 December 2026. The rate changes whenever RBI changes the Bank Rate.",
    },
    {
      question: "Is the Bank Rate the same as the repo rate?",
      answer:
        "No. The Bank Rate is a separate figure, usually a little higher than the repo rate. The MSMED Act uses the Bank Rate, so taking the repo rate gives you less than you are owed.",
    },
    {
      question: "Can we agree on 60 or 90 days in the contract?",
      answer:
        "You can write it, but it won't hold for this purpose. The Act caps the credit period at 45 days from acceptance. Interest starts on day 46 whatever the purchase order says.",
    },
    {
      question: "Do I need Udyam registration to claim interest?",
      answer:
        "Yes, the Act protects suppliers who are registered. Register before you supply if you can, because courts have refused to apply the benefit to supplies made before registration.",
    },
    {
      question: "How do I handle part payments?",
      answer:
        "This calculator covers one bill settled in one go. With part payments the order in which money goes to interest and principal changes the answer, so ask an accountant to prepare that statement.",
    },
    {
      question: "Is the interest worked out on the amount with GST?",
      answer:
        "The Act talks about the amount due to the supplier, and the bill the buyer has to pay includes GST. Most suppliers therefore use the full invoice value. Enter the lower figure if you want to claim on the taxable value only.",
    },
  ],
});
