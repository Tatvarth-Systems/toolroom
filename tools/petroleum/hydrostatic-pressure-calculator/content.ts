import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you want to find.",
    "Pick metric or US units. Figures you have typed are converted.",
    "Enter the true vertical depth and the mud weight.",
    "Add the other figures for your question, such as the margin.",
    "Read the result and the steps below it.",
  ],
  sections: [
    {
      heading: "What does the mud hold back?",
      paragraphs: [
        "The geologist expects 345 bar at 2,800 m, and the pits hold mud of 1.25 g/cc. Is that enough? The column gives 343 bar, so it isn't. With a margin of 15 bar, the mud has to weigh 1.31 g/cc. For 120 m³ this takes 10.7 tonnes of barite, and the volume grows by 2.5 m³.",
        "Only the vertical depth counts. A deviated well may be 3,600 m long and 2,800 m deep, and its mud presses like a column of 2,800 m.",
      ],
      formula: [
        "Pressure in bar = 0.0981 × Mud weight in g/cc × Depth in m",
        "Pressure in psi = 0.052 × Mud weight in ppg × Depth in ft",
      ],
    },
    {
      heading: "Mud weights side by side",
      paragraphs: [
        "Indian rigs speak of specific gravity or g/cc, service companies often of ppg, and programs may ask for a gradient. This table has all of them.",
      ],
      table: {
        caption: "Mud weight, gradient and pressure",
        head: [
          "g/cc",
          "ppg",
          "bar/m",
          "psi/ft",
          "Bar at 1,000 m",
          "Bar at 3,000 m",
        ],
        rows: [
          ["1.0", "8.35", "0.0981", "0.434", "98.1", "294.2"],
          ["1.1", "9.18", "0.1079", "0.477", "107.9", "323.6"],
          ["1.2", "10.01", "0.1177", "0.520", "117.7", "353.0"],
          ["1.3", "10.85", "0.1275", "0.564", "127.5", "382.5"],
          ["1.5", "12.52", "0.1471", "0.650", "147.1", "441.3"],
          ["1.8", "15.02", "0.1765", "0.780", "176.5", "529.6"],
          ["2.1", "17.53", "0.2059", "0.910", "205.9", "617.8"],
        ],
      },
    },
    {
      heading: "When the level falls",
      paragraphs: [
        "On losses, or when pipe is pulled without filling the hole, the mud level drops and pressure goes with it. With 1.25 g/cc, 100 m of level are worth 12 bar, which is most of a usual margin. Enter the fall to see what is left at depth.",
      ],
    },
    {
      heading: "While the pumps run",
      paragraphs: [
        "Pushing mud up the annulus costs pressure, and the bottom of the hole feels it as extra weight. This is the equivalent circulating density, or ECD. A loss of 14 bar at 2,800 m turns 1.25 into 1.30 g/cc. If the rock breaks at 1.28, the well is quiet with the pumps off and loses mud with the pumps on.",
        "The loss in the annulus comes from your hydraulics program or from a pressure tool in the string. It isn't the pressure on the standpipe, most of which is spent in the string and the bit. Cuttings in the mud add a little more. For volumes and lag time, go on to the [annular volume calculator](/tools/annular-volume-calculator).",
      ],
    },
  ],
  useCases: [
    "Drilling engineers who check a figure in the mud programme.",
    "Mud engineers who order barite before weighting up.",
    "Rig staff who switch between g/cc and ppg.",
    "Students who prepare for a well control course.",
  ],
  faq: [
    {
      question: "Why does my sheet show slightly more psi?",
      answer:
        "The usual factor 0.052 is rounded. The exact one is 0.05195, so this page gives about 0.1% less. For 13.5 ppg at 12,000 ft that is 8,416 psi in place of 8,424.",
    },
    {
      question: "Can I use it as a kill sheet?",
      answer:
        "No. Killing a well needs shut-in pressures, slow pump rates and a step-by-step schedule. Use your company's approved sheet and trained people.",
    },
    {
      question: "What margin should I use?",
      answer:
        "The one in your mud programme. It depends on the hole size, the type of well and the rules of the operator. The page has no default that fits every well.",
    },
    {
      question: "Does temperature matter?",
      answer:
        "In deep, hot wells, yes. Mud gets lighter as it warms and heavier under pressure. The mud weight from the pit is close enough for most checks, but not where the margin is narrow.",
    },
    {
      question: "Does it work for water or cement?",
      answer:
        "Yes, for any column of liquid. Enter the density of the water, brine or cement slurry. It doesn't work for gas, whose density changes with depth.",
    },
  ],
});
