import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose how many words you want. Six is right for important passwords.",
    "Pick what goes between the words. Add capitals or a digit only if the website demands them.",
    "Take the first phrase offered, unless you truly can't remember it.",
    "Picture the words as one odd scene and type the phrase a few times the same day.",
  ],
  sections: [
    {
      heading: "Why random words work",
      paragraphs: [
        "A passphrase is strong because of how the words were chosen, not because of how strange it looks. Here each word is drawn from a list of 7,772, so every word multiplies the number of possible phrases by 7,772. Six words give more combinations than an attacker can work through, even one who has the same list and knows your settings.",
        "You get this strength in a form that people can remember and type. Something like `gravel-untie-pond-sixfold-email-crispy` is quicker to enter on a phone than twelve mixed symbols, and it survives being read aloud.",
      ],
    },
    {
      heading: "How many words do you need?",
      paragraphs: [
        "The Electronic Frontier Foundation, which made the word list, recommends six words for most uses. The times below assume 10 billion guesses a second, which is realistic only after a leak of badly protected passwords. Password managers and disk encryption slow each guess down on purpose, so there the same phrase lasts much longer.",
      ],
      table: {
        caption: "Strength by number of words",
        head: ["Words", "Bits", "Average time to guess"],
        rows: [
          ["3", "38", "14 seconds"],
          ["4", "51", "1 day"],
          ["5", "64", "29 years"],
          ["6", "77", "239 thousand years"],
          ["7", "90", "More than a billion years"],
        ],
      },
    },
    {
      heading: "Don't improve it by hand",
      paragraphs: [
        "It is tempting to press the button until a pretty phrase comes up, or to swap a word for one you like. Both make it weaker, because your taste is easier to predict than chance. A quote, a song line or a proverb is weaker still. Those are already in the lists that guessing programs use.",
        "Capitals and separators don't add strength here, and the figure on the page doesn't pretend they do. They follow a fixed rule that an attacker can simply copy. A digit after a random word adds a little. If you want it stronger, add a word.",
      ],
    },
    {
      heading: "Where to use one",
      paragraphs: [
        "Keep passphrases for the few places where you type from memory: your computer, your password manager, an encrypted disk or a backup. For websites, let the manager fill in a random string from the [password generator](/tools/password-generator). It is shorter for the same strength, and some sites cut long passwords off.",
        "Write a new master passphrase on paper and keep it somewhere safe at home until you are sure of it. Forgetting it is a bigger risk for most people than a burglar who looks for passwords.",
      ],
    },
  ],
  useCases: [
    "Choosing the master password of a password manager.",
    "Protecting a laptop or an encrypted backup with something you can remember.",
    "Reading a password to somebody over the phone without spelling it out.",
    "Giving staff a first login that they can type without mistakes.",
  ],
  faq: [
    {
      question: "Is a passphrase better than a password?",
      answer:
        "For remembering, yes. For the same strength, a random password is shorter and random words are easier to learn. Six words are about as strong as 12 random characters with symbols.",
    },
    {
      question: "Which word list does this use?",
      answer:
        "The long word list that the Electronic Frontier Foundation published in 2016 for making passphrases with dice. The four words that contain a hyphen are left out, so that a hyphen always means the next word.",
    },
    {
      question: "Isn't it a problem that the list is public?",
      answer:
        "No. The strength shown assumes the attacker has the list. What they can't know is which words were drawn, and for six words there are over 200 thousand billion billion possibilities.",
    },
    {
      question: "Can I use words in my own language?",
      answer:
        "You can translate the phrase in your head, but keep every word. Picking your own words instead of random ones is what weakens a passphrase, whichever language it is in.",
    },
    {
      question: "The website says my passphrase is too long. What now?",
      answer:
        "Don't drop words until it fits. Use a random password of the longest length the website allows, and let your password manager remember it.",
    },
  ],
});
