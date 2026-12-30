import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy the columns from Excel and paste them, or open the file. Leave out names.",
    "Choose the reference cell that was used.",
    "Check both limits against your specification.",
    "Read which stretches fail and look at the drawing.",
    "Download the result for every point as CSV.",
  ],
  sections: [
    {
      heading: "Two hundred test posts, and one question",
      paragraphs: [
        "The round of the test posts is done, and the readings are in Excel. Somebody now has to find the weak ones, say from which km to which km, and draw the graph for the report. Paste the columns here and all three are done. Volts and millivolts both work, and so do readings where the minus sign was left out.",
        "Neighbouring points that fail are joined into one stretch. A single bad point is often a bad reading or a broken cable. Five in a row point to damaged coating, a shorted casing or a rectifier that is off.",
      ],
    },
    {
      heading: "The criteria",
      paragraphs: [
        "India's PNGRB sends pipeline companies to the American standard SP0169, and to IS 8062 for product lines. The usual test for steel in soil is an OFF potential of -850 mV or more negative, measured against copper sulphate. OFF means at the moment the current is cut, when the voltage drop in the soil is gone.",
        "If a point misses that, the second test may still pass it: the current must have shifted the steel by at least 100 mV from its natural potential. For this you need readings with the protection off for long enough. Add them as a fourth column.",
      ],
      table: {
        caption: "How a point is judged, against copper sulphate",
        head: ["OFF potential", "Result"],
        rows: [
          ["-850 to -1,200 mV", "Protected"],
          [
            "Weaker than -850 mV, 100 mV or more from natural",
            "Protected by shift",
          ],
          [
            "Weaker than -850 mV, less than 100 mV from natural",
            "Under-protected",
          ],
          ["More negative than -1,200 mV", "Over the limit"],
          ["Not measured, ON weaker than -850 mV", "Under-protected"],
          ["Not measured, ON -850 mV or more negative", "OFF reading needed"],
        ],
      },
    },
    {
      heading: "Why an ON reading is not enough",
      paragraphs: [
        "While the current flows, the meter also shows the voltage that the current loses in the soil. A post can read -1,150 mV ON and only -800 mV OFF. So this page never calls a point protected by its ON reading alone. It can call it a failure, because the OFF potential is normally weaker still.",
        "PNGRB's gas standard asks for ON readings at all test stations every quarter and for OFF readings along the whole line once a year. Between two yearly rounds, compare ON with the ON of the last round where OFF was good.",
      ],
    },
    {
      heading: "Too much is also a fault",
      paragraphs: [
        "A strongly negative potential makes hydrogen at the steel. It can lift the coating and harm high-strength steel. The figure most often named is -1,200 mV OFF, but companies set their own, so the limit is a field. In soil with active bacteria, many ask for -950 mV in place of -850.",
        "If OFF is more negative than ON, the columns may be swapped, or a neighbour's current is entering the pipe. The page counts such points. To find a stretch on the map, use the [chainage calculator](/tools/chainage-calculator). If digging shows metal loss, go on to the [corroded pipe check](/tools/corroded-pipe-strength-calculator).",
      ],
    },
  ],
  useCases: [
    "CP engineers who report the quarterly and the yearly round.",
    "Contractors who hand over survey data with a graph.",
    "Maintenance officers who decide where to dig or test the coating.",
    "Auditors who check a survey against the criterion.",
  ],
  faq: [
    {
      question: "Which columns do I need?",
      answer:
        "A chainage and either ON or OFF. Natural potential is optional. With headings, the order doesn't matter. Without them, use chainage, ON, OFF, natural. Other columns are ignored.",
    },
    {
      question: "Can I use readings against silver chloride?",
      answer:
        "Yes. Choose the cell, and 50 mV are added for silver chloride in sea water, or 70 mV for calomel. These are the differences in the American rule 49 CFR 192, Appendix D.",
    },
    {
      question: "Can it read a close interval survey?",
      answer:
        "Yes, up to 20,000 lines. The table shows the first 300, and the CSV has all of them. Clean out spikes from road crossings and wire breaks first.",
    },
    {
      question: "Does it cover AC interference?",
      answer:
        "No. AC voltage and current density need their own limits. A point can pass here and still corrode through AC, for example beside a power line.",
    },
    {
      question: "Is my survey uploaded?",
      answer:
        "No. The file is read in your browser and stays on your device. Leave out the name of the line all the same, because the page doesn't need it.",
    },
  ],
});
