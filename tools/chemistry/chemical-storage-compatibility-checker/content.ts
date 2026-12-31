import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the chemicals in your store, one on each line.",
    "Check the hazard group of each against its safety data sheet.",
    "Choose a group for chemicals that the page doesn't know.",
    "Read the pairs to keep apart and the reason for each.",
    "Use the suggested split as a start for your cupboards.",
  ],
  sections: [
    {
      heading: "Why sorting by alphabet is dangerous",
      paragraphs: [
        "In an alphabetical store, acetic acid stands close to ammonium nitrate, and methanol close to nitric acid. One leaking bottle is enough to bring them together. Sorting by hazard keeps apart what reacts. It needs only a few places: acids, alkalis, oxidizers, flammables, poisons, and a dry corner for whatever reacts with water.",
      ],
    },
    {
      heading: "Groups that must not share a cupboard",
      paragraphs: [
        "The page compares every pair in your list by these groups. The basis is the storage matrix of Georgia Tech's safety office, together with US transport and cylinder rules for the finer points.",
      ],
      table: {
        caption: "Common groups and what to keep away from them",
        head: ["Group", "Keep away from"],
        rows: [
          [
            "Inorganic acid",
            "Alkali, organic acid, solvent, cyanide, sulfide, hypochlorite",
          ],
          [
            "Nitric and perchloric acid",
            "Solvent, organic acid, alkali and all that burns",
          ],
          ["Oxidizer", "Solvent, organic acid, organic poison"],
          ["Hypochlorite", "Every acid, ammonia, solvent"],
          ["Alkali", "Every acid, solvent"],
          ["Reacts with water", "Water, acid, alkali, solvent, oxidizer"],
          ["Oxygen cylinder", "Fuel gas, solvent"],
        ],
      },
    },
    {
      heading: "Pairs that have hurt people",
      paragraphs: [
        "Bleach and acid give off chlorine. Bleach and ammonia form chloramines. Both happen in washrooms and water plants as well as in labs. Acid on cyanide or sulfide frees a gas that can kill in minutes. Nitric acid with acetone or alcohol can ignite or burst its bottle. Permanganate and glycerol catch fire on their own after a short delay. Chloroform and strong alkali react violently, and so do sodium metal and chloroform. Sodium azide forms explosive solids with lead and copper. The page knows these by name and names the reason.",
      ],
    },
    {
      heading: "Keep apart or separate trays",
      paragraphs: [
        "“Keep apart” means another cupboard, or a real barrier between them. “Separate trays” means that they may stand in the same room or cupboard as long as a leak from one can't reach the other. Hydrochloric and nitric acid are an example. Give each a tray that holds the content of the largest bottle.",
        "The split at the end puts your list into few places without a pair that has to be kept apart. It knows nothing about amounts, flash points, temperature or locks. Solvents still belong in a flammables cabinet, poisons under lock, and heavy bottles below eye level.",
      ],
    },
    {
      heading: "What the page can't know",
      paragraphs: [
        "A group is a rough picture of a chemical. Two members of one group can react with each other, concentration matters, and mixtures have hazards of their own. So the page only ever says that it knows of no conflict. Sections 7 and 10 of the safety data sheet name what a product must be kept from. Local fire rules and the terms of your licence also apply. Labels for the cupboards are easy to make with the [GHS label maker](/tools/ghs-label-maker).",
      ],
    },
  ],
  useCases: [
    "Turn an alphabetical shelf into a few places that make sense.",
    "See at once which cupboard it must not go into.",
    "Walk through the store with a list of pairs and reasons in hand.",
  ],
  faq: [
    {
      question: "Does no conflict mean that I can store them together?",
      answer:
        "It means that our rules don't list one. Many reactions depend on the exact substance, its strength and the temperature. Read sections 7 and 10 of both safety data sheets before you decide.",
    },
    {
      question: "Why does the page not know my chemical?",
      answer:
        "It knows about 170 chemicals that labs and plants often keep. For others, choose the group yourself from the hazard section of the data sheet. Chemicals without a group aren't compared.",
    },
    {
      question: "Where do acetic and formic acid belong?",
      answer:
        "With organic acids. Strong ones also burn, so the page treats them as acid and as flammable liquid. Keep them away from nitric acid and other oxidizers above all.",
    },
    {
      question: "Is my list sent anywhere?",
      answer:
        "No. The comparison runs in your browser, and nothing is stored. Lists of a site's chemicals can be sensitive, so that is on purpose.",
    },
    {
      question: "Can I use it to plan a transport?",
      answer:
        "No. Road, sea and air have their own segregation tables by dangerous goods class. Ask your carrier or a dangerous goods adviser.",
    },
  ],
});
