import { defineContent } from "@/catalog/types";
import { formatMoney } from "@/lib/money";

import { TDS_RULES, type TdsRule } from "./rules";

/** Writes a rule's rate, showing both figures when individuals pay a different one. */
const rateText = ({ rate }: TdsRule): string =>
  rate.individual === rate.other
    ? `${rate.other}%`
    : `${rate.individual}% individual or HUF, ${rate.other}% others`;

/** Writes a rule's limit the way people say it. */
const limitText = ({
  basis,
  limit,
  individualLimit,
  singleLimit,
}: TdsRule): string => {
  if (individualLimit)
    return `${formatMoney(individualLimit)} a year for individuals and HUFs, none for others`;
  if (limit === 0) return "None";
  if (basis === "rent") return `${formatMoney(limit)} a month`;
  if (basis === "property") return `${formatMoney(limit)} for the property`;
  return singleLimit
    ? `${formatMoney(singleLimit)} a bill or ${formatMoney(limit)} a year`
    : `${formatMoney(limit)} a year`;
};

export const content = defineContent({
  howTo: [
    "Pick what the payment is for. The old section number is beside each name if you know it better.",
    "Enter this payment before GST, and what you have already paid the same person since 1 April.",
    "Add any TDS you took from those earlier payments, so it isn't deducted twice.",
    "Untick the PAN box if they haven't given you one, because the rate goes up.",
    "Read the tax to deduct and the amount to pay them, then copy the result for your records.",
  ],
  sections: [
    {
      heading: "194C and 194J are now section 393",
      paragraphs: [
        "The Income-tax Act, 2025 replaced the 1961 Act on 1 April 2026. The familiar 194 series is gone, and nearly all TDS apart from salary now sits in the tables of section 393. A contractor payment, once 194C, is section 393(1), serial number 6(i). The chart below gives the old and new places side by side.",
        "The figures here were read from the Act and the Finance Act, 2026 and last checked on 30 December 2026. They cover payments to people resident in India.",
      ],
      table: {
        caption: "TDS rates and limits for 2026-27, payments to residents",
        head: ["Payment", "Old", "New: section 393", "Rate", "Limit"],
        rows: TDS_RULES.map((rule) => [
          rule.name,
          rule.oldSection,
          rule.section.replace("393", ""),
          rateText(rule),
          limitText(rule),
        ]),
      },
    },
    {
      heading: "The yearly limit catches earlier payments too",
      paragraphs: [
        "Say you pay a designer ₹35,000 in May and ₹40,000 in August. The May bill is within the ₹50,000 limit, so you deduct nothing. August takes the year to ₹75,000. Now TDS is due on the whole ₹75,000, not only the August bill. At 10% that is ₹7,500, and it all comes out of the August payment.",
        "People often miss the first part and deduct ₹4,000. This calculator asks for the earlier payments so the catch-up is included. Purchase of goods is the exception: there, tax is only on the part above ₹50 lakh.",
      ],
    },
    {
      heading: "Do you deduct TDS on the GST as well?",
      paragraphs: [
        "When the bill shows GST as a separate line, the accepted practice is to work out TDS on the amount before GST. The tax department said so in Circular 23 of 2017 for services and Circular 13 of 2021 for goods. If GST isn't shown separately, deduct on the full bill.",
        "Both circulars were written under the old Act. We didn't find one that repeats them for the new Act, so check with your accountant if the amount is large. Need to pull the GST out of a total first? Use the [GST calculator](/tools/gst-calculator).",
      ],
    },
    {
      heading: "When there is no PAN",
      paragraphs: [
        "If the person you pay doesn't give a valid PAN, section 397(2) makes you deduct 20%, or the normal rate if that is higher. For purchase of goods and for marketplace sellers it is 5%. On a company contractor's bill that is ten times the usual rate, so ask for the PAN before you pay.",
      ],
    },
    {
      heading: "Who has to deduct, and when",
      paragraphs: [
        "For most payments, companies, firms and trusts deduct whatever their size. Individuals and HUFs deduct only if last year's turnover was over ₹1 crore in business or ₹50 lakh in a profession. Below that, you still deduct on monthly rent over ₹50,000, on property of ₹50 lakh or more, and on contractor, professional or commission bills that pass ₹50 lakh in the year.",
        "Deduct when you pay or when you enter the bill in your books, whichever comes first. A bill booked in March and paid in April belongs to March.",
      ],
      formula: [
        "TDS = Amount the tax applies to × Rate − TDS already deducted",
        "Pay them = Bill amount + GST − TDS",
      ],
    },
  ],
  useCases: [
    "Small companies paying a contractor or a chartered accountant.",
    "Startups paying office rent every month.",
    "Salaried tenants whose rent is over ₹50,000.",
    "Freelancers checking why a client paid less than the invoice.",
    "Accounts staff moving from 194-series codes to section 393.",
    "Firms working out TDS on a partner's salary and interest.",
  ],
  faq: [
    {
      question: "What is the TDS limit for professional fees in 2026-27?",
      answer:
        "₹50,000 in the tax year to the same person. Once the total passes that, deduct 10% on everything paid in the year. Technical services have the same limit but a 2% rate.",
    },
    {
      question: "How much TDS is deducted on a contractor's bill?",
      answer:
        "1% if the contractor is an individual or HUF, and 2% for a company, firm or anyone else. It applies when one bill is over ₹30,000 or the year's bills add up to more than ₹1,00,000.",
    },
    {
      question: "My client deducted TDS. Have I lost that money?",
      answer:
        "No. It is tax paid in your name. It shows in your tax statement on the income tax portal, and you set it off against your own tax when you file. If it is more than you owe, you get a refund.",
    },
    {
      question: "Does this calculator cover TDS on salary?",
      answer:
        "No. Salary TDS depends on the employee's total income, deductions and tax regime, so it isn't a flat rate. Payments to people living outside India are left out too, because treaties can change the rate.",
    },
    {
      question: "What is a lower-deduction certificate?",
      answer:
        "Someone whose final tax will be small can ask the tax office for a certificate under section 395. It tells payers to deduct at a lower rate, or nothing. Enter the rate printed on it, and keep a copy.",
    },
    {
      question: "Is TDS rounded off?",
      answer:
        "This calculator rounds the tax to the nearest rupee, which is how most businesses deduct and deposit it. The working underneath shows the figure before rounding.",
    },
  ],
});
