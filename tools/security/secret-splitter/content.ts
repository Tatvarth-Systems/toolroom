import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the secret, such as the master password of your password manager.",
    "Choose how many shares to make and how many are needed to open it.",
    "Press Split the secret and print the shares, one per page.",
    "Test it now: choose Combine shares and scan or type just enough of them.",
    "Give each share to a different person or keep it in a different place.",
  ],
  sections: [
    {
      heading: "The problem it solves",
      paragraphs: [
        "Suppose your password manager holds everything: the bank, the mutual funds, the family photos. If something happens to you, your family needs the master password. Give it to one person and that person can open everything today. Write it in a drawer and a burglar can. Tell nobody and it is lost with you.",
        "Splitting solves this. You make five shares and decide that any three bring the password back. Your sister, your brother, a friend, a lawyer and the bank locker each hold one. No single person can do anything with theirs, and two of the five may be lost without harm.",
      ],
    },
    {
      heading: "How many shares to choose",
      paragraphs: [
        "Two numbers matter. The shares needed decide how many people would have to work together against you. The spare ones decide how many can be lost. Pick both with real life in mind, as people move, fall out and throw papers away.",
      ],
      table: {
        caption: "Common choices",
        head: ["Shares", "Needed", "Suits"],
        rows: [
          ["3", "2", "A couple and one trusted person, one share may be lost"],
          ["5", "3", "A family or a small company, two may be lost"],
          [
            "2",
            "2",
            "Two partners who must always act together, none may be lost",
          ],
        ],
      },
    },
    {
      heading: "Why cutting a password in half isn't the same",
      paragraphs: [
        "If you give half of a 12-character password to each of two people, each has only 6 characters left to guess, which a computer does in no time. And if one half is lost, everything is.",
        "This tool uses Shamir's secret sharing, a method published by the cryptographer Adi Shamir in 1979. Each byte of the secret becomes a point on a random curve, and a share is another point on it. With too few points, every possible secret fits equally well. So a share gives nothing away, however much computing power somebody has. It shows only the rough length, rounded up to 16 bytes.",
      ],
    },
    {
      heading: "Before you rely on it",
      paragraphs: [
        "Always try a combination before you hand the shares out, with the printed pages rather than the screen. Write on a separate sheet what the secret opens and who holds the shares, and tell the people involved that it exists. When you change the password, make new shares and have the old ones destroyed.",
        "For long texts or files, encrypt them first with [File Encryption](/tools/file-encryption) and split only the password. For the recovery phrase of a cryptocurrency wallet, first see whether your wallet has its own backup with shares. These shares work only with this tool, not with the SLIP-39 standard some wallets use, and a phrase typed on any computer is less safe than one that never leaves the device.",
      ],
    },
    {
      heading: "The layout of a share, for programmers",
      paragraphs: [
        "After `TRS1-`, a share is Base32 (RFC 4648) without padding; the dashes are only for reading. The secret is split byte by byte over GF(2^8) with the polynomial x^8 + x^4 + x^3 + x + 1, the one AES uses. The share number is the x value and the secret lies at x = 0. Numbers are big-endian and checksums are CRC-32.",
        "What was split is the length of the secret in 2 bytes, the secret in UTF-8, zeros up to a multiple of 16 bytes, and a checksum of all that.",
      ],
      table: {
        caption: "Bytes of one share",
        head: ["Bytes", "Content"],
        rows: [
          ["0 and 1", "Random number of the set, equal on all its shares"],
          ["2", "Shares needed"],
          ["3", "Number of this share"],
          ["From 4", "Data of the share"],
          ["Last 4", "Checksum of everything before it"],
        ],
      },
    },
  ],
  useCases: [
    "Making sure that your family can open your password manager in an emergency.",
    "Protecting a company's main administrator password from any single employee.",
    "Keeping the password of an encrypted backup in several places.",
    "Showing a class how secret sharing works, with paper shares.",
  ],
  faq: [
    {
      question: "What can somebody do with a single share?",
      answer:
        "Nothing, as long as at least two are needed. It isn't a piece of the password. Every possible secret of that length fits a single share equally well.",
    },
    {
      question: "What if a share is lost?",
      answer:
        "With enough others left, combine them, then split the secret again and hand out new shares. If fewer remain than are needed, the secret can't be brought back by anybody.",
    },
    {
      question: "Will the shares still work if this website is gone?",
      answer:
        "Not on their own, but nothing about them is secret. The method is public and the layout is described on this page, so a programmer could combine them without us. For something that must last decades, print that description with the shares and test them once a year.",
    },
    {
      question: "I typed a share and it isn't accepted. Why?",
      answer:
        "Each share has a checksum that finds typing mistakes. Look for a missing character or two that were swapped. The digits 0, 1 and 8 never appear after the start, so read them as O, I and B. Scanning the QR code avoids the problem.",
    },
    {
      question: "Can I add another share later?",
      answer:
        "No. Split the secret again and replace all the old shares. Shares from different splits don't work together, and the page tells you if they are mixed up.",
    },
  ],
});
