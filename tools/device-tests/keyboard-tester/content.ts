import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the picture that looks like your keyboard: full size, laptop or Mac.",
    "Press Start the test.",
    "Press every key once, row by row. A key that works turns green.",
    "Read the list of keys that weren't pressed yet and try those again.",
    "To stop, press the Stop button or Esc three times in a row.",
  ],
  sections: [
    {
      heading: "What the colors tell you",
      paragraphs: [
        "A key lights up only when the computer really received it. So a key that stays white was not received, whatever it feels like under your finger.",
      ],
      table: {
        caption: "Colors and what to do",
        head: ["What you see", "What it means"],
        rows: [
          ["Green", "The key was received and let go again"],
          [
            "Orange, although you let go",
            "The key is stuck, or something lies on it",
          ],
          [
            "Yellow",
            "It came twice within a twentieth of a second, so the switch probably bounces",
          ],
          ["White after pressing", "Nothing arrived"],
        ],
      },
    },
    {
      heading: "One key on the laptop stopped working",
      paragraphs: [
        "First find out if it is the key or the software. Restart the computer and test again. Then connect any USB keyboard: if the same key works there, the fault is in the laptop's own keyboard.",
        "For a single dead key, switch the laptop off, hold it at an angle and blow short bursts of air under the edge. If a whole row or a group of neighbors is dead, a cable or the board below is the likely cause, often after a spilled drink. That is a job for a workshop, and a repair often means a new keyboard rather than one key.",
        "Wrong letters, such as @ and \" swapped, are not a fault. The computer is set to another country's layout. This page shows the place of a key and next to it what it types, so you can see that at once.",
      ],
    },
    {
      heading: "Several keys at the same time",
      paragraphs: [
        "Simple keyboards can't report every combination. Hold two keys and add a third: if it doesn't light up, the wiring is at its limit. Most office keyboards manage two of any keys plus Shift, Ctrl and Alt. Gaming keyboards usually promise six or all. The field Most at once keeps your best result.",
      ],
    },
    {
      heading: "Keys that a web page can't see",
      paragraphs: [
        "Fn is handled inside the keyboard and is usually not reported, so it is drawn with a dashed line. The power key and some keys for volume or brightness stay with the system too. On a Mac the top row sets brightness and sound unless you hold fn, so hold it while you press F1 to F12. The Windows key and Command do light up, but the system may open a menu at the same time.",
        "A few shortcuts belong to the browser. Ctrl or Command with W closes the tab even during the test, so press the keys one at a time.",
      ],
    },
  ],
  useCases: [
    "Checking a used laptop before you pay for it.",
    "Finding out which key failed after a spill.",
    "Testing a batch of office keyboards before handing them out.",
    "Seeing whether a new keyboard reports many keys at once.",
  ],
  faq: [
    {
      question: "Do you record what I type?",
      answer:
        "No. The page keeps a count for each key and the last twelve presses while it is open. Nothing is stored or sent. Still, don't type a password here, because it would be visible on your screen.",
    },
    {
      question: "Can I test a phone's keyboard?",
      answer:
        "Not in a useful way. Keyboards on a glass screen are software and mostly don't report single keys. A real keyboard connected by cable or Bluetooth works.",
    },
    {
      question: "Why does Print Screen light up only when I let go?",
      answer:
        "Windows takes the press for itself and passes on only the release. The test counts that, so the key is fine.",
    },
    {
      question: "Num Lock is off. Does the number pad still work here?",
      answer:
        "Yes. The test looks at the place of the key, not at the character, so it lights up in both cases.",
    },
    {
      question: "My keyboard has another layout. Can I use this?",
      answer:
        "Yes. The picture shows an American layout, but keys are matched by their place. Extra keys that aren't in the picture are listed below it.",
    },
  ],
});
