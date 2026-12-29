import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose where the home is: England or Northern Ireland, Scotland, or Wales.",
    "Enter the price you expect to pay.",
    "Say whether you are moving home, buying for the first time or buying a second home.",
    "In England or Northern Ireland, tick the box if a buyer has mostly lived abroad.",
    "Read the tax, then see how each part of the price is taxed.",
  ],
  sections: [
    {
      heading: "One question, three taxes",
      paragraphs: [
        "What people call stamp duty is three different taxes. England and Northern Ireland charge Stamp Duty Land Tax (SDLT). Scotland has its Land and Buildings Transaction Tax (LBTT), and Wales its Land Transaction Tax (LTT). Each has its own bands, so the same price can cost thousands more on one side of a border.",
      ],
      table: {
        caption: "Tax for someone moving home, with no other property",
        head: ["Price", "England and NI", "Scotland", "Wales"],
        rows: [
          ["£200,000", "£1,500", "£1,100", "£0"],
          ["£250,000", "£2,500", "£2,100", "£1,500"],
          ["£300,000", "£5,000", "£4,600", "£4,500"],
          ["£400,000", "£10,000", "£13,350", "£10,500"],
          ["£500,000", "£15,000", "£23,350", "£18,000"],
          ["£750,000", "£27,500", "£48,350", "£36,750"],
          ["£1,000,000", "£43,750", "£78,350", "£61,750"],
        ],
      },
    },
    {
      heading: "You pay each rate only on its slice",
      paragraphs: [
        "A higher rate never applies to the whole price. For a £295,000 home in England, the first £125,000 is free, the next £125,000 is taxed at 2% and the last £45,000 at 5%. That makes £2,500 plus £2,250, or £4,750 in all.",
        "So going slightly over a limit isn't a disaster. The exception is the first-time buyer limit in England: at £500,000 the tax is £10,000, and one pound more brings it to £15,000.",
      ],
      formula: [
        "Tax = sum of (part of the price in a band × rate of that band)",
      ],
    },
    {
      heading: "First-time buyers",
      paragraphs: [
        "In England and Northern Ireland, first-time buyers pay nothing up to £300,000 and 5% on the part up to £500,000. Everyone who buys with you must be a first-time buyer. In Scotland the tax-free part rises from £145,000 to £175,000, which saves up to £600. Wales has no such relief.",
      ],
    },
    {
      heading: "Second homes and buy-to-let",
      paragraphs: [
        "If you will own another home after the purchase, you pay more. England and Northern Ireland add 5 percentage points to every band. Scotland charges 8% of the whole price on top. Wales uses a separate, higher set of rates that starts at 5%.",
        "On a £300,000 flat that means £20,000 in England, £28,600 in Scotland and £19,950 in Wales. The extra applies from a price of £40,000, and homes you own abroad can count too.",
      ],
    },
  ],
  useCases: [
    "Working out how much cash you need besides the deposit.",
    "Checking whether an offer just below a limit saves anything.",
    "Comparing homes on both sides of the Scottish or Welsh border.",
    "Adding the surcharge to the sums for a rental flat.",
    "Seeing what buying from abroad adds to an English home.",
  ],
  faq: [
    {
      question: "When do I have to pay stamp duty?",
      answer:
        "In England and Northern Ireland you have 14 days from completion to send the return and pay. Your solicitor or conveyancer usually does both and asks you for the money before completion day.",
    },
    {
      question: "I haven't sold my old home yet. Do I pay the extra?",
      answer:
        "Yes, if you own both homes at the end of completion day. In England and Northern Ireland you can ask for the extra back when you sell your previous main home within 36 months. Scotland and Wales have refund rules of their own.",
    },
    {
      question: "Do buyers from abroad pay more?",
      answer:
        "In England and Northern Ireland, usually 2 percentage points more. It applies if a buyer spent fewer than 183 days in the UK in the 12 months before. Nationality doesn't matter, and some couples and later movers are treated differently.",
    },
    {
      question: "Can I add stamp duty to my mortgage?",
      answer:
        "Not directly. You can borrow more and keep more of your savings for the tax, but you then pay interest on it for years and your deposit becomes a smaller share of the price. Ask your lender or broker first.",
    },
    {
      question: "Does this work for leasehold flats?",
      answer:
        "Yes, for the price you pay for the lease. A brand new lease with a high ground rent can add tax on the rent, which isn't included here. Companies, shared ownership and shops follow other rules as well.",
    },
    {
      question: "How current are the rates?",
      answer:
        "They were checked on 29 December 2026. The English rates have applied since April 2025, and the Scottish and Welsh extra charges for second homes since December 2024. Budgets can change them at short notice.",
    },
  ],
});
