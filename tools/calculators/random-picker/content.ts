import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the names or entries, one per line, or open a text or CSV file.",
    "Choose Pick winners and set how many winners and backups you need, or choose Make groups and set the number of groups or people per group.",
    "Leave Count each name once ticked so someone entered twice has the same chance as everyone else.",
    "Press the button to draw, then copy the result with the time it was drawn to share it.",
  ],
  sections: [
    {
      heading: "A fair draw, every time",
      paragraphs: [
        "Each draw shuffles the whole list with the Fisher–Yates method, using your browser's cryptographic random number generator, the same source used to make passwords and encryption keys. Every entry has exactly the same chance of landing in any position, so every name is equally likely to win, and nobody, including this site, can predict or steer the result. Winners are taken from the top of the shuffled list and backups from just below them, so no entry can win twice in one draw.",
        "Repeated names are counted once by default, ignoring capital letters and spaces at the start or end, so `Priya Shah` and `priya shah ` are the same entry. Untick Count each name once if extra entries are meant to give extra chances, for example when each purchase or each correct answer earns a ticket. Blank lines are always ignored.",
      ],
    },
    {
      heading: "Running a giveaway or a lucky draw",
      paragraphs: [
        "Export the comments, form responses or entries, put one per line, and remove anyone who doesn't qualify before you draw. To see repeated entries first, or to tidy the list, use [Remove Duplicate Lines](/tools/remove-duplicate-lines). Set Backups to a few names, in order, so if a winner doesn't reply or turns out not to qualify you can move to the next person without drawing again and inviting accusations of a redo.",
        "If people enter by commenting, the [Giveaway Picker](/tools/giveaway-picker) reads the comments and applies your rules. Copy result gives you the winners, backups, the number of entries and the date and time of the draw, ready to post. For a giveaway with a lot of attention, record your screen while you paste the list and draw, which is the simplest way to show followers it was fair. Check the rules of the platform you run the giveaway on, and in India any contest that charges for entry and is won by chance may count as a lottery under state law.",
      ],
    },
    {
      heading: "Random teams and groups for class or work",
      paragraphs: [
        "Choose Make groups to split a class, a workshop or an office into teams. Set either the number of groups you want or how many people go in each, and the names are shuffled and dealt out like cards, so group sizes never differ by more than one: 23 students in 4 groups gives three groups of 6 and one of 5. Draw again for a different mix, for example when the same people keep ending up together.",
      ],
      table: {
        caption: "How a list is split",
        head: ["Entries", "Setting", "Groups"],
        rows: [
          ["10", "2 groups", "5 and 5"],
          ["23", "4 groups", "6, 6, 6 and 5"],
          ["23", "5 people per group", "5, 5, 5, 4 and 4"],
          ["7", "3 people per group", "3, 2 and 2"],
        ],
      },
    },
    {
      heading: "Private by design",
      paragraphs: [
        "Lists of names, emails and phone numbers are personal data. They are read and shuffled entirely in your browser; nothing is uploaded, logged or kept, and the page works offline once it has loaded. For random passwords or IDs instead of names, use the [Random String Generator](/tools/random-string-generator).",
      ],
    },
  ],
  useCases: [
    "Choosing giveaway and contest winners from comments or form entries, with backups.",
    "Splitting a class into random groups for a project or a quiz.",
    "Picking who presents next, or who brings lunch on Friday.",
    "Drawing names for a Secret Santa or an office lucky draw.",
  ],
  faq: [
    {
      question: "Is the random picker really fair?",
      answer:
        "Yes. It shuffles the whole list with your browser's cryptographic random numbers, so every entry has the same chance and nobody can predict or steer the result.",
    },
    {
      question: "Can the same person win twice?",
      answer:
        "Not while Count each name once is ticked, because someone listed twice then counts once. If you untick it, each entry is a separate ticket, so a person with several entries can win more than once.",
    },
    {
      question: "How are random teams made?",
      answer:
        "The names are shuffled and dealt into the number of groups you choose, or into groups of the size you choose, so group sizes never differ by more than one.",
    },
    {
      question: "Are the names I paste uploaded?",
      answer:
        "No. The list is read and shuffled in your browser and never sent anywhere, so it's safe to paste names, emails or phone numbers of entrants.",
    },
  ],
});
