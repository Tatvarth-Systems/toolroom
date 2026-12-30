import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the unpaid amount, including VAT.",
    "Give the agreed due date. If you never agreed one, enter the date the customer got the invoice or the work, whichever is later.",
    "Enter the date you were paid, or today's date if you're still waiting.",
    "Keep the rate set by law, unless your contract has its own interest rate.",
    "Copy the message and send it to the customer.",
  ],
  sections: [
    {
      heading: "What the law lets you claim",
      paragraphs: [
        "When another business pays you late, you can charge interest at 8% a year plus the Bank of England base rate. You can also charge a fixed sum for the trouble of chasing the money. You don't need to have mentioned either on the invoice or in your terms.",
        "Say an invoice for £2,400 was due on 30 September 2026 and was still unpaid on 15 December. That is 76 days. At 11.75% the interest comes to £58.72. Add the £70 fixed sum and you can ask for £128.72 on top of the bill.",
      ],
      formula: ["Interest = unpaid amount × yearly rate × days late ÷ 365"],
    },
    {
      heading: "Which base rate to use",
      paragraphs: [
        "This is where most people slip. You don't use today's rate. For interest that starts between January and June, the law uses the Bank of England rate on 31 December before it. For July to December, it uses the rate on 30 June. That rate then stays fixed for the debt.",
        "So when the Bank raised its rate to 4% in November 2026, debts that fell late in the second half of that year stayed at 11.75%. The calculator picks the right date for you.",
      ],
      table: {
        caption: "Statutory interest by the date it starts",
        head: ["Interest starts", "Base rate used", "Rate you can charge"],
        rows: [
          ["January to June 2024", "5.25%", "13.25%"],
          ["July to December 2024", "5.25%", "13.25%"],
          ["January to June 2025", "4.75%", "12.75%"],
          ["July to December 2025", "4.25%", "12.25%"],
          ["January to June 2026", "3.75%", "11.75%"],
          ["July to December 2026", "3.75%", "11.75%"],
          ["January to June 2027", "4%", "12%"],
        ],
      },
    },
    {
      heading: "The fixed sum for each late payment",
      paragraphs: [
        "The amount depends on the size of the debt, and you can claim it once for each late payment. Five late invoices can mean five fixed sums. If chasing the money cost you more than this, you can ask for your other reasonable costs too.",
      ],
      table: {
        caption: "Fixed sum by size of debt",
        head: ["Unpaid amount", "Fixed sum"],
        rows: [
          ["Up to £999.99", "£40"],
          ["£1,000 to £9,999.99", "£70"],
          ["£10,000 or more", "£100"],
        ],
      },
    },
    {
      heading: "When a payment counts as late",
      paragraphs: [
        "If you agreed a date, the payment is late the day after it. Agreed terms are normally up to 60 days between businesses, or longer if that is fair to both sides. Public bodies should pay within 30 days.",
        "If you agreed nothing, the payment is late 30 days after the customer receives the invoice, or after you deliver the goods or do the work if that comes later.",
        "These rules cover sales from one business to another. They don't apply when your customer is a private person.",
      ],
    },
    {
      heading: "Asking without losing the customer",
      paragraphs: [
        "Many people use the figure as a nudge and not as a bill. A message that states the interest and says it will be dropped if payment arrives this week often works. If you do decide to charge it, GOV.UK advises sending a new invoice that includes the interest.",
        "The rules may get tougher. A Commercial Payments Bill was before the House of Commons when we checked in December 2026, but it was not yet law.",
      ],
    },
  ],
  useCases: [
    "Freelancers waiting on an invoice that is weeks overdue.",
    "Small firms adding interest to a final reminder.",
    "Suppliers to councils and other public bodies.",
    "Overseas businesses with a late payer in the UK and a contract under UK law.",
    "Bookkeepers working out a claim before small claims court.",
  ],
  faq: [
    {
      question: "Can I charge interest if it isn't in my terms?",
      answer:
        "Yes. The right comes from the Late Payment of Commercial Debts (Interest) Act 1998, so it applies to business sales even when your contract says nothing about it.",
    },
    {
      question: "What if my contract has its own interest rate?",
      answer:
        "Then you use that rate and can't claim the one set by law. Choose In our contract and type it in. The fixed sum comes with the interest set by law, so the tool leaves it out.",
    },
    {
      question: "Do I work it out on the amount with VAT?",
      answer:
        "Yes. The Small Business Commissioner's guidance says to use the total including VAT, both for the interest and for choosing the fixed sum.",
    },
    {
      question: "Is the interest compound?",
      answer:
        "No. It is simple interest, so you charge it on the unpaid invoice only and never on earlier interest.",
    },
    {
      question: "Why is my figure slightly different from the GOV.UK example?",
      answer:
        "GOV.UK rounds the daily interest to the nearest penny before multiplying. This tool rounds once, at the end. Over a long delay that can differ by a few pence or pounds.",
    },
    {
      question: "Can I still claim after the customer has paid?",
      answer:
        "Yes. Paying the invoice late doesn't cancel the interest that had built up. Enter the date you were paid to see the figure.",
    },
  ],
});
