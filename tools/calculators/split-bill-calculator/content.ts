import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the final amount on the bill, with tax and after any discount.",
    "Add a tip if you are leaving one, and the tax on the bill, so the tip is worked out without it. If the bill already has a service charge, leave it at 0.",
    "To split equally, enter the number of people and choose how to round.",
    "To split by order, enter what each person had at menu prices, and the total of the shared dishes.",
    "Copy the shares and send them to the group.",
  ],
  sections: [
    {
      heading: "Splitting by what each person had",
      paragraphs: [
        "Adding up your own dishes isn't enough, because tax and service charge come on top. The fair way is to spread the final bill in proportion to the menu prices.",
        "Asha had ₹650 of her own, Ravi ₹420 and Meera ₹330, and they shared starters worth ₹900. That is ₹300 each, so the menu total is ₹2,300. The bill came to ₹2,415 with tax. Every ₹1 on the menu cost ₹1.05 on the bill, so Asha pays ₹997.50, Ravi ₹756 and Meera ₹661.50.",
      ],
      formula: [
        "Share = (Own items + part of shared dishes) × (Bill + tip) ÷ Menu total",
      ],
    },
    {
      heading: "Discounts sort themselves out",
      paragraphs: [
        "If a card offer took ₹500 off, enter the amount you really paid. The menu prices stay the same and everyone's share drops by the same percentage. There is no need to work out who gets the discount.",
      ],
    },
    {
      heading: "Tip on the amount before tax",
      paragraphs: [
        "It is usual to work out a tip on the food, not on the tax. For a bill of ₹2,415 that includes ₹115 of tax, a 10% tip is ₹230. Customs differ from place to place. In the United States 15% to 20% is common, in the United Kingdom about 10% to 12.5% where service isn't included, and in Japan people don't tip at all.",
      ],
      table: {
        caption: "Tip on a bill of 1,000",
        head: ["Tip", "Amount", "Each, between 4"],
        rows: [
          ["5%", "50", "262.50"],
          ["10%", "100", "275"],
          ["15%", "150", "287.50"],
          ["20%", "200", "300"],
        ],
      },
    },
    {
      heading: "Rounding without losing a rupee",
      paragraphs: [
        "₹100 between three people is ₹33.33 each, which leaves one paisa over. This calculator gives the odd paisa to someone, so the shares always add up to the bill. If you are paying in cash, round each share up to the next 5 or 10 and add what is left to the tip. ₹2,415 between four is ₹603.75 each. Rounded up to ₹610, it leaves ₹25 over.",
      ],
    },
  ],
  useCases: [
    "Dividing a dinner bill when some people ordered more.",
    "Working out the tip and the share for each person.",
    "Splitting an online food order after a coupon.",
    "Settling an office lunch in cash.",
  ],
  faq: [
    {
      question: "How do I split a bill with tax?",
      answer:
        "For an equal split, divide the final bill by the number of people. For a split by order, multiply each person's menu total by the final bill divided by the whole menu total.",
    },
    {
      question: "Should I tip if there is a service charge?",
      answer:
        "It isn't expected, since the service charge plays the same part. Set the tip to 0 unless you want to leave extra. In India a restaurant can't make a service charge compulsory, so you may ask for it to be taken off.",
    },
    {
      question: "Some of us didn't drink. How do we handle that?",
      answer:
        "Use By what each had. Put the drinks under the people who had them and the food you shared under shared dishes.",
    },
    {
      question: "Can I split between couples?",
      answer:
        "Yes. Enter each couple as one person with everything they had. Shared dishes are divided per entry, so if only some entries are couples, add those dishes to each entry yourself.",
    },
    {
      question: "What if there were several bills?",
      answer:
        "Use the [group expense calculator](/tools/group-expense-calculator). It tracks who paid each one and works out who owes whom.",
    },
  ],
});
