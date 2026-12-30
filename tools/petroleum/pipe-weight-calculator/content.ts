import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick the pipe size and enter the wall.",
    "Add the plastic coating and any concrete.",
    "For transport, enter the length and number of pipes, and what the truck can take.",
    "For a crossing, choose Will it float? and enter the density of the water.",
    "Compare weight ÷ lift with what your design asks for.",
  ],
  sections: [
    {
      heading: "Before the crane and the trucks are booked",
      paragraphs: [
        "The stores have to send 170 pipes to the site. How many trucks is that, and can the small crane lift one? A 24 inch pipe with a wall of 9.5 mm weighs 141 kg/m, so a piece of 12 m comes to 1.7 tonnes, plus the coating.",
        "Weight is only half of it. Large pipes fill a truck long before they overload it, because most of the load is air. The page stacks the pipes in rows, each in the gaps of the one below, and says whether weight or space decides. Straps, spacers and local rules on height and width may allow fewer.",
      ],
      formula: [
        "Steel in kg/m = 0.02466 × (Diameter − Wall) × Wall, both in mm",
      ],
      table: {
        caption: "Weight of bare steel line pipe",
        head: ["Size", "Outside × wall, mm", "kg/m", "12 m piece"],
        rows: [
          ["6 inch", "168.3 × 6.4", "25.6", "0.31 t"],
          ["8 inch", "219.1 × 6.4", "33.6", "0.40 t"],
          ["10 inch", "273 × 6.4", "42.1", "0.50 t"],
          ["12 inch", "323.8 × 7.1", "55.5", "0.67 t"],
          ["16 inch", "406.4 × 7.9", "77.6", "0.93 t"],
          ["18 inch", "457 × 7.1", "78.8", "0.95 t"],
          ["20 inch", "508 × 8.7", "107.1", "1.29 t"],
          ["24 inch", "610 × 9.5", "140.7", "1.69 t"],
          ["30 inch", "762 × 11.9", "220.1", "2.64 t"],
          ["36 inch", "914 × 12.7", "282.3", "3.39 t"],
          ["48 inch", "1219 × 15.9", "471.8", "5.66 t"],
        ],
      },
    },
    {
      heading: "Will the pipeline float?",
      paragraphs: [
        "Under a river, in a paddy field or in a wet trench, water pushes the pipe up by the weight of the water it displaces. An empty 24 inch pipe weighs 146 kg/m with its coating, but the lift is 298 kg/m. Without extra weight it comes to the surface, sometimes months after the work, in the first flood.",
        "Nearly all line pipe from 8 inches up floats when it is empty. This is why the empty state counts, and also why gas lines are the harder case: gas adds almost nothing.",
      ],
      table: {
        caption: "Empty pipe with 3 mm coating in fresh water",
        head: ["Pipe", "Weight, kg/m", "Lift, kg/m", "Weight ÷ lift"],
        rows: [
          ["8 inch, 6.4 mm", "35.6", "39.8", "0.89"],
          ["12 inch, 7.1 mm", "58.4", "85.4", "0.68"],
          ["18 inch, 7.1 mm", "82.9", "168.4", "0.49"],
          ["24 inch, 9.5 mm", "146.2", "298.0", "0.49"],
          ["36 inch, 12.7 mm", "290.5", "664.8", "0.44"],
        ],
      },
    },
    {
      heading: "Concrete, weights and safety margin",
      paragraphs: [
        "Concrete around the pipe adds weight but also size, so the first centimetre helps less than you would think. The page finds the thickness at which weight ÷ lift reaches your target. For the 24 inch pipe above and a ratio of 1.1, that is about 45 mm of concrete with 3,040 kg/m³.",
        "Take the target from the design basis of the project. It depends on the river, on the soil above the pipe and on whether the trench can turn to mud, which is heavier than water and lifts more. Soil cover also holds the pipe down, but it can wash away, so designers often don't count on it.",
      ],
    },
    {
      heading: "Why the weighbridge says something else",
      paragraphs: [
        "Mills may deliver a wall that is slightly thicker or thinner than ordered, and bevelled ends take off a little. Differences of a few percent are normal. Payment by weight follows the tolerance in the purchase order. For the strength of the same pipe, use the [pipe pressure calculator](/tools/pipe-pressure-calculator).",
      ],
    },
  ],
  useCases: [
    "Stores staff who plan trucks and lifting gear.",
    "Site engineers before a river crossing.",
    "Buyers who check the tonnage in a quotation.",
    "Contractors who size slings and side booms.",
  ],
  faq: [
    {
      question: "How do I calculate the weight of an MS pipe?",
      answer:
        "Take the outside diameter less the wall, multiply by the wall, both in mm, and then by 0.02466. For 168.3 × 6.4 mm this gives 25.6 kg for each metre.",
    },
    {
      question: "How much weight does 3LPE coating add?",
      answer:
        "About 5.5 kg/m on a 24 inch pipe with 3 mm, which is 4% of the steel. On small pipes the share is larger. FBE alone adds only about 1 kg/m.",
    },
    {
      question: "Does a pipe full of water float?",
      answer:
        "Hardly ever. The water inside cancels most of the lift, and the steel does the rest. The danger is the time when the line is empty, before filling or after dewatering.",
    },
    {
      question: "Does it work for stainless steel?",
      answer:
        "Roughly. Stainless steel is about 2% heavier than the 7,850 kg/m³ used here for carbon steel, so add 2% to the steel weight.",
    },
    {
      question: "Can I trust the number of pipes on a truck?",
      answer:
        "Use it for planning. It assumes straight rows without spacers. The transporter decides, and the rules on height, width and axle load come first.",
    },
  ],
});
