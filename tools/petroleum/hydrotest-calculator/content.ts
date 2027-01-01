import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether you check the hold, look for air, or plan the test.",
    "Enter the pipe and the length under test.",
    "For the hold, enter pressure and average water temperature at the start and end.",
    "Compare the unexplained change with the limit of 0.3 bar.",
    "Keep the working with your test record.",
  ],
  sections: [
    {
      heading: "The gauge has dropped by 1.4 bar. Is it a leak?",
      paragraphs: [
        "It is the end of a 24-hour hold. The contractor says that the water cooled overnight, and you have to sign or refuse. Both can be true, so the question is how much of the drop the temperature explains. For a 24 inch line at 122 bar, water that cools from 26.4 to 26.0 °C explains 1.38 bar. The missing 0.02 bar are far below the limit, and the test has passed.",
        "Water wants to swell and shrink about eight times as much as steel does. Locked in a pipe, it can't, so the pressure moves. The page compares how both grow, and allows for the pipe that gives a little and the water that is squeezed.",
      ],
      formula: [
        "ΔP = B × ΔT ÷ (0.884 × ri ÷ t + A)",
        "B = Swelling of water less that of steel, per °C",
        "A = Compressibility of water, per bar",
      ],
    },
    {
      heading: "How much 1 °C is worth",
      paragraphs: [
        "Look at how steep these figures are. On a 24 inch line at 25 °C, a mistake of 0.1 °C in the average temperature is worth 0.33 bar, which is more than the whole limit. That is why specifications ask for thermometers at several points and for a day of waiting before the hold begins.",
        "In cold water the effect fades, and close to 4 °C it even turns round. Winter tests in the hills need this correction most of all, because habit gives the wrong answer there.",
      ],
      table: {
        caption: "Change in bar for each °C, at 100 bar",
        head: [
          "Water",
          "12 inch, 7.1 mm",
          "24 inch, 9.5 mm",
          "36 inch, 12.7 mm",
        ],
        rows: [
          ["10 °C", "1.17", "1.04", "0.99"],
          ["15 °C", "2.08", "1.85", "1.76"],
          ["20 °C", "2.91", "2.58", "2.46"],
          ["25 °C", "3.68", "3.26", "3.11"],
          ["30 °C", "4.39", "3.88", "3.70"],
          ["35 °C", "5.05", "4.46", "4.26"],
        ],
      },
    },
    {
      heading: "The limits in India",
      paragraphs: [
        "PNGRB's technical standards for natural gas pipelines and for petroleum product pipelines ask for a hold of at least 24 hours. The change that temperature doesn't explain may be 0.3 bar at most. The test pressure is 1.25 times the design pressure for oil, fuel and gas lines in class 1 and 2, and 1.5 times for gas in class 3 and 4. The stress must stay below 95% of the yield strength.",
        "We read these texts in December 2026, the one for gas with its amendment of 26 November 2026. Your contract can ask for more. The method is the one in Engineers India's test specification, with newer data for water. That specification reads A and B at the end of the test. This page reads them halfway between start and end, which gives the same for a few tenths of a degree and a truer figure for more.",
      ],
    },
    {
      heading: "Air in the line hides leaks",
      paragraphs: [
        "Trapped air works like a spring and makes a leak look small. So after reaching the pressure, drain water until it falls by 0.5 bar, do it a second time, and measure the second amount. If it is more than 1.06 times the theory, there is too much air, and the pigs have to run again.",
        "On a hilly section, the gauge doesn't show the whole truth: 10 m of height are about 1 bar. Plan the test finds the reading at which the highest point gets enough pressure, and warns if the valley would go above 95% of yield. The limits of the pipe itself are in the [pipe pressure calculator](/tools/pipe-pressure-calculator).",
      ],
    },
  ],
  useCases: [
    "Officers who witness a hydrotest and sign the record.",
    "Contractors who prepare calculations for the test report.",
    "Engineers who split a hilly line into test sections.",
    "Third-party inspectors who check a contractor's sheet.",
  ],
  faq: [
    {
      question: "Which temperature do I enter?",
      answer:
        "The average temperature of the water along the section, from sensors on the buried pipe. Air temperature or a sensor on an exposed pipe in the sun gives nonsense.",
    },
    {
      question: "What if the pressure went up?",
      answer:
        "The same sum applies. Water that warms by 1 °C can add 3 bar or more. If the rise is larger than the temperature explains, a reading is wrong, because a leak never adds pressure.",
    },
    {
      question: "How large is the leak?",
      answer:
        "The page turns the unexplained drop into litres for the whole hold. That helps to tell a weeping flange from a pinhole. It doesn't say where the leak is.",
    },
    {
      question: "Does it work for plant piping or a tank?",
      answer:
        "Not well. Pipes above ground follow the sun, and valves and flanges leak a little. The method is for buried, welded sections of pipeline filled with water.",
    },
    {
      question: "Why does my contractor's sheet differ a little?",
      answer:
        "Many sheets read A and B from printed charts. This page uses the international equation for water, which agrees with the printed table within 1.5% from 15 to 30 °C, and differs more in colder water.",
    },
  ],
});
