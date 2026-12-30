import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the home price and your down payment, as a percentage or in dollars.",
    "Add the rate from your lender and say whether it is fixed or variable.",
    "Choose the amortization, the term and how often you want to pay.",
    "Read the payment, the insurance and what is left to renew when the term ends.",
    "Try an accelerated schedule or a small extra amount to see what it saves.",
  ],
  sections: [
    {
      heading: "Why a Canadian mortgage needs its own calculator",
      paragraphs: [
        "Lenders in Canada compound interest on a fixed rate twice a year. A calculator made for the United States compounds it every month and shows a payment that is too high. On a mortgage of $556,740 at 4.5% over 25 years, the Canadian payment is $3,081.41 a month and the American sum gives $3,094.54.",
        "Variable rates are usually compounded monthly, so the switch at the top changes the payment too. Your mortgage offer states how interest is compounded.",
      ],
      formula: [
        "Fixed: rate per payment = (1 + yearly rate ÷ 2)^(2 ÷ payments per year) − 1",
        "Variable: rate per payment = (1 + yearly rate ÷ 12)^(12 ÷ payments per year) − 1",
      ],
    },
    {
      heading: "Down payment and mortgage insurance",
      paragraphs: [
        "The smallest down payment is 5% of the first $500,000 and 10% of the part above it. For a $600,000 home that makes $35,000. From $1.5 million you need 20%. With less than 20% down you pay for insurance that protects the lender, and the premium is normally added to the mortgage.",
        "The table shows how the premium steps down. The tool uses the rates of CMHC, the national housing agency. They depend on the loan as a share of the price.",
      ],
      table: {
        caption: "A $600,000 home at 4.5% fixed over 25 years",
        head: ["Down payment", "Insurance", "Monthly payment"],
        rows: [
          ["$35,000", "$22,600", "$3,252.21"],
          ["$60,000", "$16,740", "$3,081.41"],
          ["$90,000", "$14,280", "$2,901.75"],
          ["$120,000", "$0", "$2,656.67"],
        ],
      },
    },
    {
      heading: "What accelerated payments really do",
      paragraphs: [
        "Plain bi-weekly payments spread the same yearly amount over 26 payments, so they save almost nothing. Accelerated ones take half of the monthly payment every two weeks. Because a year has 26 fortnights, you pay one extra month each year without much notice.",
        "With $60,000 down on the same home, that is $1,540.70 every two weeks. The mortgage ends more than three years early and costs $55,761 less in interest, if the rate stayed the same throughout.",
      ],
    },
    {
      heading: "Term, renewal and the stress test",
      paragraphs: [
        "The amortization is the time to clear the whole debt. The term is how long your rate and contract last, often five years. When it ends, you renew what is left at the rates of that day. In the example, $488,798 is still owed after five years, and $116,942 of what you paid was interest.",
        "Federally regulated banks also check that you could cope with a higher rate: yours plus 2 points, or 5.25% if that is higher. At 4.5% you are tested at 6.5%, or $3,729 a month in the example. Lenders look at your income, other debts, property tax and heating as well.",
      ],
    },
  ],
  useCases: [
    "Checking the payment in a lender's or broker's offer.",
    "Deciding whether to wait until you have 20% down.",
    "Comparing 25 and 30 years on a first home.",
    "Seeing how much you will have to renew in five years.",
    "Choosing between monthly and accelerated bi-weekly payments.",
  ],
  faq: [
    {
      question: "Who can take 30 years with less than 20% down?",
      answer:
        "First-time buyers, and anyone who buys a newly built home. For everyone else an insured mortgage stops at 25 years. The longer time adds 0.2% to the premium. With 20% or more down, the lender sets the limit.",
    },
    {
      question: "Is sales tax charged on mortgage insurance?",
      answer:
        "Yes, in Ontario, Quebec and Saskatchewan, according to CMHC. It can't be added to the mortgage, so you pay it in cash when the purchase closes. This calculator doesn't include it.",
    },
    {
      question: "What costs are missing from the payment?",
      answer:
        "Property tax, home insurance, heating and condo fees. At closing you also pay land transfer tax in most provinces and legal fees. Ask for the property tax bill before you make an offer.",
    },
    {
      question: "Can I pay extra whenever I want?",
      answer:
        "Up to a limit. Most mortgages let you raise payments or pay a lump sum by a set percentage each year. Above that you pay a penalty, which can be thousands of dollars on a fixed rate. Your contract names the limit.",
    },
    {
      question: "Why does my lender's figure differ by a few cents?",
      answer:
        "Lenders round each payment to the cent, and some count the exact days until the first one. Insurance from Sagen or Canada Guaranty may also be priced differently from CMHC's.",
    },
    {
      question: "Does the payment change on a variable rate?",
      answer:
        "It depends on the contract. With some, the payment moves whenever the prime rate does. With others it stays the same and more of it goes to interest. The schedule here assumes that the rate never changes.",
    },
  ],
});
