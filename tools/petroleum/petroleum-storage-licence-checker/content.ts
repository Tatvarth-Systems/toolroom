import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the product. Its class appears beside it.",
    "Enter the most you will keep at one time and the size of the largest tank or drum.",
    "Add other products that are kept at the same place.",
    "Tick what applies, such as a pump that fills vehicles.",
    "Read the answer, the reason and the office to ask.",
  ],
  sections: [
    {
      heading: "Before the tank is ordered",
      paragraphs: [
        "A factory wants its own diesel tank of 5,000 litres, because the generators drink a drum a day. The salesman says that nothing is needed below 25,000 litres, the neighbour says 2,500. The oil company's officer is asked and should know at once. For this tank, the answer is yes: a licence from PESO, Form XV.",
        "PESO is the Petroleum and Explosives Safety Organisation, which grants most licences under the Petroleum Act of 1934 and the Petroleum Rules of 2002.",
      ],
    },
    {
      heading: "The three classes and their free limits",
      paragraphs: [
        "What counts is the flash point, the temperature at which the vapour first catches fire. The certificate of the product shows it. For each class, the Act leaves a certain amount free.",
      ],
      table: {
        caption: "Storage without a licence, at one place",
        head: ["Class", "Flash point", "Examples", "Free up to"],
        rows: [
          [
            "A",
            "Below 23°C",
            "Petrol, ethanol, acetone",
            "30 litres, not for sale",
          ],
          [
            "B",
            "23 to below 65°C",
            "Diesel, kerosene",
            "2,500 litres, no container above 1,000 litres",
          ],
          [
            "C",
            "65 to below 93°C",
            "Furnace oil, LDO",
            "45,000 litres, stored by the rules",
          ],
          ["None", "93°C or more", "Lubricating oil", "No limit in this law"],
        ],
      },
    },
    {
      heading: "The trap with diesel",
      paragraphs: [
        "Many remember the 2,500 litres and forget the second half of the sentence: no container may hold more than 1,000. A single tank of 2,000 litres is therefore not free, although it is below the limit. Above 1,000 litres, the rules speak of bulk, and a different form applies.",
        "The tank that is built into a generator or attached to it is exempt under section 9 of the Act. A separate store that feeds it is not. Whether a day tank on a stand counts as attached is a question for PESO.",
        "High flash diesel for ships has 66°C or more and falls into class C. So go by the certificate and not by the name.",
      ],
    },
    {
      heading: "Which form, and from whom",
      paragraphs: [
        "The district authority licenses small stores in drums: Form XII for class A up to 300 litres and Form XIII for class B up to 25,000. The rest goes to PESO. Form XIV is for tanks with a pump that fuels motor vehicles, such as a consumer pump in a transport yard. Form XV is for other tanks, and Form XVI for larger stores in drums.",
        "Furnace oil up to 45,000 litres needs no licence, but rules remain: a steel tank, a wall around tanks above 5,000 litres, and a one-time approval of your plans by PESO before you store more than 5,000 litres. And it must not share a place with another class.",
        "A draft of September 2026 would let the district fire officer, in place of the district authority, issue the no-objection certificate. It leaves these limits as they are. LPG and other gases in tanks follow the pressure vessel rules; for their filling limit, see the [LPG tank calculator](/tools/lpg-tank-calculator).",
      ],
    },
  ],
  useCases: [
    "Oil company officers who advise bulk customers.",
    "Factories, hospitals and builders with diesel for generators.",
    "Transport firms that plan their own pump.",
    "Safety officers who prepare for an inspection.",
  ],
  faq: [
    {
      question: "How much diesel can I store without a licence in India?",
      answer:
        "Up to 2,500 litres at one place, if no tank or drum holds more than 1,000 litres. That is section 7 of the Petroleum Act. State and local rules can be stricter.",
    },
    {
      question: "Can I use several tanks of 990 litres?",
      answer:
        "Two of them stay below 2,500 litres and are free under the Act. A third takes you to 2,970 litres, and then Form XIII is needed. Tanks at the same place are added up.",
    },
    {
      question: "How much petrol may I keep?",
      answer:
        "30 litres, not for sale, in closed metal cans of up to 25 litres. The owner of a vehicle or engine may keep up to 100 litres to run it, with extra conditions above 30.",
    },
    {
      question: "Does the page cover the safety distances?",
      answer:
        "No. They depend on the form, the size and the class, and stand in the conditions of each form. PESO checks them on your drawing.",
    },
    {
      question: "Why is this tool in Beta?",
      answer:
        "The limits were read in the Act, the Rules and PESO's guide of January 2025, but no PESO officer has reviewed the page. Treat it as a first answer.",
    },
  ],
});
