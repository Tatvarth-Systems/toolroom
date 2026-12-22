import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { PRESSURE_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a pressure, such as 32 or 1013 mbar. Negative gauge readings are fine.",
    "Choose the units, or tap a common pair such as psi → bar.",
    "Read the answer, with the multiplication shown below it.",
    "Look through the lists for the same pressure in every unit.",
  ],
  sections: [
    {
      heading: "Tyre pressure in psi, bar and kg/cm²",
      paragraphs: [
        "Air pumps show psi, bar, kPa or kg/cm², depending on where they were made. The first three are clearly different sizes, but bar and kg/cm² are within 2% of each other, so for a tyre you can treat them as the same.",
        "The right figure for your vehicle is on a sticker, usually inside the driver's door or on the fuel flap, and in the manual. The number moulded into the tyre's side is the most the tyre may hold, not the pressure to use. Check it when the tyres are cold.",
      ],
      formula: [
        "1 bar = 100 kPa = 14.504 psi",
        "1 kg/cm² = 98.0665 kPa = 14.223 psi",
      ],
      table: {
        caption: "Tyre pressures",
        head: ["psi", "bar", "kPa", "kg/cm²"],
        rows: conversionRows(
          PRESSURE_UNITS,
          "psi",
          ["bar", "kpa", "kgf"],
          [26, 28, 30, 32, 33, 35, 36, 40, 50],
          2,
        ),
      },
    },
    {
      heading: "Gauge pressure and absolute pressure",
      paragraphs: [
        "A tyre gauge reads zero in open air, even though the air around us presses at about 14.7 psi. That is gauge pressure. Absolute pressure counts from a perfect vacuum, so it is higher by one atmosphere. Data sheets write psig for gauge and psia for absolute.",
        "This page changes units only and doesn't switch between the two. To go from gauge to absolute, add the air pressure of the day, normally close to 101.325 kPa. Most gas law problems need absolute pressure.",
      ],
    },
    {
      heading: "Weather and altitude",
      paragraphs: [
        "Weather maps use hectopascals, which are the same size as millibars. Average pressure at sea level is 1013.25 hPa, or 29.92 inches of mercury. Aircraft altimeters in North America are set in inches of mercury, and in most other places in hectopascals.",
      ],
    },
    {
      heading: "Blood pressure and mercury",
      paragraphs: [
        "Doctors still use millimetres of mercury, from the days when a column of mercury did the measuring. A reading of 120/80 mmHg is about 16.0/10.7 kPa. For what a reading means, ask a doctor. This page only changes the unit.",
        "A torr was defined as 1/760 of an atmosphere. It matches a millimetre of mercury to better than one part in a million, so the two are treated as one unit here.",
      ],
      table: {
        caption: "One standard atmosphere",
        head: ["Unit", "Value"],
        rows: ["kpa", "bar", "psi", "kgf", "mmhg", "inhg"]
          .map((id) => conversionRows(PRESSURE_UNITS, "atm", [id], [1])[0][1])
          .map((value) => {
            const cut = value.indexOf(" ");
            return [value.slice(cut + 1), value.slice(0, cut)];
          }),
      },
    },
  ],
  useCases: [
    "Setting a tyre pump that shows bar from a sticker in psi.",
    "Reading a hydraulic or water pump rating given in MPa.",
    "Converting a barometer reading for a weather log.",
    "Checking units in a physics or chemistry problem.",
  ],
  faq: [
    {
      question: "What is 32 psi in bar?",
      answer: "About 2.21 bar, 220.6 kPa or 2.25 kg/cm².",
    },
    {
      question: "Is 1 bar equal to 1 atmosphere?",
      answer:
        "Almost. One bar is 100 kPa and one standard atmosphere is 101.325 kPa, so an atmosphere is about 1.3% higher.",
    },
    {
      question: "How do I convert MPa to psi?",
      answer:
        "Multiply by 145.04. A pipe rated at 1 MPa holds about 145 psi, or 10 bar.",
    },
    {
      question: "Is hPa the same as mbar?",
      answer:
        "Yes. One hectopascal is exactly one millibar. Weather services changed the name, not the size.",
    },
    {
      question: "Can a pressure be negative?",
      answer:
        "A gauge reading can, and it means a partial vacuum. Absolute pressure can't go below zero.",
    },
  ],
});
