import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the lowest and the highest number you want.",
    "Say how many numbers to draw.",
    "Leave No repeats ticked if each number may come up only once.",
    "Press Generate, or Enter on the keyboard.",
    "Copy the numbers, in the order drawn or from low to high.",
  ],
  sections: [
    {
      heading: "What the range includes",
      paragraphs: [
        "Both ends count. From 1 to 100 there are 100 possible numbers, and 1 and 100 can both come up. From 0 to 100 there are 101. Negative numbers work too, and it doesn't matter which end you type first.",
      ],
    },
    {
      heading: "With or without repeats",
      paragraphs: [
        "Think of numbered slips in a bag. With No repeats ticked, each slip stays out once drawn, which is right for roll numbers, raffle tickets and seat numbers. Without it, the slip goes back each time, as with dice, so the same number can come up twice in a row.",
        "Repeats are more common than people expect. If you draw 10 numbers from 1 to 100 and allow repeats, the chance that at least two match is 37%. In a class of 23 students, it is 51% that two share a birthday.",
      ],
      table: {
        caption: "Numbers from 1 to 100, repeats allowed",
        head: ["Numbers drawn", "Chance that two match"],
        rows: [
          ["5", "10%"],
          ["10", "37%"],
          ["20", "87%"],
        ],
      },
    },
    {
      heading: "Is it really random?",
      paragraphs: [
        "The numbers come from the generator your browser uses for encryption, which is fed by your operating system. Nobody can predict the next one from the ones before. The draw also avoids a common mistake: many simple scripts favour the small numbers a little, because the range doesn't divide evenly. Here such values are thrown away and drawn again, so each number has the same chance.",
      ],
    },
    {
      heading: "Streaks are normal",
      paragraphs: [
        "A fair draw doesn't look tidy. You may get 41, 42 and 43 together, or nothing above 50 for a while. People who invent “random” numbers avoid such patterns, and that is how made-up figures get noticed. Earlier draws have no influence on the next one, so no number is ever due.",
      ],
    },
    {
      heading: "Draws that people must trust",
      paragraphs: [
        "For a prize, say before the draw what the range is and how many numbers you will take, then draw once in front of others or on a screen recording. Drawing again because you didn't like the result is what makes a draw unfair. The last few draws stay on the page until you close it, but there is no permanent record. If you have names and not numbers, the [random picker](/tools/random-picker) takes a list and can choose reserves as well.",
      ],
    },
  ],
  useCases: [
    "Calling a roll number in class.",
    "Drawing raffle or lucky draw tickets.",
    "Choosing a random sample of rows, files or houses to check.",
    "Picking a number for a game.",
  ],
  faq: [
    {
      question: "How do I pick a number between 1 and 10?",
      answer:
        "Set From to 1 and To to 10, keep How many at 1 and press Generate.",
    },
    {
      question: "Can I generate numbers with no duplicates?",
      answer:
        "Yes, tick No repeats. The range must hold at least as many numbers as you draw.",
    },
    {
      question: "What is the biggest range?",
      answer:
        "From minus 1 billion to 1 billion, and up to 1,000 numbers in one draw.",
    },
    {
      question: "Can it predict lottery numbers?",
      answer:
        "No tool can. Any set of numbers has the same chance as every other.",
    },
    {
      question: "Can I use it for passwords?",
      answer:
        "Use the [random string generator](/tools/random-string-generator) instead. It mixes letters and symbols, which makes a much stronger secret.",
    },
  ],
});
