import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you want to find: the allowed pressure or the needed wall.",
    "Pick the pipe size, the wall and the steel grade.",
    "Pick the type of line. For gas, choose the location class.",
    "Add the pressure in the line to see the stress in the steel.",
    "Compare the test pressure with 95% of yield.",
  ],
  sections: [
    {
      heading: "Is this pipe good for that pressure?",
      paragraphs: [
        "A spare pipe lies in the yard, a customer wants more pressure, or houses have been built beside the line and the location class went up. In each case the question is the same: what may this pipe carry? You need four things: the outside diameter, the wall, the grade and the design factor.",
        "Barlow's formula turns pressure into the stress around the pipe. The design factor then says how much of the yield strength may be used. Mill certificates give the grade. If nobody knows it, the codes make you assume a low one, and a guess is no replacement for that.",
      ],
      formula: [
        "Pressure = 2 × SMYS × Wall × F × E ÷ Outside diameter",
        "Wall = Pressure × Outside diameter ÷ (2 × SMYS × F × E)",
      ],
    },
    {
      heading: "Design factors by location class",
      paragraphs: [
        "More people nearby means a lower factor and a thicker wall. India's rules for natural gas pipelines and the American rules use the same four figures. ASME B31.8 adds 0.80 for the emptiest part of class 1. Lines for crude oil and fuels use 0.72, but PNGRB asks for 0.60 where they cross a railway without casing and 0.50 on bridges.",
        "Crossings, bridges, stations and places where people gather have lower factors than the plain line in classes 1 and 2. A hard road crossed without casing in class 1 needs 0.60, for example. Since an amendment of November 2026, gas lines on railway land in India and close to it need 0.40 in every class. Enter such a value under Other factor.",
      ],
      table: {
        caption:
          "Factors and least test pressure in India (PNGRB, as amended in November 2026)",
        head: [
          "Location class",
          "Typical place",
          "Design factor",
          "Test pressure",
        ],
        rows: [
          ["1", "Open land, few houses", "0.72", "1.25 × design"],
          ["2", "Edge of town", "0.60", "1.25 × design"],
          ["3", "Suburbs, shops, schools", "0.50", "1.5 × design"],
          ["4", "Tall buildings, city", "0.40", "1.5 × design"],
        ],
      },
    },
    {
      heading: "What a 24 inch pipe carries",
      paragraphs: [
        "This table is for a wall of 9.5 mm, without corrosion allowance. Pressure rises in step with the wall: twice the wall carries twice the pressure.",
      ],
      table: {
        caption: "Allowed pressure in bar, 610 × 9.5 mm",
        head: ["Grade", "Class 1", "Class 2", "Class 3", "Class 4"],
        rows: [
          ["X52", "80.7", "67.3", "56.1", "44.9"],
          ["X60", "93.1", "77.6", "64.6", "51.7"],
          ["X65", "100.9", "84.1", "70.1", "56.1"],
          ["X70", "108.8", "90.6", "75.5", "60.4"],
        ],
      },
    },
    {
      heading: "What the formula leaves out",
      paragraphs: [
        "Barlow covers pressure from inside and nothing else. Traffic, soil, long free spans, bends, heat and earthquakes add stress of their own. Thin walls also dent more easily, so projects set a least wall whatever the formula says. Above about 120 °C, steel in gas lines has to be derated, which this page doesn't do.",
        "Old pipe with metal loss needs a separate check of the defect, because the wall is no longer the nominal one. Use this page to check a figure in a report, and leave approval to the engineer who signs for the line. Before a pressure test, look at the heights along the section in the [hydrotest calculator](/tools/hydrotest-calculator).",
      ],
    },
  ],
  useCases: [
    "Engineers who check a figure in a contractor's design.",
    "Inspectors who compare pipe in the yard with the drawing.",
    "Integrity teams after a change of location class.",
    "Students who learn Barlow's formula with real pipe sizes.",
  ],
  faq: [
    {
      question: "What does X65 mean?",
      answer:
        "The steel yields at 65,000 psi or more, which is about 450 MPa. In metric standards the same grade is called L450. Grade B yields at 245 MPa, or 35,500 psi.",
    },
    {
      question: "Outside or inside diameter?",
      answer:
        "Barlow's formula in the pipeline codes uses the nominal outside diameter. That is slightly on the safe side, and it is the figure stamped on the pipe.",
    },
    {
      question: "What is a joint factor of less than 1?",
      answer:
        "Some old ways of welding the long seam were weaker, such as furnace butt welding. The codes give them a lower factor. Seamless pipe and modern ERW and SAW pipe have 1.",
    },
    {
      question: "Is the result the MAOP?",
      answer:
        "It is the design pressure of the pipe. The MAOP is the lowest of several limits: this one, the one from the pressure test, and those of valves, flanges and fittings.",
    },
    {
      question: "Can I use it for plastic or plant pipe?",
      answer:
        "No. PE pipe is rated by SDR and temperature, and plant piping follows ASME B31.3 with its own stress tables. This page is for steel line pipe.",
    },
  ],
});
