import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the reaction. It doesn't have to be balanced, the page does that.",
    "Enter what you start with, in grams, kilograms or moles. Leave a box empty if there is plenty of that substance.",
    "Add the purity if the material isn't 100%, such as 98 for technical caustic soda.",
    "Read which substance runs out first and how much product you can get at most.",
    "Weigh your product and enter it to see the percent yield.",
  ],
  sections: [
    {
      heading: "What runs out first decides the rest",
      paragraphs: [
        "A sandwich takes two slices of bread and one slice of cheese. With ten slices of bread and eight of cheese you can make five sandwiches, because the bread runs out. Bread is the limiting reagent, and three slices of cheese are left over.",
        "Reactions work in the same way, but in moles. The heavier pile is not always the one that lasts. Divide the moles of each starting material by its number in the balanced equation. The smallest result belongs to the limiting reagent.",
      ],
      formula: [
        "Moles = Mass × Purity ÷ Molar mass",
        "Limiting reagent = smallest (Moles ÷ Number in the equation)",
        "Percent yield = Mass you got ÷ Theoretical yield × 100",
      ],
    },
    {
      heading: "Worked example: aspirin",
      paragraphs: [
        "Aspirin is made from salicylic acid and acetic anhydride, one mole of each. Take 2 g of salicylic acid and 5 g of acetic anhydride. That is 14.48 mmol of the acid and 48.98 mmol of the anhydride, so the acid runs out first.",
        "At most 14.48 mmol of aspirin can form, which weighs 2.609 g. If you filter, dry and weigh 1.8 g, the yield is 69%. About 3.52 g of the anhydride isn't used. Such an excess is normal: it is cheap, and it pushes the reaction to the end.",
      ],
      table: {
        caption: "2 g of salicylic acid and 5 g of acetic anhydride",
        head: ["Substance", "Molar mass", "Moles", "Mass"],
        rows: [
          ["Salicylic acid, C₇H₆O₃", "138.12", "14.48 mmol", "2 g, all used"],
          [
            "Acetic anhydride, C₄H₆O₃",
            "102.09",
            "48.98 mmol",
            "5 g, 1.478 g used",
          ],
          ["Aspirin, C₉H₈O₄", "180.16", "14.48 mmol", "2.609 g at most"],
        ],
      },
    },
    {
      heading: "Purity and moisture in plant work",
      paragraphs: [
        "Industrial raw materials are rarely pure. If caustic soda flakes contain 98% NaOH, 100 kg holds 98 kg that can react. Without the correction the batch is short of alkali, and the error grows with weaker grades such as 48% lye.",
        "Take the figure from the certificate of analysis of the lot, not from the brochure. For a solution, enter the weight of the solution and its strength in percent by weight. If the strength is given by volume, convert it with the density first.",
      ],
    },
    {
      heading: "What a yield above 100% means",
      paragraphs: [
        "It never means that extra product was made. The product is still wet, holds solvent, or carries salts from the washing. Dry it to a constant weight and weigh again. If the figure stays high, check the purity, and check that you entered the right formula for a hydrate.",
        "A low yield can come from a reaction that stopped early, from side reactions, or from losses in filters and flasks. The calculator can't tell these apart, but a second crop or an analysis of the filtrate can.",
      ],
    },
  ],
  useCases: [
    "Chemists who scale a reaction and want to know how much of each material to charge.",
    "Plant teams that correct a batch sheet for the purity of a new lot.",
    "Students who practise limiting reagent and percent yield problems with the steps shown.",
    "Teams that quickly estimate how much waste or leftover reagent a batch will leave.",
  ],
  faq: [
    {
      question: "Do I have to balance the equation first?",
      answer:
        "No. Type it unbalanced and check the line under the box. If a formula is wrong or a product is missing, the page tells you.",
    },
    {
      question: "How do I know which reagent is in excess?",
      answer:
        "Everything that isn't the limiting reagent. The results list how much of each is left over when the limiting one is used up.",
    },
    {
      question: "What is a good percent yield?",
      answer:
        "It depends on the reaction. Precipitations can pass 95%, while a synthesis with several steps may give far less overall, because the yields of the steps multiply.",
    },
    {
      question: "Can I enter litres of gas or solution?",
      answer:
        "Not directly. Multiply litres of a solution by its molarity to get moles, then choose mol as the unit. For a gas, work out the moles from pressure, volume and temperature.",
    },
  ],
});
