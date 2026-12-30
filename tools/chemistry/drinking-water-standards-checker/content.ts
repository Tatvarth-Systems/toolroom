import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the list to compare with: India, WHO, the US or the EU.",
    "Enter the figures from the lab report. Type <0.005 if the lab found nothing down to that level.",
    "Add more tests from the list, and remove those you don't need.",
    "Check the unit, since metals often come in µg/L and nitrate as nitrogen.",
    "See what lies outside, and compare all four lists in the table.",
  ],
  sections: [
    {
      heading: "Drinking water limits side by side",
      paragraphs: [
        "All figures are in mg/L unless the row says otherwise. For India, the second figure in brackets is the permissible limit where there is no other source. The tool knows many more tests than this table.",
      ],
      table: {
        caption: "Common limits in four lists",
        head: ["Test", "IS 10500", "WHO", "US EPA", "EU"],
        rows: [
          ["pH", "6.5–8.5", "–", "6.5–8.5", "6.5–9.5"],
          ["Total dissolved solids (TDS)", "500 (2,000)", "–", "500", "–"],
          ["Total hardness (as CaCO₃)", "200 (600)", "–", "–", "–"],
          ["Chloride", "250 (1,000)", "–", "250", "250"],
          ["Sulphate", "200 (400)", "–", "250", "250"],
          ["Nitrate (as NO₃)", "45", "50", "44.3", "50"],
          ["Fluoride", "1 (1.5)", "1.5", "4", "1.5"],
          ["Iron", "1", "–", "0.3", "0.2"],
          ["Manganese", "0.1 (0.3)", "0.08", "0.05", "0.05"],
          ["Arsenic", "0.01", "0.01", "0.01", "0.01"],
          ["Lead", "0.01", "0.01", "0.015", "0.01"],
          ["Cadmium", "0.003", "0.003", "0.005", "0.005"],
          ["Chromium, total", "0.05", "0.05", "0.1", "0.05"],
          ["Mercury", "0.001", "0.006", "0.002", "0.001"],
          ["Copper", "0.05 (1.5)", "2", "1.3", "2"],
          ["Uranium", "0.03", "0.03", "0.03", "0.03"],
        ],
      },
    },
    {
      heading: "Which edition of IS 10500 this uses",
      paragraphs: [
        "The Indian figures are from IS 10500:2012 with its four amendments of 2015, 2018, 2021 and 2021. We looked in the portal of the Bureau of Indian Standards on 30 December 2026. It lists this edition, reaffirmed in August 2023, and shows none that replaces it. Some websites speak of a 2026 edition with stricter limits for lead and chromium, but we found no such document at the Bureau.",
        "The amendments matter, because many lists online still show the old figures. Iron went from 0.3 to 1.0 mg/L, and mineral oil from 0.5 to 1.0. Arsenic lost its second limit of 0.05. The permissible limit for boron rose to 2.4, and uranium was added with 0.03. We read the amendments in copies outside the Bureau's website, so check your own licensed copy before you rely on them.",
      ],
    },
    {
      heading: "Four lists, four purposes",
      paragraphs: [
        "WHO publishes guideline values based on health, which countries use to write their own rules. It gives none for hardness, chloride or iron, as people refuse such water for its taste before it harms them. A dash therefore doesn't mean that any amount is fine. The US, for example, controls E. coli by a rule about repeated samples and not by one figure.",
        "The US has two kinds. Primary limits are law. Secondary ones, such as for iron or TDS, are advice about taste and stains. Lead and copper have action levels for samples at the tap. The EU also separates health limits from indicator values, and tightens lead and chromium in January 2036.",
      ],
    },
    {
      heading: "Reading a lab report",
      paragraphs: [
        "Results such as <0.005 or BDL mean that the lab found nothing down to its detection limit. That only helps if this limit is below the legal one. If a lab writes <0.05 for lead, you still don't know whether the water passes, and the tool says so.",
        "Before you compare, see if the figures fit together at all with the [water analysis checker](/tools/water-analysis-checker). Take a new sample before you spend money on treatment. If bacteria are the problem, start with the [chlorine dose](/tools/chlorine-dose-calculator) and find out how they got in.",
      ],
    },
  ],
  useCases: [
    "Households and housing societies with a borewell report in hand.",
    "Labs that check a client's results against foreign limits.",
    "Exporters and hotels whose guests or buyers ask for WHO or EU values.",
    "Students comparing how countries set limits.",
  ],
  faq: [
    {
      question: "What is the difference between acceptable and permissible?",
      answer:
        "IS 10500 wants water to meet the acceptable limit. The permissible limit is higher and only for places without another source. Above it, the water has to be rejected.",
    },
    {
      question: "Is water safe if all my results are within the limits?",
      answer:
        "Not for certain. A report covers only what was tested, on one day, in one bottle. Germs can come and go with the rain. Test for E. coli regularly, and ask your health authority if in doubt.",
    },
    {
      question: "What TDS is good for drinking?",
      answer:
        "IS 10500 accepts up to 500 mg/L, and 2,000 mg/L where there is nothing else. TDS says little about safety: water with 200 mg/L can hold arsenic, and water with 700 mg/L may only taste of minerals.",
    },
    {
      question: "How do I turn ppb into mg/L?",
      answer:
        "Divide by 1,000. In water, 1 ppb is 1 µg/L, so 10 ppb of arsenic is 0.01 mg/L. You can also leave the figure as it is and choose µg/L as the unit.",
    },
    {
      question: "Can I use this for packaged drinking water?",
      answer:
        "No. In India, bottled water has its own standards, IS 14543 for packaged drinking water and IS 13428 for natural mineral water, and their limits differ.",
    },
  ],
});
