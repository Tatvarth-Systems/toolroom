import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose volumetric, coulometric or the titre of your reagent.",
    "For a volumetric result, enter the titre you found today.",
    "Enter the weight of each sample and the reading that belongs to it.",
    "Add the blank or drift if your instrument hasn't taken it off already.",
    "Read the water content in percent and mg/kg.",
  ],
  sections: [
    {
      heading: "Two ways to measure water",
      paragraphs: [
        "In the volumetric method a burette adds iodine in a reagent of known strength. The strength is called titre or factor, in milligrams of water for each millilitre. In the coulometric method the instrument makes the iodine with an electric current, and the charge tells how much water was there. It needs no titre, because the charge for each microgram is a constant of nature.",
        "ASTM E203 describes the volumetric method and points to the coulometric one for samples with 500 mg/kg or less. E1064 covers coulometric tests of organic liquids, D1364 volatile solvents and D6304 petroleum products. Your licensed copy of the method decides the details.",
      ],
      formula: [
        "Titre (mg/mL) = Water in the standard (mg) ÷ Reagent used (mL)",
        "Water (%) = mL × Titre ÷ (10 × Sample in g)",
        "Water (µg) = Charge (mC) ÷ 10.71",
      ],
    },
    {
      heading: "Checking the titre",
      paragraphs: [
        "The reagent gets weaker with time, as moisture creeps in. That is why labs check it daily or before each series. Sodium tartrate dihydrate holds 15.66% water, so 0.1 g brings 15.66 mg. If that uses 3.12 mL, the titre is 5.02 mg/mL.",
        "You can also use pure water, but the amount is tiny: 20 mg is only 0.02 mL, so a small weighing error matters. Liquid standards are easier to handle. Enter the value on their certificate, as it differs a little from lot to lot.",
      ],
    },
    {
      heading: "How much sample to weigh",
      paragraphs: [
        "Aim for a reading that is easy to measure well, for example 2 to 5 mL from a 5 mL or 10 mL burette. The table shows samples that bring about 15 mg of water, so 3 mL of a 5 mg/mL reagent.",
      ],
      table: {
        caption: "Sample for about 15 mg of water",
        head: ["Expected water", "In mg/kg", "Sample"],
        rows: [
          ["0.1%", "1,000", "15 g"],
          ["0.5%", "5,000", "3 g"],
          ["1%", "10,000", "1.5 g"],
          ["5%", "50,000", "0.3 g"],
          ["15%", "150,000", "0.1 g"],
        ],
      },
    },
    {
      heading: "Samples that cause trouble",
      paragraphs: [
        "Ketones and aldehydes react with the methanol in normal reagents and make new water, so the end point creeps. Special reagents without methanol exist for them. Strong oxidisers and reducing substances react with the iodine or iodide and give false results. Very acidic or basic samples need a buffer.",
        "Moist air is the most common error of all. Weigh the syringe before and after you inject, keep bottles closed, and let the drift settle before you start.",
      ],
    },
  ],
  useCases: [
    "Solvent makers and traders who certify water in methanol, acetone or ethyl acetate.",
    "Pharma labs that test the water in an active ingredient.",
    "Oil labs that report traces of water in transformer or lubricating oil.",
    "QC teams that keep a daily record of the titre.",
  ],
  faq: [
    {
      question: "How is the KF factor calculated?",
      answer:
        "Weigh a standard, work out the milligrams of water in it, and divide by the millilitres of reagent it used. Do it three times and take the mean.",
    },
    {
      question: "How do I convert percent water to ppm?",
      answer:
        "Multiply by 10,000. So 0.05% is 500 ppm, or 500 mg/kg. The results show both.",
    },
    {
      question: "Where does 10.71 come from?",
      answer:
        "Each water molecule uses up one iodine molecule, which takes two electrons to make. Two times Faraday's constant, divided by the molar mass of water, gives 10.71 coulombs for each milligram.",
    },
    {
      question: "Do I have to enter the drift?",
      answer:
        "Most instruments subtract it by themselves. Enter a blank only if yours doesn't, or if you dissolved the sample in a solvent that holds water itself.",
    },
  ],
});
