import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the quantity and say whether the order can be split.",
    "Tick the preferences that your tender applies.",
    "Enter a price for each bidder, with loading for freight or deviations.",
    "Mark who is an MSE, a Class-I local supplier or both.",
    "Read the shares. If a bidder refuses the L1 price, tick it and read again.",
  ],
  sections: [
    {
      heading: "When the price bids are open",
      paragraphs: [
        "Four envelopes, one item, 50 pieces. The lowest price comes from a supplier whose goods have only 30% local content. Behind are an Indian maker, a small enterprise and another Indian maker. Who gets the order? Two government orders give rights to those behind L1, and until 2023 every office combined them in its own way.",
        "In May 2023 the Department of Expenditure settled it with a memorandum and an example. This page follows it. In our own sample, the small enterprise gets 13 pieces, the lower Indian maker 19 and L1 keeps 18, all at the price of L1.",
      ],
      table: {
        caption: "The sample: 50 pieces that can be split",
        head: ["Bidder", "Loaded price", "Above L1", "Share"],
        rows: [
          ["A: neither", "₹10,000", "0%", "18"],
          ["B: Class-I local", "₹11,000", "10%", "19"],
          ["C: MSE", "₹11,200", "12%", "13"],
          ["D: Class-I local", "₹11,500", "15%", "0"],
        ],
      },
    },
    {
      heading: "The two preferences",
      paragraphs: [
        "Micro and small enterprises may match L1 if their price is within 15% of it. They can get 25% of the tender. If several qualify, they share it. Medium enterprises have no such right, and works contracts lie outside the policy.",
        "Under the Make in India order of 2017, last revised in July 2024, a Class-I local supplier is one with at least 50% local content, unless the ministry has set another figure. The band is 20% and the share 50% of the quantity. Purchases below ₹5 lakh are exempt.",
      ],
      table: {
        caption: "Who may match the L1 price",
        head: ["", "MSE", "Class-I local supplier"],
        rows: [
          ["Price within", "L1 + 15%", "L1 + 20%"],
          ["Share, if it can be split", "25%", "50% of what is left"],
          ["If it can't be split", "Whole order", "Whole order, after MSEs"],
          ["Works contracts", "No", "Yes"],
        ],
      },
    },
    {
      heading: "The order in which they come",
      paragraphs: [
        "If L1 is both an MSE and a Class-I local supplier, the matter ends there. If L1 is one of the two, only the other group is asked. If L1 is neither, MSEs come first and local suppliers get half of the rest. Each bidder's share is rounded up to the next whole piece, as in the government's examples, so two MSEs who share 25 pieces get 13 each.",
        "For an item that can't be split, a bidder who is both an MSE and local comes first of all, even before a cheaper one who is only one of them. After that, an L1 who is one of the two keeps the order. This surprises many committees.",
      ],
    },
    {
      heading: "Loading comes first",
      paragraphs: [
        "A ranking is worth as much as the prices in it. Bring every bid to the same basis: freight to site, taxes as the tender counts them, and the loading that the tender states for deviations in payment terms. A loading that isn't in the tender document can't be added later.",
        "The preference is for technically qualified bids only. In oil and gas, the petroleum ministry also has a local content policy of its own, and tenders may refer to it. Follow the version in the document. On GeM the portal does this work, so the page is for tenders outside it.",
      ],
    },
  ],
  useCases: [
    "Tender committees that write a recommendation.",
    "Purchase officers with a comparative statement.",
    "Small enterprises that want to know if they may match.",
    "Auditors who check an old award.",
  ],
  faq: [
    {
      question: "What if the first MSE refuses to match?",
      answer:
        "Tick “Won't match the L1 price”. The next one inside the band takes its place. If nobody agrees, the share goes to local suppliers or back to L1.",
    },
    {
      question: "Does a trader count as an MSE here?",
      answer:
        "As a rule, no. The purchase preference is meant for makers of goods and providers of services. Check the wording of the tender and the Udyam certificate.",
    },
    {
      question: "Is the band counted on the loaded price?",
      answer:
        "This page does so, because L1 is found on the loaded price. If your tender compares another figure, enter that figure instead.",
    },
    {
      question: "How do several MSEs share the 25%?",
      answer:
        "In proportion to the quantity they offered. The page takes it that each one offered the full quantity, so the shares are equal.",
    },
    {
      question: "Do state governments follow this?",
      answer:
        "The MSE policy binds central ministries and central PSUs. States have their own rules. Untick what doesn't apply to your tender.",
    },
    {
      question: "Why is this tool marked Beta?",
      answer:
        "No procurement specialist has reviewed it yet. It matches the examples in the government's memorandum and in its Goods Manual, but use it to check your own work, not to replace it.",
    },
  ],
});
