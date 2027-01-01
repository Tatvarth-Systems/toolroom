import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the base: a million hours, or 200,000 as in the US.",
    "Enter the hours, or people, days and hours a day.",
    "Enter each case once, in its worst class.",
    "Add the days lost.",
    "Read the rates and copy them into the report.",
  ],
  sections: [
    {
      heading: "The monthly HSE report",
      paragraphs: [
        "The figures are due on the first of the month. The contractor has sent man-hours, the site register shows five cases, and head office wants LTIFR, TRIR and severity rate, for the month and for the year so far. The sums are short, but one case in the wrong box or the wrong base makes the table useless.",
        "Take 420 people, 250 days of 8 hours and 10,000 hours of overtime: 850,000 hours. One lost time injury with 24 days away, one restricted case and three medical treatments give an LTIFR of 1.18, a TRIR of 5.88 and a severity rate of 28.2 per million hours.",
      ],
    },
    {
      heading: "The rates and what they count",
      paragraphs: [
        "The Indian standard IS 3786 and the oil and gas producers' group IOGP count per million hours. The American OSHA counts per 200,000, which is about what 100 people work in a year. The same site therefore shows a figure five times smaller in the American way. Always write the base beside the rate.",
      ],
      formula: [
        "LTIFR = (Deaths + Lost time injuries) × Base ÷ Hours",
        "TRIR = (Deaths + Lost time + Restricted + Medical treatment) × Base ÷ Hours",
        "Severity rate = Days lost × Base ÷ Hours",
      ],
      table: {
        caption: "The example above on both bases",
        head: ["Rate", "Per 1,000,000 hours", "Per 200,000 hours"],
        rows: [
          ["LTIFR", "1.18", "0.24"],
          ["TRIR", "5.88", "1.18"],
          ["Severity rate", "28.2", "5.6"],
          ["DART", "2.35", "0.47"],
        ],
      },
    },
    {
      heading: "Rules that people get wrong",
      paragraphs: [
        "Count contractors, both their hours and their injuries. In most oil and gas work they are the larger part. Take hours really worked, with overtime, without leave. First aid is not counted at all. A case that begins as medical treatment and later leads to a day at home moves to lost time, and last month's figure has to be corrected.",
        "For a death, IS 3786 charges 6,000 days, and it has a list for permanent injuries. We read this in the edition of 1983. One of 2022 has replaced it, so compare it with your copy. The page adds the 6,000 by itself. For the year so far, add up the hours and the cases of all months and calculate once. The average of twelve monthly rates is wrong, because months with few hours weigh too much.",
      ],
    },
    {
      heading: "One case is not a trend",
      paragraphs: [
        "On a small site, a single injury makes the rate jump. The table below the result shows the range in which the true long-run rate probably lies. For one case in 850,000 hours, it runs from 0.03 to 6.55. If the rate of last year lies inside, you can't say from the numbers alone that anything has become better or worse.",
        "Zero cases don't prove that a site has no risk either. With none in 850,000 hours, a long-run rate of up to 4.34 is still possible. Look at near misses, open permits and inspections too, and use a [control chart](/tools/control-chart-maker) for longer series.",
      ],
    },
  ],
  useCases: [
    "HSE officers who prepare the monthly report.",
    "Contractors who fill in a pre-qualification form.",
    "Managers who compare sites of different size.",
    "Students of industrial safety.",
  ],
  faq: [
    {
      question: "Is LTIFR the same as LTIR?",
      answer:
        "The idea is the same. LTIFR usually means per million hours, and LTIR in American papers per 200,000. IOGP says LTIR and still uses a million. Read the base, not the letters.",
    },
    {
      question: "Are deaths part of the lost time injuries?",
      answer:
        "Yes, in IOGP's and in the usual Indian count. Enter them in the field for deaths only. The page adds them to both LTIFR and TRIR. OSHA's DART rate leaves them out.",
    },
    {
      question: "Do I count the day of the accident as lost?",
      answer:
        "No, days are counted from the day after it. Whether weekly holidays count depends on the system: OSHA counts calendar days. Check your company's rule and keep to it.",
    },
    {
      question: "Which injuries must be reported to the authorities?",
      answer:
        "That is a matter of law and differs by country and state. IS 3786 has a separate frequency rate for reportable cases only. Enter just those cases to get it.",
    },
    {
      question: "Do I need to enter names?",
      answer:
        "No, and please don't keep them in notes beside the figures. The page only needs numbers, and they stay in your browser.",
    },
  ],
});
