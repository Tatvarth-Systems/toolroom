import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the width of the strip and the length of the pipeline in the plot.",
    "Choose the unit in which land is priced, and enter the market value.",
    "Add each crop with the damaged area, yield and price.",
    "Add trees and other damage.",
    "Enter your share if the plot has several owners.",
  ],
  sections: [
    {
      heading: "Before the meeting in the village",
      paragraphs: [
        "The officer explains the offer, and the farmer wants to know how it was reached. Both need the same sum on one page. For a strip of 18 m by 140 m, at ₹40 lakh an acre, the land in the strip is worth ₹24.9 lakh. Ten per cent of it is ₹2.49 lakh. Crops and trees come on top.",
        "The page shows each step, so that it can be checked with a pencil. It asks for no name, village or survey number.",
      ],
      formula: [
        "Right of user = Area of the strip × Market value × 10%",
        "Crop = Damaged area × Yield × Price",
        "Total = Right of user + Crops + Trees + Other damage",
      ],
    },
    {
      heading: "What the Act says",
      paragraphs: [
        "The Petroleum and Minerals Pipelines Act of 1962 lets the government or a company lay a pipeline under private land without buying it. Section 10 gives two kinds of payment. The first is for damage: trees and standing crops that are removed, land that is cut off for a time, and harm to other property or earnings.",
        "The second is for the right of user itself. It is 10% of the market value of the land on the date of the first notification, the one under section 3(1). If the money is deposited late, section 11 adds interest of 6% a year. We read the Act in December 2026 and found no change to these figures. If an order for your project gives a higher share, change the field.",
      ],
    },
    {
      heading: "The land stays yours, with limits",
      paragraphs: [
        "The owner keeps the land and may go on farming it. But after the declaration, section 9 forbids three things on the strip: building any structure, digging a tank, well, reservoir or dam, and planting trees. A plot that was meant for a house loses more than a field does, and this is worth raising when the value is set.",
      ],
    },
    {
      heading: "Points that are often argued about",
      paragraphs: [
        "The market value causes most disputes. The competent authority sets it. If either side disagrees, it can ask the District Judge, whose decision is final by the Act. Bring sale deeds of similar land from around the date of the notification. Anything built after that date doesn't count.",
        "For crops, agree on the damaged area, which is often wider than the strip, and on yield and price. Authorities often use figures of the agriculture, horticulture and forest departments. Take photos before the work starts. If the soil gives less for the next season too, claim that as further damage with proof.",
        "To measure the strip from corner points, use the [distance and area calculator](/tools/kml-distance-and-area-calculator). For bigha, katha and other local units, use the [land area converter](/tools/land-area-converter).",
      ],
      table: {
        caption: "Right of user for a strip 18 m wide, per 100 m of pipeline",
        head: ["Market value per acre", "Value of the strip", "10%"],
        rows: [
          ["₹10 lakh", "₹4,44,790", "₹44,479"],
          ["₹25 lakh", "₹11,11,974", "₹1,11,197"],
          ["₹40 lakh", "₹17,79,159", "₹1,77,916"],
          ["₹1 crore", "₹44,47,897", "₹4,44,790"],
        ],
      },
    },
  ],
  useCases: [
    "ROU officers who prepare an offer and explain it.",
    "Farmers who want to check what they were offered.",
    "Staff of the competent authority who check many small plots.",
    "Families who divide a payment among several owners.",
  ],
  faq: [
    {
      question: "Does the company buy the land?",
      answer:
        "No. It gets the right to lay and maintain the pipeline. The title stays with the owner, who may farm the strip but not build, dig a well or plant trees on it.",
    },
    {
      question: "Which date counts for the market value?",
      answer:
        "The date of the notification under section 3(1), which announces the plan. It is not the date of the work or of the payment.",
    },
    {
      question: "Is it the same for city gas or power lines?",
      answer:
        "No. This page is for pipelines laid under the 1962 Act. City gas pipes along roads, power lines and land that is bought outright follow other laws with other amounts.",
    },
    {
      question: "Can I get more than 10%?",
      answer:
        "The Act fixes 10% for the right of user, and damage is added to it. Some projects may pay more under a state order or an agreement. Ask the competent authority for it in writing.",
    },
    {
      question: "Is the result binding?",
      answer:
        "No. It is an estimate, and the page is in Beta. The competent authority decides, and after it the District Judge. For a dispute, speak to a lawyer who knows land cases.",
    },
  ],
});
