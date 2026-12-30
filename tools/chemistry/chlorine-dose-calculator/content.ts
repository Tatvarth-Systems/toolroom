import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether you treat drinking water or disinfect a cleaned tank.",
    "Enter the volume, or measure a round or box-shaped tank in metres.",
    "Choose the product and enter the available chlorine from its label.",
    "Read how much to add, and follow the steps below the result.",
    "Test the free chlorine after 30 minutes.",
  ],
  sections: [
    {
      heading: "How much bleaching powder for 1,000 litres?",
      paragraphs: [
        "India's Swajal guide for villages gives 5 g of bleaching powder with 30% chlorine for 1,000 litres of drinking water. That is a dose of 1.5 mg/L. The table shows other doses and products. Household bleach has about half the strength of the 10% liquid, so it takes twice as much.",
      ],
      table: {
        caption: "Product to add to 1,000 litres",
        head: ["Dose", "Bleaching powder, 30%", "Granules, 65%", "Liquid, 10%"],
        rows: [
          ["1 mg/L", "3.33 g", "1.54 g", "10 mL"],
          ["1.5 mg/L", "5 g", "2.31 g", "15 mL"],
          ["2 mg/L", "6.67 g", "3.08 g", "20 mL"],
          ["5 mg/L", "16.7 g", "7.69 g", "50 mL"],
          ["50 mg/L", "167 g", "76.9 g", "500 mL"],
        ],
      },
      formula: [
        "Chlorine (g) = Water (L) × Dose (mg/L) ÷ 1000",
        "Product (g or mL) = Chlorine (g) × 100 ÷ Strength (%)",
      ],
    },
    {
      heading: "The dose is a start, the test decides",
      paragraphs: [
        "Part of the chlorine is used up at once by iron, ammonia and dirt. Nobody can calculate that part, because it differs from well to well. What counts is the free chlorine that is left. WHO asks for at least 0.5 mg/L after 30 minutes at a pH below 8, and at least 0.2 mg/L where people draw the water. A simple pool or DPD test kit shows it.",
        "If nothing is left, add more and wait again. If you need far more than usual, look for the reason, such as a dead animal or sewage in the well. Chlorine kills most germs but doesn't remove arsenic, fluoride, nitrate or salt. Compare those with the [drinking water limits](/tools/drinking-water-standards-checker).",
      ],
    },
    {
      heading: "Disinfecting an empty tank",
      paragraphs: [
        "WHO's note for storage tanks uses 80 g of strong calcium hypochlorite for every 1,000 litres and lets it stand for 24 hours. With products of 60 to 80% that makes 48 to 64 mg/L, so the calculator starts from 50. In a hurry, double the dose and wait 8 hours.",
        "Scrub first, because chlorine can't reach germs under slime and mud. Never climb into a tank alone or without fresh air. After the wait, empty the tank, fill it once more, wait 30 minutes and empty it again.",
      ],
    },
    {
      heading: "Choosing and storing the product",
      paragraphs: [
        "Bleaching powder loses chlorine in heat and damp. A bag that has stood open for months may hold only a fraction of the printed strength. Keep it closed, cool and dry, away from acids, fuel and food. Liquid hypochlorite fades too, faster in the sun.",
        "For drinking water, use only products meant for it. Leave out perfumed or coloured bleach, and pool tablets with cyanuric acid. To make a weaker stock from a strong liquid, use the [dilution calculator](/tools/dilution-calculator).",
      ],
    },
  ],
  useCases: [
    "Housing societies and schools that clean the overhead tank twice a year.",
    "Village water committees that dose a well or a storage tank.",
    "Relief teams that set up water tankers.",
    "Plant staff who disinfect a process water tank.",
  ],
  faq: [
    {
      question: "Can I drink the water straight after adding chlorine?",
      answer:
        "Wait at least 30 minutes and test it. Free chlorine should be between 0.2 and 5 mg/L, the top value being WHO's limit. IS 10500 in India stops at 1 mg/L.",
    },
    {
      question: "What happens if bleach meets acid?",
      answer:
        "It gives off chlorine gas, which can injure or kill in a closed room. Many toilet and tile cleaners are acids. Ammonia makes other poisonous gases. If it happens, leave at once and get fresh air.",
    },
    {
      question: "How do I measure the volume of a round tank?",
      answer:
        "Measure the inner diameter and the depth of the water in metres. Diameter squared times 0.785 times depth gives cubic metres, and each of them is 1,000 litres.",
    },
    {
      question: "Why does the powder leave white sediment?",
      answer:
        "Bleaching powder contains lime that doesn't dissolve. Stir it in a bucket, let it settle and pour only the clear part into the tank.",
    },
  ],
});
