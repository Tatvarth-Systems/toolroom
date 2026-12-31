import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter how much finished product you want and your usual yield.",
    "Choose whether the formula is in percent or in parts.",
    "Add each ingredient with its share, and its purity if it isn't pure.",
    "In percent, leave the share of water or solvent blank so that it fills up the batch.",
    "Add prices per kg to get the cost, then copy the batch sheet.",
  ],
  sections: [
    {
      heading: "How a formula becomes a batch",
      paragraphs: [
        "A formula says which share of the product each substance makes up. The batch sheet says what to weigh. Two things lie between them: the size of the batch, and the fact that few ingredients are 100% pure. Caustic soda lye, surfactants and acids are sold with water in them, and you must weigh in more to get the same amount of substance.",
      ],
      formula: [
        "Batch to make = Product wanted ÷ Yield",
        "Pure substance = Batch × Share",
        "Weigh in = Pure substance ÷ Purity",
        "Water to add = Batch − Everything else weighed in",
      ],
    },
    {
      heading: "What purity does to the weight",
      paragraphs: [
        "This is how much of a product you weigh in for each kilogram of the pure substance. The rest is mostly water, and it has to come off the water in your formula. Leave that share blank and the page does it.",
      ],
      table: {
        caption: "Weight for 1 kg of pure substance",
        head: ["Purity", "Weigh in", "Brought along"],
        rows: [
          ["98%", "1.020 kg", "0.020 kg"],
          ["70%", "1.429 kg", "0.429 kg"],
          ["50%", "2.000 kg", "1.000 kg"],
          ["33%", "3.030 kg", "2.030 kg"],
          ["30%", "3.333 kg", "2.333 kg"],
        ],
      },
    },
    {
      heading: "Percent or parts",
      paragraphs: [
        "In percent, all shares make 100 and it is easy to see what the customer gets. In parts, often per 100 parts of resin or rubber, you can change one ingredient without touching the others. The page divides each figure by the sum, so both lead to the same batch. For two-part epoxies the [hardener ratio calculator](/tools/epoxy-hardener-ratio-calculator) finds the parts for you.",
        "Check on which basis a formula was written. Some recipes give the goods as supplied, such as 14% of a 70% paste. Then leave the purity blank, or it is corrected twice.",
      ],
    },
    {
      heading: "Yield and cost",
      paragraphs: [
        "Some product stays in the vessel, the filter and the hoses. If you usually fill 98 kg out of 100, enter 98% and the batch is made larger. Take the figure from past batches. The cost per kg counts the ingredients on the finished product, so the loss is included. Packing, energy and labour are not. Prices can be in any currency.",
      ],
    },
    {
      heading: "Scaling up from the lab",
      paragraphs: [
        "Weights scale in a straight line, but heat doesn't. A mixture that warms up gently in a beaker can boil over in a tank, because a tank has less surface for its volume. Go up in steps, add reactive or hot ingredients slowly, and have someone with process experience review the plan. For acids, see the [acid dilution calculator](/tools/acid-dilution-calculator) first.",
      ],
    },
  ],
  useCases: [
    "Makers of cleaners, cosmetics, paints and adhesives who plan a batch.",
    "Small plants without batch software.",
    "Purchasers who compare a 50% grade with a 98% grade by cost.",
    "Development labs that hand a formula over to production.",
  ],
  faq: [
    {
      question: "How do I convert a percentage formula to kilograms?",
      answer:
        "Multiply the batch size by the share. For 250 kg and 10% that is 25 kg of pure substance. Divide by the purity to get what you weigh: at 70% it is 35.7 kg.",
    },
    {
      question: "Why is my batch heavier than planned?",
      answer:
        "Because ingredients below 100% bring water or other matter along. Work with shares in percent and leave the one of the water or solvent blank. The page then reduces it by what came in with the others.",
    },
    {
      question: "Can I use litres?",
      answer:
        "The page works with weight, because weights add up and volumes often don't. Turn a volume into kilograms with its density first: litres × kg per litre.",
    },
    {
      question: "Is my formula stored or sent anywhere?",
      answer:
        "No. The calculation runs in your browser, and the formula is gone when you close the page. Copy the batch sheet into a spreadsheet if you want to keep it.",
    },
  ],
});
