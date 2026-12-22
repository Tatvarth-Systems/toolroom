import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose how the product is sold: by weight, volume, pieces or length.",
    "Enter the price and the pack size of each item. The units can differ, such as 250 g and 1 kg.",
    "For an offer such as 3 for ₹195, enter 195 as the price and 3 packs.",
    "Read the best value and how much more the others cost.",
  ],
  sections: [
    {
      heading: "What a unit price tells you",
      paragraphs: [
        "Shops sell the same thing in sizes that are hard to compare. The unit price puts them all on the same scale, usually the price for 1 kg or 1 litre.",
        "Say coffee comes as 250 g for ₹68, 1 kg for ₹240, or three 250 g packs for ₹195. Per kilogram that is ₹272, ₹240 and ₹260. The large pack wins, the offer costs 8.3% more and the small pack 13.3% more.",
      ],
      formula: ["Unit price = Price ÷ (Pack size × Packs)"],
    },
    {
      heading: "Bigger isn't always cheaper",
      paragraphs: [
        "Large packs usually cost less for the same amount, but not always. A popular size may be on offer, or the family pack may cost a little extra because people assume it is a bargain. It takes seconds to check, right there in the aisle.",
        "Pack sizes also shrink quietly while the price stays the same. If a 100 g pack at ₹20 becomes 85 g at ₹20, the unit price has gone up by 17.6%.",
      ],
    },
    {
      heading: "When the cheapest pack is the wrong one",
      paragraphs: [
        "Unit price ignores waste. If you throw away a third of the 1 kg pack, its true cost is ₹360 a kilogram, well above the small one. For things that go stale or spoil, buy what you will finish. For rice, soap and other things that keep, the lowest unit price is usually right.",
      ],
    },
    {
      heading: "Compare like with like",
      paragraphs: [
        "Watch for packs that measure different things. Juice concentrate and ready-to-drink juice are not the same litre. Tinned food may show the full weight and the drained weight, so use the drained one. For detergent, the number of washes says more than the weight: choose Pieces and enter the washes.",
      ],
      table: {
        caption: "Useful ways to compare",
        head: ["Product", "Compare by"],
        rows: [
          ["Rice, flour, coffee", "Price per kg"],
          ["Oil, milk, shampoo", "Price per litre"],
          ["Eggs, nappies, tablets", "Price per piece"],
          ["Tissue, foil, cable", "Price per metre"],
          ["Detergent", "Price per wash"],
        ],
      },
    },
  ],
  useCases: [
    "Choosing between pack sizes in a supermarket.",
    "Checking if a multi-buy offer beats the large pack.",
    "Comparing suppliers who quote for different quantities.",
    "Spotting a product that got smaller at the same price.",
  ],
  faq: [
    {
      question: "How do I calculate price per kg?",
      answer:
        "Divide the price by the weight in grams and multiply by 1,000. ₹68 for 250 g is ₹272 a kg.",
    },
    {
      question: "How do I compare grams with ounces?",
      answer:
        "Enter each pack in its own unit. The calculator converts them before comparing.",
    },
    {
      question: "How do I enter buy 2 get 1 free?",
      answer:
        "Enter the price of 2 packs and set the packs to 3, because you take home three.",
    },
    {
      question: "Can I compare a litre with a kilogram?",
      answer:
        "Not directly, since volume and weight are different things. Oil, for example, weighs a little over 900 g per litre. If one label shows both, use the figure that matches the other pack.",
    },
  ],
});
