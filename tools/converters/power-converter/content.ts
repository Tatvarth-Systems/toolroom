import { defineContent } from "@/catalog/types";

import { conversionRows } from "../_kit/units";
import { POWER_UNITS } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a power rating, such as 1.5 ton, 5 hp or 2000 W.",
    "Choose the units. Horsepower comes in three kinds, so check which one your figure uses.",
    "Read the answer and the multiplication behind it.",
    "See below how many electricity units that much power uses in an hour and in a month.",
  ],
  sections: [
    {
      heading: "Horsepower comes in more than one size",
      paragraphs: [
        "Mechanical horsepower is about 745.7 watts and is what American and British engine figures use. Metric horsepower, marked PS, CV or sometimes just hp, is about 735.5 watts and is common for cars from Europe and Japan. Electric motors are often rated with a horsepower of exactly 746 watts.",
        "The gap is about 1.4%. It is small, but it explains why one engine is listed as 100 PS in one brochure and 98.6 bhp in another.",
      ],
      formula: ["kW = Mechanical hp × 0.7457", "kW = PS × 0.7355"],
      table: {
        caption: "Horsepower to kilowatts",
        head: ["Horsepower", "Kilowatts", "PS"],
        rows: conversionRows(
          POWER_UNITS,
          "hp",
          ["kw", "ps"],
          [0.5, 1, 2, 5, 10, 50, 100, 150, 200],
          2,
        ),
      },
    },
    {
      heading: "AC tons, BTU and kilowatts",
      paragraphs: [
        "A ton of cooling has nothing to do with how heavy the unit is. It is the rate at which a US ton of ice, melting over a day, takes in heat: 12,000 BTU an hour, or about 3.517 kW.",
        "This is the heat an air conditioner moves, not the electricity it draws. A 1.5 ton unit moves about 5.3 kW of heat but may draw only 1.5 kW or so from the socket, because it pumps heat instead of making it. Use the input power on the label to estimate your bill.",
      ],
      table: {
        caption: "Air conditioner sizes",
        head: ["Tons", "BTU per hour", "Kilowatts of cooling"],
        rows: conversionRows(
          POWER_UNITS,
          "tr",
          ["btuh", "kw"],
          [0.8, 1, 1.5, 2, 3, 5],
          2,
        ),
      },
    },
    {
      heading: "From watts to electricity units",
      paragraphs: [
        "Multiply kilowatts by hours to get kilowatt-hours, the units on your bill. The page does this for one hour, and for eight hours a day over 30 days. A 2 kW geyser running for one hour uses 2 units.",
        "The figure assumes the appliance runs flat out the whole time. Fridges, irons and air conditioners switch on and off, so their real use is lower. The [energy converter](/tools/energy-converter) turns units into joules or BTU.",
      ],
    },
    {
      heading: "Kilowatts and kVA",
      paragraphs: [
        "Generators, inverters and UPS units are sold in kVA. This is not another name for kilowatts. Multiply the kVA by the power factor, which is often about 0.8, to get the kilowatts it can deliver. A 5 kVA generator at that power factor supplies about 4 kW.",
      ],
      formula: ["kW = kVA × Power factor"],
    },
  ],
  useCases: [
    "Comparing engine figures given in PS, bhp and kW.",
    "Choosing an inverter or generator for a list of appliances in watts.",
    "Checking an air conditioner's BTU rating against its tonnage.",
    "Picking a water pump rated in hp when the wiring is planned in kW.",
  ],
  faq: [
    {
      question: "How many watts is 1 hp?",
      answer:
        "About 745.7 watts for mechanical horsepower, 735.5 for metric horsepower and 746 for an electric motor's rating.",
    },
    {
      question: "How many BTU is a 1.5 ton AC?",
      answer: "18,000 BTU per hour, because each ton is 12,000.",
    },
    {
      question: "Is bhp the same as hp?",
      answer:
        "The unit is the same size. Brake horsepower says how it was measured: at the engine's output shaft.",
    },
    {
      question: "How many kW is a 5 hp motor?",
      answer:
        "About 3.73 kW of output at the shaft. It draws somewhat more than that from the supply, because no motor is perfectly efficient.",
    },
    {
      question: "Is a higher wattage always better?",
      answer:
        "No. Wattage says how much power something uses, not how well it does the job. For lights compare lumens, and for air conditioners compare the star rating.",
    },
  ],
});
