import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick one task and press Start focus.",
    "Work until the sound, then press Start break.",
    "After four rounds, take the long break.",
    "Change the lengths to suit you, or let each round start by itself.",
  ],
  sections: [
    {
      heading: "The method",
      paragraphs: [
        "Francesco Cirillo came up with it as a student in the late 1980s and named it after his kitchen timer, which was shaped like a tomato, or “pomodoro” in Italian. You work on one thing for 25 minutes, rest for 5, and after four rounds take a longer rest.",
        "A full set takes 130 minutes with the usual lengths: four focus rounds, three short breaks and a 15-minute long break. That holds 100 minutes of real work, which is more than many people manage in a morning full of interruptions.",
      ],
      formula: ["Set = 4 × 25 + 3 × 5 + 15 = 130 minutes"],
    },
    {
      heading: "Why it helps",
      paragraphs: [
        "Starting is the hardest part, and 25 minutes feels small enough to begin. The timer also gives you an answer to every distraction: not now, in the break. Keep a sheet of paper beside you. When a thought comes up, such as a bill to pay or a message to send, write it down and go back to work.",
      ],
    },
    {
      heading: "Choosing your lengths",
      paragraphs: [
        "There is nothing magic about 25 minutes. Some work needs longer to get going, so try 50 and 10 for coding, writing or maths. For revision by heart, or on a tired day, shorter rounds are better. Change one thing at a time and give it a few days.",
      ],
      table: {
        caption: "Lengths to try",
        head: ["For", "Focus", "Break"],
        rows: [
          ["Most tasks", "25 min", "5 min"],
          ["Deep work, essays, code", "50 min", "10 min"],
          ["Memorising, tired days", "15 min", "5 min"],
        ],
      },
    },
    {
      heading: "Make breaks real",
      paragraphs: [
        "Stand up, drink some water, look out of a window. Scrolling through your phone fills the break without resting your eyes or your mind, and it is hard to stop after five minutes. If you are in the middle of a sentence when the sound comes, finish it and then stop.",
      ],
    },
    {
      heading: "In the background",
      paragraphs: [
        "You can work in other tabs. The end of a round is booked with the browser's sound system, so it isn't late, and the tab's title shows the time left. The page has to stay open and the computer awake. The count of finished rounds is kept only until you close or reload the page.",
      ],
    },
  ],
  useCases: [
    "Studying for an exam without burning out.",
    "Getting started on a task you keep putting off.",
    "Writing in steady blocks.",
    "Working alongside a friend with the same rounds.",
  ],
  faq: [
    {
      question: "How long is a Pomodoro?",
      answer:
        "25 minutes, followed by a 5-minute break. After four, the break is 15 to 30 minutes.",
    },
    {
      question: "What if I am interrupted?",
      answer:
        "If it is short, pause. If it takes over, use Restart round and begin again, as the original method suggests.",
    },
    {
      question: "Does a skipped round count?",
      answer: "No. Only rounds that run to the end are counted.",
    },
    {
      question: "Can breaks start by themselves?",
      answer:
        "Yes. Tick Start the next round by itself, and the timer moves on without you.",
    },
    {
      question: "How many should I do in a day?",
      answer:
        "Eight to ten is a good day for most people. Plan for fewer than you think, because meetings and meals take their share.",
    },
  ],
});
