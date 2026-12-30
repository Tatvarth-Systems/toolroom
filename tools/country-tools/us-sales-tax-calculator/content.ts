import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose to add tax to a price, take it out, or start from the tax on a receipt.",
    "Enter the amount and pick the state.",
    "Keep the average local rate, or type the one for your city.",
    "Add items that aren't taxed, such as groceries in many states.",
    "Read the price before tax, the tax and the total.",
  ],
  sections: [
    {
      heading: "State tax plus local tax",
      paragraphs: [
        "There is no national sales tax in the United States. Each state sets its own rate, and in most of them cities, counties or special districts add more. In Texas the state takes 6.25%, and local tax can add up to 2%.",
        "This page opens with the state's average local rate, weighted by where people live. That is good for a rough answer. For an exact one, look at a local receipt or your state's rate lookup and type the local part in.",
      ],
      formula: [
        "Tax = Price × (state rate + local rate)",
        "Price before tax = Total ÷ (1 + rate)",
      ],
    },
    {
      heading: "Taking tax out of a total",
      paragraphs: [
        "A Texas receipt says $86.56 at a combined 8.2%. Dividing by 1.082 gives $80.00, so the tax was $6.56. Taking 8.2% off the total would give $79.46, which is wrong, because the tax was worked out on the smaller number.",
        "You need this when you book an expense, refund part of an order, or price goods so that the total is a round figure.",
      ],
    },
    {
      heading: "Sales tax in every state",
      paragraphs: [
        "Alaska, Delaware, Montana, New Hampshire and Oregon have no state sales tax, though Alaskan towns may charge their own. On average, Louisiana is highest. State rates are those of July 1, 2026, and we found no change planned for January 1, 2027. South Dakota is due to go back to 4.5% on July 1, 2027, and Washington, DC goes up to 7% on October 1, 2027.",
      ],
      table: {
        caption:
          "State rate, average local rate and both together (Tax Foundation, July 2026)",
        head: ["State", "State rate", "Average local", "Together"],
        rows: [
          ["Alabama", "4%", "5.46%", "9.46%"],
          ["Alaska", "0%", "1.82%", "1.82%"],
          ["Arizona", "5.6%", "2.94%", "8.54%"],
          ["Arkansas", "6.5%", "2.98%", "9.48%"],
          ["California", "7.25%", "1.78%", "9.03%"],
          ["Colorado", "2.9%", "4.99%", "7.89%"],
          ["Connecticut", "6.35%", "0%", "6.35%"],
          ["Delaware", "0%", "0%", "0%"],
          ["District of Columbia", "6%", "0%", "6%"],
          ["Florida", "6%", "0.98%", "6.98%"],
          ["Georgia", "4%", "3.56%", "7.56%"],
          ["Hawaii", "4%", "0.5%", "4.5%"],
          ["Idaho", "6%", "0.03%", "6.03%"],
          ["Illinois", "6.25%", "2.73%", "8.98%"],
          ["Indiana", "7%", "0%", "7%"],
          ["Iowa", "6%", "0.94%", "6.94%"],
          ["Kansas", "6.5%", "2.21%", "8.71%"],
          ["Kentucky", "6%", "0%", "6%"],
          ["Louisiana", "5%", "5.13%", "10.13%"],
          ["Maine", "5.5%", "0%", "5.5%"],
          ["Maryland", "6%", "0%", "6%"],
          ["Massachusetts", "6.25%", "0%", "6.25%"],
          ["Michigan", "6%", "0%", "6%"],
          ["Minnesota", "6.875%", "1.26%", "8.135%"],
          ["Mississippi", "7%", "0.06%", "7.06%"],
          ["Missouri", "4.225%", "4.22%", "8.445%"],
          ["Montana", "0%", "0%", "0%"],
          ["Nebraska", "5.5%", "1.48%", "6.98%"],
          ["Nevada", "6.85%", "1.39%", "8.24%"],
          ["New Hampshire", "0%", "0%", "0%"],
          ["New Jersey", "6.625%", "0%", "6.625%"],
          ["New Mexico", "4.875%", "2.8%", "7.675%"],
          ["New York", "4%", "4.54%", "8.54%"],
          ["North Carolina", "4.75%", "2.35%", "7.1%"],
          ["North Dakota", "5%", "2.09%", "7.09%"],
          ["Ohio", "5.75%", "1.54%", "7.29%"],
          ["Oklahoma", "4.5%", "4.56%", "9.06%"],
          ["Oregon", "0%", "0%", "0%"],
          ["Pennsylvania", "6%", "0.34%", "6.34%"],
          ["Rhode Island", "7%", "0%", "7%"],
          ["South Carolina", "6%", "1.49%", "7.49%"],
          ["South Dakota", "4.2%", "1.91%", "6.11%"],
          ["Tennessee", "7%", "2.61%", "9.61%"],
          ["Texas", "6.25%", "1.95%", "8.2%"],
          ["Utah", "6.1%", "1.32%", "7.42%"],
          ["Vermont", "6%", "0.43%", "6.43%"],
          ["Virginia", "5.3%", "0.47%", "5.77%"],
          ["Washington", "6.5%", "3.07%", "9.57%"],
          ["West Virginia", "6%", "0.6%", "6.6%"],
          ["Wisconsin", "5%", "0.72%", "5.72%"],
          ["Wyoming", "4%", "1.39%", "5.39%"],
        ],
      },
    },
    {
      heading: "If you sell in more than one state",
      paragraphs: [
        "You charge a state's tax once you have a link to it, which lawyers call nexus. An office, staff or stock there is enough. So is selling above a yearly limit, and $100,000 is common. Many states tax by the address of the buyer, so the right rate is the one at the door the parcel goes to.",
        "What is taxed differs as well. Many states leave out groceries or prescription drugs, some leave out clothing, and software is taxed in some and not in others. For Canada, use the [Canadian sales tax calculator](/tools/canada-sales-tax-calculator).",
      ],
    },
  ],
  useCases: [
    "Knowing what a purchase will cost at the register.",
    "Splitting a receipt into price and tax for the books.",
    "Quoting a customer in another state.",
    "Comparing the price of a car or a sofa across a state line.",
    "Visitors from abroad, where the shelf price already includes the tax.",
  ],
  faq: [
    {
      question: "How do I find the exact rate for an address?",
      answer:
        "Use the rate lookup on the state's department of revenue website. A ZIP code alone isn't enough, because one ZIP code can cover places with different rates.",
    },
    {
      question: "Is tax charged before or after a discount?",
      answer:
        "Usually after a store's own discount, so you pay tax on the lower price. With a coupon that the manufacturer pays for, many states tax the full price.",
    },
    {
      question: "Why is my receipt a cent off?",
      answer:
        "Some registers round the tax on each item, others on the whole basket. This page rounds once, on the taxed total.",
    },
    {
      question: "Can tourists get sales tax back?",
      answer:
        "Mostly not. The US has no national refund like the VAT refund in Europe, because the tax belongs to the states. Check the state you visit, since only a few have ever offered one.",
    },
    {
      question: "Is sales tax the same as VAT?",
      answer:
        "No. Sales tax is charged once, when the final buyer pays. VAT is charged at each step, and businesses claim back what they paid. That is why US prices are shown without tax.",
    },
  ],
});
