import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Open a picture, for example a screenshot of your page or chart.",
    "Compare the original with the four simulated views.",
    "Lower the strength to see milder forms, which are more common.",
    "Or switch to List of colors and see which pairs become hard to tell apart.",
  ],
  sections: [
    {
      heading: "How many people see colors differently",
      paragraphs: [
        "Among people with northern European ancestry, about 1 in 12 men and 1 in 200 women have trouble telling some reds and greens apart. In other populations the share is lower, but still several men in every hundred. In a class or a team of 30 there is often at least one.",
        "Very few of them see no color at all. Most see plenty of colors, only fewer different ones, and many don't know about it themselves.",
      ],
      table: {
        caption: "The four views",
        head: ["View", "Medical name", "Typical mix-ups"],
        rows: [
          [
            "Red-blind",
            "Protanopia",
            "Red with black or brown, green with orange",
          ],
          [
            "Green-blind",
            "Deuteranopia",
            "Green with red or brown, blue with purple",
          ],
          ["Blue-blind", "Tritanopia", "Blue with green, yellow with pink"],
          ["No color", "Achromatopsia", "Everything of equal lightness"],
        ],
      },
    },
    {
      heading: "The red and green problem in charts",
      paragraphs: [
        "The sample list on this page uses a common set of chart colors. For somebody who is green-blind, the green for profit and the red for loss turn into nearly the same olive brown. The blue and the purple merge as well. The chart then says nothing about the most important difference in it.",
        "Three things help. Choose colors that also differ in lightness, such as a dark blue and a light orange. Write labels directly on the lines instead of using a legend. And add a second sign, such as an arrow, a plus or a dashed line.",
        "If you still have to choose colors for a chart, start in the [Palette Generator](/tools/palette-generator) and paste the result here.",
      ],
    },
    {
      heading: "How exact the simulation is",
      paragraphs: [
        "The red, green and blue views use the model published by Machado, Oliveira and Fernandes in 2009, which is widely used in research and software. The strength slider blends between normal vision and the full effect, which is a fair approximation of milder forms.",
        "No simulation can show what another person really experiences, and it can't test your own eyes. It is good at one thing: finding places where information gets lost.",
      ],
    },
  ],
  useCases: [
    "Testing charts and dashboards before they go into a report.",
    "Checking status colors, maps and form errors in an app.",
    "Making teaching material that every student in the class can read.",
    "Choosing team colors or game pieces that nobody mixes up.",
  ],
  faq: [
    {
      question: "Can this tell me if I am color blind?",
      answer:
        "No. It shows other people's view and isn't a test. If you suspect that you see colors differently, an optician or eye doctor can check it in a few minutes.",
    },
    {
      question: "Which colors are safe for everybody?",
      answer:
        "Blue with orange works for nearly everyone, and so does any pair with a big difference in lightness. Avoid red with green, green with brown and blue with purple when the difference carries a meaning.",
    },
    {
      question: "Is contrast the same thing?",
      answer:
        "No. Contrast is about reading text on a background, color blindness is about telling two colors apart. A design should pass both, so test your text with the Contrast Checker too.",
    },
    {
      question: "When does the tool report a pair?",
      answer:
        "When two colors are clearly different to start with and end up very close in the simulation. Colors that were already alike aren't listed. The limit is our own rule of thumb, so look at the swatches as well.",
    },
    {
      question: "Are my pictures uploaded?",
      answer:
        "No. All views are calculated on your device. You can check internal dashboards and unpublished designs without sharing them.",
    },
  ],
});
