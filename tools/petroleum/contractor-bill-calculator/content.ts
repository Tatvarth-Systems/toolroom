import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the value of all work done so far, before GST.",
    "Enter the value paid for in earlier bills.",
    "Set GST, income tax and cess as the contract and your finance office have them.",
    "Add retention, the advance to recover and any damages.",
    "Read the net payable and copy the lines into your note.",
  ],
  sections: [
    {
      heading: "Before the bill goes to finance",
      paragraphs: [
        "The fourth running bill of a pipeline contractor lies on the desk of the engineer-in-charge. The quantities are checked. Now come the deductions, and here bills travel back and forth: tax taken on the wrong amount, retention forgotten, cess counted twice. A clean sheet saves a week.",
        "Take work of ₹42,50,000 to date, with ₹30,00,000 already billed. This bill is for ₹12,50,000. With 18% GST it is ₹14,75,000. After the deductions in the table, ₹12,25,000 goes to the contractor.",
      ],
      table: {
        caption: "The example, line by line",
        head: ["Line", "Counted on", "Amount"],
        rows: [
          ["Work in this bill", "–", "₹12,50,000"],
          ["GST, 18%", "Value before GST", "₹2,25,000"],
          ["Retention, 5%", "Value before GST", "₹62,500"],
          ["Income tax, 2%", "Value before GST", "₹25,000"],
          ["GST at source, 2%", "Value before GST", "₹25,000"],
          ["Labour cess, 1%", "Value before GST", "₹12,500"],
          ["Advance recovered", "As agreed", "₹1,25,000"],
          ["Net payable", "–", "₹12,25,000"],
        ],
      },
    },
    {
      heading: "Two taxes at source, one bill",
      paragraphs: [
        "Income tax is deducted under section 393(1) of the Income-tax Act, 2025, which replaced the old section 194C in April 2026. The rate is 1% for an individual or a Hindu undivided family and 2% for others. When GST stands on its own line, it is taken on the value before GST. The [TDS calculator](/tools/tds-calculator) covers yearly limits and a missing PAN.",
        "GST at source is a separate matter. Section 51 of the CGST Act makes PSUs and government offices hold back 2% when the contract is above ₹2.5 lakh before GST. The value of the whole contract counts, not that of one bill. Neither of the two is a cost to the contractor, who gets both back as a credit.",
      ],
    },
    {
      heading: "Cess and retention",
      paragraphs: [
        "Building and other construction work bears a cess for the welfare of its workers. A notification of 8 May 2026 under the Code on Social Security set it at 1% of the cost of construction. Whether GST belongs to that cost is argued over, and offices differ. The page offers both. Supply contracts and pure services don't bear it.",
        "Retention is security for defects. The central Manual for Procurement of Works of 2025 calls 5% of each running bill usual. Half goes back when the work is taken over, and the rest after the defect liability period. If your contract sets a limit in rupees, enter it with the amount already held. The page then stops at the limit.",
      ],
      formula: [
        "Net payable = Value + GST − Retention − TDS − GST TDS − Cess − Recoveries",
      ],
    },
    {
      heading: "Damages and other recoveries",
      paragraphs: [
        "Damages for delay come off what is paid. They don't lower the value on which the taxes are counted on this page. Work them out with the [liquidated damages calculator](/tools/liquidated-damages-calculator). An advance is recovered from the payment too, so it never changes the value of the work.",
      ],
    },
  ],
  useCases: [
    "Engineers-in-charge who pass running bills.",
    "Finance staff who check a contractor's sheet.",
    "Contractors who want to know what will reach the bank.",
    "Site offices that prepare a final bill.",
  ],
  faq: [
    {
      question: "Is TDS taken on GST as well?",
      answer:
        "Not when GST is shown on a separate line. If the bill is one lump sum with GST inside, income tax is deducted on the full amount.",
    },
    {
      question: "When does the 2% GST at source apply?",
      answer:
        "When a PSU, a government office or another notified body pays for a contract of more than ₹2.5 lakh, GST not counted. Private companies don't deduct it.",
    },
    {
      question: "Does the contractor lose the cess?",
      answer:
        "Yes. Unlike the taxes at source, the cess is a cost. It goes to the state board for construction workers. A careful contractor has it in the rates.",
    },
    {
      question: "Can retention be replaced by a bank guarantee?",
      answer:
        "Often. The central manual allows it once half of the limit has been held, and again at the full limit. Check the special conditions of your contract.",
    },
    {
      question: "Is this enough for a final bill?",
      answer:
        "For the sum, yes. A final bill also needs no-claim papers, material accounts and the release of securities, which no calculator can check.",
    },
  ],
});
