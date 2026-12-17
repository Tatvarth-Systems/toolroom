import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Say whether customers buy now and then or pay every month.",
    "Enter how much they spend, how often and for how long. For subscriptions, use the share that leaves each month.",
    "Add your profit margin, so the answer is in profit and not in sales.",
    "Enter your marketing and sales spend for a period, and the new customers it brought.",
    "Read the ratio and the months it takes to earn the money back.",
  ],
  sections: [
    {
      heading: "What the two figures mean",
      paragraphs: [
        "LTV, or lifetime value, is the profit you make from a customer over all the time they buy from you. CAC, or customer acquisition cost, is what you spend to win one new customer. Put together, they tell you whether growing makes you richer or poorer.",
        "Take a skincare brand whose customers spend ₹900 an order, four times a year, for two years. That is ₹7,200 of sales. At a 50% margin it is ₹3,600 of profit. If the brand spends ₹60,000 to win 100 customers, each costs ₹600. The ratio is 6 to 1, and it takes four months to earn the ₹600 back.",
      ],
      formula: [
        "LTV = order value × orders a year × years × margin %",
        "LTV for subscriptions = monthly fee × margin % ÷ monthly churn %",
        "CAC = marketing and sales spend ÷ new customers",
      ],
    },
    {
      heading: "Reading the ratio",
      paragraphs: [
        "Three to one is a common rule of thumb, not a law. Rent, salaries and tax still have to come out of what is left.",
      ],
      table: {
        caption: "What an LTV to CAC ratio suggests",
        head: ["Ratio", "What it usually means"],
        rows: [
          [
            "Below 1 to 1",
            "You lose money on each new customer. Growing makes it worse",
          ],
          [
            "1 to 1 up to 3 to 1",
            "You recover the cost, but little is left for running the business",
          ],
          [
            "About 3 to 1 or more",
            "Winning customers pays. Check the payback time next",
          ],
          [
            "Far above 5 to 1",
            "You may be spending too little on growth, or overestimating how long customers stay",
          ],
        ],
      },
    },
    {
      heading: "Payback matters more when cash is tight",
      paragraphs: [
        "A ratio of 6 is no comfort if the profit arrives over three years and your cash lasts six months. Payback months tell you how long your money is out. The shorter it is, the sooner you can spend it on the next customer.",
        "To bring it down, raise the first order with a bundle, ask for a yearly payment up front, or spend less on channels that bring one-time buyers. The [cash runway calculator](/tools/cash-runway-calculator) shows how long you can afford to wait.",
      ],
    },
    {
      heading: "Mistakes that flatter the numbers",
      paragraphs: [
        "The most common one is using sales in place of profit, which can make the ratio look two or three times better. The next is leaving costs out of CAC. Salaries of the sales team, agency fees, referral rewards and first-order discounts all count, not only the ad bill.",
        "New businesses also tend to guess that customers stay for years. If you opened eight months ago, you don't know that yet. Use the repeat orders you have really seen, and update the figure every few months.",
      ],
    },
  ],
  useCases: [
    "Online brands deciding how much to pay for a new customer.",
    "Software and app founders preparing figures for investors.",
    "Gyms, tuition classes and tiffin services that bill every month.",
    "Marketers defending a budget with more than clicks.",
    "Owners choosing between winning new customers and keeping old ones.",
  ],
  faq: [
    {
      question: "What is a good LTV to CAC ratio?",
      answer:
        "Around 3 to 1 is often used as a target. Below 1 you lose money on each customer. The right figure depends on your fixed costs and how quickly you get the money back.",
    },
    {
      question: "How do I calculate churn rate?",
      answer:
        "Divide the customers who left during the month by the customers you had at the start of it. If you began with 400 and 20 left, the churn is 5%, and the average customer stays about 20 months.",
    },
    {
      question: "Should LTV use revenue or profit?",
      answer:
        "Profit. You can't pay for marketing with money that goes to your suppliers. Use the margin left after product, packing, delivery and payment charges.",
    },
    {
      question: "What should I include in CAC?",
      answer:
        "Everything spent on winning new customers: ads, agency and influencer fees, sales salaries, commissions, referral rewards and software. Leave out the cost of serving customers you already have.",
    },
    {
      question: "Can I use this for a shop without online ads?",
      answer:
        "Yes. Use what you spend on banners, pamphlets, opening offers and local listings, and count the new faces for the month. Asking customers how they heard about you helps.",
    },
    {
      question: "Does it allow for money losing value over time?",
      answer:
        "No. It adds up future profit without any discount. For customers who stay two or three years, the difference is small compared with the guesswork in the other figures.",
    },
  ],
});
