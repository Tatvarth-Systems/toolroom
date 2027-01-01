import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Dice or Coin.",
    "For dice, pick the kind and how many. An ordinary one is d6.",
    "Press Roll or Flip, or the Enter key.",
    "Read the total at the top, with each die or coin below.",
  ],
  sections: [
    {
      heading: "What d4, d6 and d20 mean",
      paragraphs: [
        "The number after the d is the number of faces. A d6 is the usual cube from Ludo, and a d20 is the one made famous by Dungeons & Dragons. 2d6 means two six-sided dice added together. For Monopoly choose two d6, for Ludo and Snakes and Ladders one.",
      ],
    },
    {
      heading: "Totals are not equally likely",
      paragraphs: [
        "One die gives each face the same chance. The total of two dice doesn't work like that. There are 36 ways for two dice to fall, and six of them make 7 but only one makes 12. So 7 comes up 16.7% of the time, which is why it matters so much in many board games.",
      ],
      formula: ["Chance of a total = Ways to make it ÷ 36"],
      table: {
        caption: "Totals of two six-sided dice",
        head: ["Total", "Ways out of 36", "Chance"],
        rows: [
          ["2 or 12", "1 each", "2.8%"],
          ["3 or 11", "2 each", "5.6%"],
          ["4 or 10", "3 each", "8.3%"],
          ["5 or 9", "4 each", "11.1%"],
          ["6 or 8", "5 each", "13.9%"],
          ["7", "6", "16.7%"],
        ],
      },
    },
    {
      heading: "Heads, tails and streaks",
      paragraphs: [
        "Every flip is even, whatever came before. After five heads in a row, the chance of heads is still one half. Such a run isn't strange either. For any five flips, the chance of all heads is 1 in 32.",
        "The page keeps a count for as long as it is open. Flip 10 coins and you may well see 7 heads. Flip 100 at a time a few times over, and the share of heads settles near 50%. It is a quick way to show a class what the law of large numbers means.",
      ],
    },
    {
      heading: "No six for ten turns",
      paragraphs: [
        "Every Ludo player knows the feeling. The chance that you don't roll a six in ten turns is about 16%, or roughly one game in six. With four players, it happens to someone in about half of all games. It feels unfair, but a die that never did it would be the odd one.",
      ],
    },
    {
      heading: "As fair as a real die",
      paragraphs: [
        "Each result comes from your browser's secure random numbers, the kind used for encryption. Nothing is decided in advance and no server is involved, so it works the same when the connection drops. A real die with worn corners is likely to be less even. For a range that no die has, such as 1 to 45, use the [random number generator](/tools/random-number-generator).",
      ],
    },
  ],
  useCases: [
    "Playing a board game when the dice are lost.",
    "Deciding who bats first or who does the dishes.",
    "Rolling for a role-playing game.",
    "Teaching probability with real results.",
  ],
  faq: [
    {
      question: "Is the coin flip fair?",
      answer:
        "Yes. Heads and tails each have a chance of exactly one half, and past flips make no difference.",
    },
    {
      question: "Can I roll two dice at once?",
      answer: "Yes, up to 20. The total and each die are shown.",
    },
    {
      question: "Can I roll different dice together?",
      answer: "Not in one roll. Roll one kind and then the other.",
    },
    {
      question: "Can I add a bonus, as in 1d20 + 5?",
      answer:
        "There is no field for it. Roll the die and add the bonus yourself.",
    },
    {
      question: "What is a d100 used for?",
      answer: "For percentages: rolling 30 or less has a chance of 30%.",
    },
  ],
});
