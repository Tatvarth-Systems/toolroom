import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the spend, views, clicks and orders from your ad account. Leave out anything you don't have.",
    "Add the sales those ads brought in, before GST.",
    "Add your profit margin to see whether the ads made money.",
    "Tick the GST box if you can't claim back the GST on your ad bill.",
    "Switch to Plan a budget to estimate orders before you spend.",
  ],
  sections: [
    {
      heading: "What each measure tells you",
      paragraphs: [
        "All the figures come from the same five numbers. In the example, ₹20,000 bought 1,60,000 views, 2,400 clicks and 60 orders worth ₹72,000.",
      ],
      table: {
        caption: "The example, measure by measure",
        head: ["Measure", "How it is worked out", "Example"],
        rows: [
          ["CPM, cost per 1,000 views", "Spend ÷ views × 1,000", "₹125"],
          ["CTR, click rate", "Clicks ÷ views", "1.5%"],
          ["CPC, cost per click", "Spend ÷ clicks", "₹8.33"],
          ["Conversion rate", "Orders ÷ clicks", "2.5%"],
          ["CPA, cost per order", "Spend ÷ orders", "₹333.33"],
          ["ROAS, return on ad spend", "Sales ÷ spend", "3.6x"],
        ],
      },
    },
    {
      heading: "A high ROAS can still lose money",
      paragraphs: [
        "ROAS compares the ads with sales, and sales aren't profit. A return of 3.6 sounds healthy. With a 40% margin it is, because the ₹72,000 of sales holds ₹28,800 of profit and the ads cost ₹20,000. That leaves ₹8,800.",
        "With a 25% margin the same ads lose ₹2,000. Your break-even ROAS is 100 divided by your margin: 2.5 at 40%, 4 at 25% and 5 at 20%. Work that out before you decide whether a campaign is doing well.",
      ],
      formula: [
        "Break-even ROAS = 100 ÷ profit margin %",
        "Profit after ads = Sales × margin % − ad cost",
      ],
    },
    {
      heading: "GST on your ad bill",
      paragraphs: [
        "Ad platforms bill Indian customers with 18% GST on top of the spend you see in the dashboard. If you are registered and claim input credit, the tax comes back and you can ignore it. If you aren't, every ₹20,000 of ads costs you ₹23,600, and the example's profit falls to ₹5,200.",
        "To claim it, add your GSTIN to the billing settings of the ad account so that it appears on the invoice. Keep sales in this tool before GST too, so that both sides match.",
      ],
    },
    {
      heading: "Find the weak step",
      paragraphs: [
        "Read the measures in order. If CPM is high, the audience is narrow or the season is busy. If CTR is low, the picture or the first line isn't working. If clicks are cheap but few people buy, look at the page: price, delivery charge, loading time and whether cash on delivery is offered.",
        "Change one thing at a time and wait for enough orders before you judge. With five orders, one more or one less changes the cost per order by about a fifth.",
      ],
    },
  ],
  useCases: [
    "Shop owners running their own Instagram or Google ads.",
    "Agencies preparing a monthly report for a client.",
    "Online sellers finding the most they can pay for an order.",
    "Coaching classes and clinics tracking the cost of each enquiry.",
    "Founders deciding whether to raise the ad budget.",
  ],
  faq: [
    {
      question: "What is a good ROAS?",
      answer:
        "Anything above your break-even ROAS makes money on that sale. A business with a 50% margin breaks even at 2, while one with a 20% margin needs 5. Comparing with other businesses won't tell you much unless your margins match.",
    },
    {
      question: "What is the difference between ROAS and ROI?",
      answer:
        "ROAS is sales divided by ad spend. ROI is profit divided by cost, so it takes your margin into account. The profit line in this tool is closer to what ROI measures.",
    },
    {
      question: "How do I use this for leads instead of sales?",
      answer:
        "Put the number of leads under Orders or leads and leave the sales blank. You get the cost per lead. To value them, multiply the leads by the share that become customers and by your average sale.",
    },
    {
      question: "Why do my ad account and my sales records differ?",
      answer:
        "Ad platforms count an order if the person saw or clicked an ad in the days before it, even if something else brought them back. Two platforms can both claim the same order. Trust your own sales records for the total.",
    },
    {
      question: "How much should a small business spend on ads?",
      answer:
        "Start with the most you can pay for an order, shown here as Most you can pay per order. Spend enough to get twenty or thirty orders at that cost, then decide. Don't begin with money you can't afford to lose.",
    },
    {
      question: "Are my campaign figures sent to anyone?",
      answer:
        "No. The tool doesn't connect to any ad account. You type the figures in and they stay in your browser.",
    },
  ],
});
