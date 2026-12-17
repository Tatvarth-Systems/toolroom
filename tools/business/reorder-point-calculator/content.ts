import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter how many units you sell on a usual day.",
    "Add the days between placing an order and having the stock on your shelf.",
    "Pick a buffer: a few extra days, or the worst day and slowest delivery you have seen.",
    "Add a season change if a festival or a slow month is coming.",
    "Type your present stock to see when to order, and the order size in cartons.",
  ],
  sections: [
    {
      heading: "Order early enough to cover the wait",
      paragraphs: [
        "The reorder point is the stock level that tells you to call the supplier. Order when the shelf is empty and you lose sales for as long as delivery takes. Order too early and your money sits in boxes.",
        "Say you sell 12 packets a day and delivery takes 7 days. You will sell 84 while you wait. Keep 4 days extra for surprises, which is 48 more, and you should order when stock falls to 132. With 180 packets in hand, that is 4 days from now.",
      ],
      formula: ["Reorder point = daily sales × delivery days + buffer stock"],
    },
    {
      heading: "Two ways to set the buffer",
      paragraphs: [
        "The simple way is to keep a few extra days of stock. It suits steady sellers and suppliers who turn up on time.",
        "The other way looks at the worst you have seen: the most you have sold in a day, times the slowest delivery. Take away the usual figure and what's left is the buffer. In the same example, a busiest day of 20 and a slowest delivery of 10 days gives a buffer of 116 packets and a reorder point of 200. It protects you more and ties up more money, so save it for the items you can't afford to run out of.",
      ],
      formula: [
        "Buffer, worst case = most sold in a day × slowest delivery − usual daily sales × usual delivery",
      ],
    },
    {
      heading: "Festival seasons need an earlier order",
      paragraphs: [
        "Before Diwali two things happen together. Customers buy more, and suppliers and transporters slow down. If you change only the sales, you will still run short. Raise the sales by what you saw last year and add days to the delivery time as well.",
        "With sales up by half, the example's reorder point goes from 132 to 198. The 180 packets that looked comfortable are already too few. Do the reverse after the season, so you aren't left holding stock nobody wants until next year.",
      ],
    },
    {
      heading: "How much to order",
      paragraphs: [
        "Decide how many days one order should last. A longer gap may get you a better rate and cheaper freight, but it needs more cash and space, and goods with an expiry date can't wait. The tool multiplies daily sales by those days and rounds up to full cartons if your supplier won't split them.",
        "Start with the few items that bring in most of your sales. Set a reorder point for each, and write it on the shelf or the box. Then send the order in writing with a [purchase order](/tools/purchase-order-generator).",
      ],
    },
  ],
  useCases: [
    "Kirana and medical shops that run out of fast sellers.",
    "Online sellers keeping stock in a marketplace warehouse.",
    "Small factories planning raw material.",
    "Restaurants ordering dry goods and packing.",
    "Importers with long and uncertain delivery times.",
  ],
  faq: [
    {
      question:
        "What is the difference between reorder point and minimum stock?",
      answer:
        "The reorder point is when you place an order. Minimum stock, or buffer, is what you expect to have left when the new stock arrives. The reorder point is always the higher of the two, unless delivery takes no time.",
    },
    {
      question: "What if my sales vary a lot from day to day?",
      answer:
        "Use the average over a month or more, and choose the worst-case buffer. For goods that sell only now and then, work in weeks: enter weekly sales and delivery time in weeks.",
    },
    {
      question: "Should I count stock that is already on the way?",
      answer:
        "Yes. Add it to the stock in hand. Otherwise the tool will tell you to order again while a delivery is still coming.",
    },
    {
      question: "How do I find my daily sales?",
      answer:
        "Take the units sold last month and divide by the days you were open. Leave out days when you had no stock, or the average will be too low.",
    },
    {
      question: "Does this work out the economic order quantity?",
      answer:
        "No. That formula needs your cost of placing an order and of holding stock, which most small businesses don't track. This tool uses the number of days an order should last.",
    },
    {
      question: "How much buffer stock is enough?",
      answer:
        "It depends on what a missed sale costs you. A few days is fine for something customers will wait for. Keep more of items that bring people into the shop.",
    },
  ],
});
