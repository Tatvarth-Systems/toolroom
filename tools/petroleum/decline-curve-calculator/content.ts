import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Copy date and rate from Excel and paste them, or open the file.",
    "Say whether the figures are daily rates or monthly totals, and pick the unit.",
    "Enter the least rate that is worth producing.",
    "Compare the three curves in the table.",
    "Save the drawing for your report.",
  ],
  sections: [
    {
      heading: "How long will this well go on?",
      paragraphs: [
        "The well made 86 m³ a day two years ago and makes 53 now. The budget meeting asks what it will give next year and when it stops paying. If nothing else changes, the rate falls along a curve that J. J. Arps described in 1945. The page finds the curve that fits your figures and follows it down to the least rate.",
        "Months with no production are left out of the fit, so a shut-in doesn't bend the curve. They still count as time.",
      ],
    },
    {
      heading: "Three curves, one figure",
      paragraphs: [
        "What sets the curves apart is b. With b = 0, the rate falls by the same percentage every year. With b above 0, the fall itself slows down. Up to 1, this happens in many ordinary wells. The page looks for the best b between 0 and 1.",
        "In the past, all three can fit almost equally well. In the future, they part. The table starts all of them at 100 m³ a day with a yearly decline of 20%.",
      ],
      formula: [
        "Exponential: q = qi × e^(−D × t)",
        "Hyperbolic: q = qi ÷ (1 + b × D × t)^(1 ÷ b)",
        "Harmonic: q = qi ÷ (1 + D × t)",
      ],
      table: {
        caption: "From 100 m³ a day, decline 20% a year, down to 10 m³ a day",
        head: [
          "Curve",
          "After 5 years",
          "After 10 years",
          "After 20 years",
          "Reaches 10 in",
          "Total",
        ],
        rows: [
          [
            "Exponential, b = 0",
            "36.8",
            "13.5",
            "1.8",
            "11.5 years",
            "164,363 m³",
          ],
          [
            "Hyperbolic, b = 0.5",
            "44.4",
            "25.0",
            "11.1",
            "21.6 years",
            "249,748 m³",
          ],
          [
            "Harmonic, b = 1",
            "50.0",
            "33.3",
            "20.0",
            "45.0 years",
            "420,510 m³",
          ],
        ],
      },
    },
    {
      heading: "Which one should I believe?",
      paragraphs: [
        "Take the exponential curve as the careful case, and be wary of a high b from a short history. In the first months, a well still drains the rock around it, and the curve looks flatter than it will be later. If the best b sits at 1, fit later months only.",
        "The method assumes that the well goes on as before: same choke, same lift, same neighbours. A new pump, a workover or water injection starts a new curve. Then paste only the months since that change.",
      ],
    },
    {
      heading: "The words in the result",
      paragraphs: [
        "Still to come is the volume from now until the least rate. EUR, the estimated ultimate recovery, adds what your list shows as produced. If your list starts in the middle of the well's life, add what came before. Nominal decline is the D of the formulas, and the fall over the next year is what you would see in the figures. A nominal 20% means a fall of 18.1% in a year.",
        "This is a quick look and not a reserves report, which has rules of its own. To compare many columns in one graph, use the [chart maker](/tools/csv-chart-maker).",
      ],
    },
  ],
  useCases: [
    "Production engineers who prepare a yearly forecast.",
    "Asset teams who compare wells before a workover.",
    "Finance staff who need a volume and an end date.",
    "Students who learn decline analysis with real figures.",
  ],
  faq: [
    {
      question: "Which date formats work?",
      answer:
        "Days such as 31/01/2026, months such as Jan-26 or 01/2026, and ISO dates. The day comes before the month. Without dates, each line counts as one month.",
    },
    {
      question: "Can I use it for gas wells?",
      answer:
        "Yes, choose a gas unit. Gas wells often have a b between 0 and 0.5. If the line pressure changes, a material balance tells you more than a decline curve.",
    },
    {
      question: "What is the economic limit?",
      answer:
        "The rate at which income just covers the running cost of the well. Divide the monthly cost by the net income for each unit and by the days in the month.",
    },
    {
      question: "Why is b not allowed above 1?",
      answer:
        "With b above 1, the volume grows without end, and the forecast becomes far too high. It appears in tight and shale wells while the flow hasn't settled. These need other methods.",
    },
    {
      question: "Do my production figures leave my computer?",
      answer:
        "No. The file is read and the curve is fitted in your browser. No name of a well or field is needed, so leave it out.",
    },
  ],
});
