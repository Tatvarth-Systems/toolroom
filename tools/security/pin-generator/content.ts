import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Set the number of digits your bank, phone or lock asks for.",
    "Leave the box for avoiding easy guesses ticked, and press New PIN until you have one you can remember.",
    "Not sure about your current PIN? Type it under Check a PIN you already use.",
    "Change it at your bank or in the app, and don't write it on the card.",
  ],
  sections: [
    {
      heading: "The PINs people guess first",
      paragraphs: [
        "A four-digit PIN has 10,000 possibilities, but people don't use them evenly. In a well-known analysis of 3.4 million leaked four-digit codes, `1234` alone made up nearly 11%, and with `1111` and `0000` it came close to a fifth of all codes. Years starting with 19 were popular, and so was `2580`, the middle column of a keypad.",
        "A thief with a stolen card or phone usually gets a few tries. Against a random PIN, three tries succeed 3 times in 10,000. Against a birthday, a look at the ID in the same wallet may be enough.",
      ],
    },
    {
      heading: "What this tool avoids",
      paragraphs: [
        "With the box ticked, the generator throws away any PIN that matches a pattern below and draws again. For four digits that leaves 8,650 of the 10,000, so you give up very little randomness to be rid of the worst choices.",
      ],
      table: {
        caption: "Patterns that are skipped",
        head: ["Pattern", "Example"],
        rows: [
          ["One digit repeated", "`7777`"],
          ["Counting up or down", "`3456`, `9876`"],
          ["Repeated pairs and groups", "`1212`, `123123`"],
          ["Years", "`1987`, `2010`"],
          ["Dates, day or month first", "`2512`, `150895`"],
          ["Shapes on the keypad", "`2580`, `1379`"],
          ["Same backwards", "`4884`"],
        ],
      },
    },
    {
      heading: "Four digits or six?",
      paragraphs: [
        "Six digits give a million possibilities instead of 10,000. Take six whenever you are offered the choice, as many UPI apps and phones do. More digits only help if they are random, though: `123456` and a birthday written out in full are among the first six-digit guesses.",
        "Whatever the length, a PIN is safe only where wrong tries are counted. A computer runs through every six-digit PIN in a moment. For anything that can be tried without limit, such as an encrypted file, use a [password](/tools/password-generator) or a [passphrase](/tools/passphrase-generator).",
      ],
    },
    {
      heading: "Remembering a random PIN",
      paragraphs: [
        "Say it in two halves, or find words with the same number of letters as each digit. Using it a few times on the first day helps most. If you have to write it down, keep it at home, and never as a fake phone number in the same wallet, since thieves know that trick.",
        "Use different PINs for your bank card, UPI and phone. The phone is the one people see you type, and it shouldn't open your bank account as well.",
      ],
    },
  ],
  useCases: [
    "Setting the PIN of a new debit card or a UPI app.",
    "Choosing a code for a phone, suitcase, locker or door lock.",
    "Creating different PINs for a group of staff or members, up to 100 at once.",
    "Checking whether the PIN you have used for years is an obvious one.",
  ],
  faq: [
    {
      question: "What is the safest 4-digit PIN?",
      answer:
        "One picked at random that you haven't told anybody. Lists of the least-used PINs go around online, but once a PIN is on such a list, people start to choose it. Random beats rare.",
    },
    {
      question: "Is it safe to type my PIN here?",
      answer:
        "The check runs in your browser and nothing is sent or stored. The page can't know which card or phone the PIN belongs to either. If you would rather not type it, compare it with the table of patterns on this page.",
    },
    {
      question: "Should I use my birthday if nobody knows it?",
      answer:
        "Better not. Birthdays are on ID cards, social media and forms, often in the same wallet as the card. Dates are also tried early by people who know nothing about you, as there are only 366 of them.",
    },
    {
      question: "Can I get a PIN that starts with zero?",
      answer:
        "Yes. Every digit from 0 to 9 can come first. If you save a list of PINs as a spreadsheet, format the column as text, or the leading zeros will disappear.",
    },
  ],
});
