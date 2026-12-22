import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start, or the space bar.",
    "Press Lap, or L, at the end of each round. The watch keeps running.",
    "Press Stop to hold the time. Carry on continues from there.",
    "Copy the laps, then press Reset to begin again.",
  ],
  sections: [
    {
      heading: "Laps and totals",
      paragraphs: [
        "Each lap shows two figures. Lap time is how long that round took, and Total is the time since the start. If the totals at three laps are 1:10, 2:25 and 3:32, the lap times are 1:10, 1:15 and 1:07.",
        "From three laps on, the fastest and the slowest are marked. In the example those are the third and the second.",
      ],
      formula: ["Lap time = This total − Previous total"],
      table: {
        caption: "The example",
        head: ["Lap", "Lap time", "Total", "Mark"],
        rows: [
          ["1", "1:10", "1:10", ""],
          ["2", "1:15", "2:25", "slowest"],
          ["3", "1:07", "3:32", "fastest"],
        ],
      },
    },
    {
      heading: "How exact is it?",
      paragraphs: [
        "The display shows hundredths of a second, but your finger isn't that exact. People take around two tenths of a second to react, and a little more or less each time. For a sprint that matters a lot, and for a 5 km run hardly at all. When you compare hand-timed results, round to a tenth.",
        "To lower the error, time several repeats and divide. For a pendulum in a physics lab, time 20 swings and divide by 20. The reaction error is then shared between all of them.",
      ],
    },
    {
      heading: "It keeps counting",
      paragraphs: [
        "The watch remembers the moment you pressed Start and compares it with your device's clock. So it stays right if you change tabs, and even if the laptop sleeps for a while. If the device's clock is corrected or changed during a run, the result will shift with it, which is rare.",
        "Closing or reloading the page clears it. Copy the laps first if you need them.",
      ],
    },
    {
      heading: "Using the laps later",
      paragraphs: [
        "Copy laps puts a small table on the clipboard. Paste it into Excel or Google Sheets and it falls into columns. To turn a running time into a pace per kilometre, use the [running pace calculator](/tools/running-pace-calculator).",
      ],
    },
    {
      heading: "Hands-free tips",
      paragraphs: [
        "The keyboard is quicker than the mouse. Put a finger on the space bar and look at the runner, not the screen. In full screen the digits can be read across a hall, which suits quizzes, debates and games. On a phone, use two hands: one to hold it steady and one to tap.",
      ],
    },
  ],
  useCases: [
    "Timing laps at a sports day.",
    "Measuring time in a science experiment.",
    "Finding out how long a task really takes.",
    "Keeping score in quizzes and games.",
  ],
  faq: [
    {
      question: "Does it keep running in the background?",
      answer:
        "Yes. The time is right when you come back, because it is taken from the clock and not counted step by step.",
    },
    {
      question: "What are the keyboard shortcuts?",
      answer:
        "Space starts and stops, L marks a lap and R resets once the watch is stopped.",
    },
    { question: "How many laps can I record?", answer: "Up to 500." },
    {
      question: "What is the difference between a lap and a split?",
      answer:
        "A lap is the time for one round. A split usually means the total time so far, which is the Total column here.",
    },
    {
      question: "Can I time two people?",
      answer:
        "Mark a lap as each one finishes. The totals are then their times.",
    },
  ],
});
