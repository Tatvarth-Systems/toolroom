import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { FUEL_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a mileage figure, such as 20 or 5.5 L/100 km.",
    "Pick its unit under From and the one you want under To.",
    "Read the answer. When the two units run in opposite directions, the working shows a division.",
    "Compare all five units in the lists below.",
  ],
  sections: [
    {
      heading: "Two ways to describe the same car",
      paragraphs: [
        "India quotes how far a car goes on a litre, in km/l. The US and UK quote miles per gallon. In both, a bigger number is better. Much of Europe turns it round and quotes how many litres the car burns over 100 km, so a smaller number is better.",
        "That is why there is no fixed multiplier between km/l and L/100 km. You divide 100 by the figure, and the same sum takes you back. At 20 km/l a car uses 5 litres for 100 km.",
      ],
      formula: [
        "L/100 km = 100 ÷ km/l",
        "L/100 km = 235.215 ÷ US mpg",
        "L/100 km = 282.481 ÷ UK mpg",
      ],
      table: {
        caption: "Mileage in four units",
        head: ["km/l", "L/100 km", "US mpg", "UK mpg"],
        rows: conversionRows(
          FUEL_UNITS,
          "kmpl",
          ["l100", "us-mpg", "uk-mpg"],
          [8, 10, 12, 15, 18, 20, 25, 50],
          1,
        ),
      },
    },
    {
      heading: "US and UK gallons",
      paragraphs: [
        "An imperial gallon is about 20% larger than a US one, so the same car scores a higher mpg in a British review. A car rated at 40 mpg in the UK does about 33.3 mpg in American terms. Check which country a figure comes from before you compare two cars.",
      ],
    },
    {
      heading: "A trap when comparing cars",
      paragraphs: [
        "An extra 2 km/l doesn't always save the same amount. Over 12,000 km, going from 10 to 12 km/l saves 200 litres. Going from 20 to 22 km/l over the same distance saves only about 55 litres.",
        "Litres per 100 km makes this easy to see, because fuel used is what you pay for. When you choose between two vehicles, convert both to L/100 km and compare those figures.",
      ],
    },
    {
      heading: "Claimed and real mileage",
      paragraphs: [
        "The figure in an advertisement comes from a test cycle run under fixed conditions. Traffic, air conditioning, tyre pressure and speed all move the real number, usually down.",
        "To measure your own, fill the tank, note the odometer, drive until you next need fuel and fill up again. Divide the kilometres driven by the litres in the second fill. Averaging a few fills gives a steadier result.",
      ],
    },
  ],
  useCases: [
    "Reading a foreign car review in units you know.",
    "Comparing an imported car's rating with one sold in India.",
    "Turning a dashboard reading in L/100 km into km/l.",
    "Checking whether an upgrade would save much fuel over a year.",
  ],
  faq: [
    {
      question: "What is 5 L/100 km in km/l?",
      answer: "20 km/l. Divide 100 by 5.",
    },
    {
      question: "How do I convert mpg to km/l?",
      answer:
        "Multiply US mpg by 0.4251, or UK mpg by 0.3540. So 30 US mpg is about 12.75 km/l.",
    },
    {
      question: "Is 20 km/l good mileage?",
      answer:
        "For a petrol car it is economical: 5 litres per 100 km, or about 47 US mpg. For a small motorcycle it would be poor, since many do 45 km/l or more.",
    },
    {
      question: "Why won't it accept just mpg?",
      answer:
        "Because US and UK gallons differ by about 20%. Type US mpg or UK mpg, or choose the unit from the menu.",
    },
    {
      question: "Can I convert km/kg for a CNG car?",
      answer:
        "Not here. CNG is sold by weight, and turning kilograms into litres of petrol depends on the energy in each fuel, not only on units.",
    },
  ],
});
