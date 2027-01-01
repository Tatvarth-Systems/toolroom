import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose English, Hindi or your own text, and the time.",
    "Click into the field and begin. The clock starts with your first letter.",
    "Type the marked word, then a space. You may go back and correct.",
    "When the time is up, read your speed, your accuracy and the letters you missed most.",
  ],
  sections: [
    {
      heading: "How the speed is worked out",
      paragraphs: [
        "Words differ in length, so typing tests count five characters, with spaces, as one word. Only words that are fully right count for your main result, and the one you are in the middle of when time runs out counts as far as it is right. The line With mistakes counted in shows what you'd have reached with everything you typed.",
        "An example: in 2 minutes you typed 420 characters, and 400 of them belong to correct words. 400 ÷ 5 ÷ 2 = 40 words a minute. With mistakes counted in it's 42.",
      ],
      formula: ["Words a minute = characters in correct words ÷ 5 ÷ minutes"],
    },
    {
      heading: "Typing tests for jobs in India",
      paragraphs: [
        "Many notices ask for 35 words a minute in English or 30 in Hindi, over 10 minutes. Others write key depressions an hour. Both are the same measure if five key depressions make a word. Rules for mistakes differ from one exam to the next, so read your own notice for how they are counted.",
      ],
      table: {
        caption: "Words a minute and key depressions an hour",
        head: ["Words a minute", "Key depressions an hour"],
        rows: [
          ["25", "7,500"],
          ["30", "9,000"],
          ["35", "10,500"],
          ["40", "12,000"],
        ],
      },
      formula: ["Key depressions an hour = words a minute × 5 × 60"],
    },
    {
      heading: "Hindi typing",
      paragraphs: [
        "The Hindi text is Unicode. You need a Unicode keyboard on your device, such as InScript, Remington Gail or typing by sound. A layout for the old Kruti Dev font produces Latin letters here and every word will be wrong. If you have to practice with an old text, turn it into Unicode with the [Kruti Dev converter](/tools/kruti-dev-to-unicode) and paste it as your own text.",
      ],
    },
    {
      heading: "Getting faster",
      paragraphs: [
        "Accuracy first. A mistake costs three keystrokes: the wrong one, the correction and the right one. Stay at a speed where 97 of 100 keystrokes are right and let the speed come by itself. Ten minutes every day bring more than two hours on Sunday.",
        "Keep your eyes on the text, not on your hands. The letters you missed most tell you what to practice: write a short text full of them and paste it here.",
      ],
    },
  ],
  useCases: [
    "Preparing for the typing part of a government exam.",
    "Giving a real number in an application for data entry.",
    "Practicing with the text of your own field, such as law or medicine.",
    "Comparing a new keyboard with the old one.",
  ],
  faq: [
    {
      question: "What is a good speed?",
      answer:
        "Many people who type every day reach 35 to 50 words a minute. For office work that is plenty. Transcribers and court typists are far above, with years of training.",
    },
    {
      question: "Is the result valid as a certificate?",
      answer:
        "No. Employers and exam boards hold their own tests under supervision. Use this one to practice and to know where you stand.",
    },
    {
      question: "Does backspace count against me?",
      answer:
        "It costs time, and the wrong letter stays in your accuracy. The corrected word counts fully for your speed.",
    },
    {
      question: "Can I take the test on a phone?",
      answer:
        "Yes, but suggestions and automatic corrections of the phone's keyboard can finish words for you. Switch them off for an honest result. Pasting is blocked.",
    },
    {
      question: "Is my text or my result saved?",
      answer:
        "No. Your last five tries stay on the page until you close it. Your own text is not sent anywhere.",
    },
  ],
});
