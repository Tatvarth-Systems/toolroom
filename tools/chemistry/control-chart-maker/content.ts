import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the results of your control sample, one in each line and the oldest first. A date may stand in front.",
    "Choose where the limits come from: your first results, or a mean and SD that you already have.",
    "Say how many control results belong to one run.",
    "Tick the Westgard rules that your lab uses.",
    "Read the table of results to look at, then print the chart or save it as PNG or SVG.",
  ],
  sections: [
    {
      heading: "What a control chart is for",
      paragraphs: [
        "A control sample is one whose value you know well. You test it along with your real samples, day after day. If it comes out right, the method works. The chart puts these results in a row, so you see a problem coming before a customer does.",
        "The line in the middle is the mean. The lines around it stand 1, 2 and 3 standard deviations away. When only chance is at work, about 95 of 100 results fall within 2 SD, and all but about 3 in 1,000 within 3 SD.",
        "In clinical labs this picture is called a Levey-Jennings chart. In industry the same idea is known as a Shewhart chart for single values, where the SD is often worked out from the steps between neighbours. This page uses the ordinary SD.",
      ],
    },
    {
      heading: "The Westgard rules",
      paragraphs: [
        "If you reject every result beyond 2 SD, you throw away good runs. James Westgard therefore combined several rules, each of which catches a different kind of trouble.",
      ],
      table: {
        caption: "What each rule points to",
        head: ["Rule", "Broken when", "Often means"],
        rows: [
          ["1-2s", "1 result beyond 2 SD", "A warning only"],
          ["1-3s", "1 result beyond 3 SD", "Chance error or a big shift"],
          ["2-2s", "2 in a row beyond 2 SD, same side", "A shift"],
          ["R-4s", "1 above +2 SD and 1 below −2 SD in a run", "Chance error"],
          ["4-1s", "4 in a row beyond 1 SD, same side", "A small shift"],
          [
            "10x",
            "10 in a row on one side of the mean",
            "A shift or slow drift",
          ],
        ],
      },
    },
    {
      heading: "Setting good limits",
      paragraphs: [
        "Take at least 20 results from different days, with the usual changes of analyst, reagent and instrument. Twenty results from one afternoon look far too good, and the limits get so narrow that ordinary days break them.",
        "Then keep these limits. If you work them out again with each new result, a slow drift pulls them along and hides itself. Set new ones when the control material, the instrument or the method changes. The tolerance of a product isn't a control limit either, as it says what the customer accepts and not what your method does.",
      ],
    },
    {
      heading: "When a rule is broken",
      paragraphs: [
        "Hold back the results of that run and look for the cause. Think of what changed: a new bottle of titrant, an old standard, a different balance, the room temperature. Don't just repeat the control until it fits. Write down what you found and what you did, since auditors ask for exactly that.",
      ],
    },
  ],
  useCases: [
    "Test labs that keep control charts for ISO/IEC 17025.",
    "Medical labs that follow a control serum from day to day.",
    "Plants that watch a titration or a pH meter with a reference sample.",
    "Anyone who has outgrown a chart drawn by hand on graph paper.",
  ],
  faq: [
    {
      question: "Can I paste from Excel?",
      answer:
        "Yes. Copy one column of results, or two with the date or batch first. A heading in the first line is skipped. Up to 200 results fit on one chart.",
    },
    {
      question: "Why is R-4s never broken on my chart?",
      answer:
        "This rule compares results within one run. With one control result in each run there is nothing to compare. If you test two controls together, choose 2 results.",
    },
    {
      question: "Can I chart two control levels together?",
      answer:
        "Make one chart for each level, since each has its own mean and SD. Rules that work across levels aren't covered here.",
    },
    {
      question: "Is my data saved?",
      answer:
        "No. The results stay in this tab and are gone when you close it. Keep your list in a file and paste it again next time.",
    },
  ],
});
