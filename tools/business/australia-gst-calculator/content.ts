import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether to add GST, remove it, or work back from a GST amount.",
    "Type the price in Australian dollars.",
    "If part of the sale is GST-free, such as basic food, enter that part on its own.",
    "Read the GST and the price with and without it.",
    "Check the note on whether the sale needs a tax invoice.",
  ],
  sections: [
    {
      heading: "Add 10%, divide by 11",
      paragraphs: [
        "Australia has one GST rate, 10%. To add it, multiply the price by 1.1. A $350 job becomes $385.",
        "To find the GST inside a price, divide by 11. A computer that costs $1,100 with GST holds $100 of GST, and cost $1,000 before it. Taking 10% off $1,100 gives $110, which overstates the tax.",
      ],
      formula: [
        "Price with GST = price × 1.1",
        "GST inside a price = price with GST ÷ 11",
      ],
    },
    {
      heading: "Receipts that mix taxed and GST-free items",
      paragraphs: [
        "Not everything has GST. Most basic food is GST-free, and so are many medical and education services. A supermarket or café supply receipt often has both kinds, and then you can't divide the whole total by 11.",
        "Take a receipt of $86 where $20 was fresh food. Only $66 carries GST, so the tax is $6. Dividing all of $86 by 11 would give $7.82, and you'd claim too much. Put the $20 in the GST-free box and the tool does the rest.",
      ],
    },
    {
      heading: "When a sale needs a tax invoice",
      paragraphs: [
        "A seller registered for GST must give a tax invoice for a taxable sale above $82.50, GST included. Without one, a business customer can't claim the GST back. It should show the GST, or say that the total includes it, along with the seller's name and [ABN](/tools/abn-validator).",
      ],
      table: {
        caption: "What to give the customer",
        head: ["Your position", "What to give"],
        rows: [
          ["Registered for GST, taxable sale above $82.50", "Tax invoice"],
          [
            "Registered for GST, smaller sale",
            "A tax invoice if you like, or a receipt",
          ],
          [
            "Not registered for GST",
            "A regular invoice that shows no GST was charged",
          ],
        ],
      },
    },
    {
      heading: "Who has to register",
      paragraphs: [
        "You must register once your GST turnover is $75,000 or more. That is your sales before costs, not your profit. A shop that sells $80,000 of clothes and makes $40,000 still has to register. You have 21 days from the day you know you'll go over.",
        "Below that, it's your choice. Registering lets you claim GST back on what you buy, but you then have to charge it on your sales and send in activity statements. Until you register, you can't add GST to a price.",
      ],
    },
  ],
  useCases: [
    "Tradies quoting a job with and without GST.",
    "Café owners splitting a supplier receipt.",
    "Sole traders filling in an activity statement.",
    "Online shops setting prices that include GST.",
    "Overseas sellers pricing goods for Australian customers.",
  ],
  faq: [
    {
      question: "How do I take GST out of a price in Australia?",
      answer:
        "Divide the price by 11 to get the GST. Take that away to get the price without it. For $385, the GST is $35 and the price before it is $350.",
    },
    {
      question: "Why divide by 11 and not take off 10%?",
      answer:
        "The price with GST is 110% of the original. The GST is 10 parts out of 110, which is one-eleventh. Taking 10% off works on the wrong starting figure.",
    },
    {
      question: "What is GST-free in Australia?",
      answer:
        "Most basic food, some medical services and medicines, some education courses and most exports. Takeaway food, snacks and soft drinks do have GST.",
    },
    {
      question: "Can I charge GST if I'm not registered?",
      answer:
        "No. Until you are registered, leave GST out of your prices, and make sure the invoice shows that none was charged.",
    },
    {
      question: "Is this different from GST in India?",
      answer:
        "Yes. Australia has one rate and one tax. India has several rates and splits the tax between the centre and the states. For rupees, use the [GST calculator](/tools/gst-calculator).",
    },
    {
      question:
        "Does the tool handle the sale of a whole business or property?",
      answer:
        "No. Those have special rules, and the GST may be worked out on only part of the price. Ask a registered tax agent.",
    },
  ],
});
