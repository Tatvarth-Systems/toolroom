import { defineContent } from "@/catalog/types";
import { formatNumber } from "@/lib/money";

import { REGIONS } from "./logic";

export const content = defineContent({
  howTo: [
    "Choose where the land is. This sets the size of the bigha and its parts.",
    "If your record uses another size, pick Another size and type the square feet in one bigha.",
    "Enter the area, such as 2.5 or 2 acre 10 guntha.",
    "Choose From and To, or tap a common pair such as bigha → acre.",
    "Check the size of the bigha shown under the state against your own land record.",
  ],
  sections: [
    {
      heading: "A bigha isn't one fixed size",
      paragraphs: [
        "An acre is the same everywhere. A bigha is not. It was set locally, and its size still changes from state to state and sometimes from one district to the next. In West Bengal it is 14,400 square feet. Around Patna it is close to 27,225 square feet, nearly twice as much.",
        "So a price per bigha means little until you know which bigha. The sizes for West Bengal, Bihar and Assam follow official figures. The others are the sizes in common use, because we found no official table for them. Your khatauni, jamabandi, patta or registry document decides, not a converter.",
      ],
      table: {
        caption: "Bigha sizes used by this page",
        head: ["Where", "Square feet", "Bigha in an acre"],
        rows: REGIONS.map(({ name, bigha }) => [
          name,
          formatNumber(bigha),
          formatNumber(43560 / bigha, 3),
        ]),
      },
    },
    {
      heading: "Katha, dhur, biswa and other parts",
      paragraphs: [
        "The bigha divides differently too. In Bihar 20 dhur make a katha and 20 katha make a bigha. In West Bengal 16 chatak make a katha and 20 katha make a bigha. In Assam only 5 katha make a bigha, and each katha has 20 lecha, also spelled lessa. In parts of North and West India a bigha is 20 biswa.",
        "The katha is the easiest to get wrong. It is 720 square feet in West Bengal, 2,880 in Assam and about 1,361 near Patna. Bihar's own revenue glossary says its size varies from region to region within the state.",
      ],
    },
    {
      heading: "Units that stay the same",
      paragraphs: [
        "Some local units are fixed fractions of an acre, so they convert the same way wherever they are used. In southern states land is measured in cents, and in Bihar, West Bengal and Jharkhand the same unit is called a decimal or dismil. Maharashtra and Karnataka use the guntha. Punjab and Haryana use the kanal and marla.",
      ],
      formula: [
        "1 acre = 100 cents (decimals) = 40 guntha",
        "1 acre = 8 kanal = 160 marla",
        "1 acre = 4,840 gaj = 43,560 sq ft",
      ],
      table: {
        caption: "Local units in square feet",
        head: ["Unit", "Square feet", "Square metres"],
        rows: [
          ["1 gaj (square yard)", "9", "0.836"],
          ["1 marla", "272.25", "25.29"],
          ["1 cent or decimal", "435.6", "40.47"],
          ["1 guntha", "1,089", "101.17"],
          ["1 ground", "2,400", "222.97"],
          ["1 kanal", "5,445", "505.86"],
          ["1 acre", "43,560", "4,046.86"],
        ],
      },
    },
    {
      heading: "Before you use a figure in a deal",
      paragraphs: [
        "Agree on the area in square feet, square metres or acres, and have that number written into the agreement beside the local unit. Ask the patwari, talathi or revenue office which size of bigha the record uses.",
        "Then compare it with the measured boundary. A record can be right about the units and still differ from what is on the ground. For flats and rooms, the [area converter](/tools/area-converter) is simpler.",
      ],
    },
  ],
  useCases: [
    "Comparing plots quoted per bigha in one state and per acre in another.",
    "Reading a family land record written in katha, dhur or decimal.",
    "Finding the price per square foot from a rate per guntha or cent.",
    "Checking the area in a sale agreement against the revenue record.",
  ],
  faq: [
    {
      question: "How many bigha make one acre?",
      answer:
        "It depends on the state. In West Bengal it is 3.025 bigha, near Patna 1.6, and with a 17,424 square foot bigha it is 2.5. Choose your state to see the figure.",
    },
    {
      question: "How many square feet are in 1 katha?",
      answer:
        "720 square feet in West Bengal, 2,880 in Assam and about 1,361 around Patna. Other parts of Bihar use other sizes, so check your record.",
    },
    {
      question: "How many guntha are in an acre?",
      answer:
        "40. One guntha is 1,089 square feet, the same as a square with 33-foot sides.",
    },
    {
      question: "Is a cent the same as a decimal?",
      answer:
        "Yes. Both are one hundredth of an acre, or 435.6 square feet. Cent is the usual word in the south, and decimal or dismil in the east.",
    },
    {
      question: "My state isn't in the list. What should I do?",
      answer:
        "Pick Another size and type how many square feet make one bigha in your area. Your revenue office can tell you the size used in your records.",
    },
    {
      question: "Can I use the result in a legal document?",
      answer:
        "Use it to check a figure, not as proof. The area in your registered document and the state's land record is what counts.",
    },
  ],
});
