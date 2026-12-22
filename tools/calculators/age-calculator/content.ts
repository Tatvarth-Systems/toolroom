import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the date of birth.",
    "Leave the second date as today, or change it to the date a form asks about.",
    "Read the age in years, months and days, and the totals below it.",
    "Copy the results if you need them for a form.",
  ],
  sections: [
    {
      heading: "How an exact age is counted",
      paragraphs: [
        "Count the whole years since the birth date, then the whole months after the last birthday, then the days left over. Someone born on 15 August 1998 is 28 years, 11 months and 17 days old on 1 August 2027. The last birthday was in August 2026, eleven months take us to 15 July, and 17 days remain.",
        "Dividing the days by 365 gives a slightly wrong answer, because leap years add a day. It can even show a birthday too early.",
      ],
      formula: ["Age = Whole years + Whole months + Days left over"],
    },
    {
      heading: "Age on a cut-off date",
      paragraphs: [
        "Exam boards, schools and employers rarely ask how old you are today. They fix a date, such as “not more than 28 years as on 1 August 2027”. Enter that date in the second box. The person above is 28 years, 11 months and 17 days old on that day.",
        "Read the wording with care. Some forms say “below 28” and others “should not have attained 28”, and some allow extra years for certain groups. If you are within a few days of a limit, check with the office before you apply. School admissions often set a lowest age on a fixed date in the same way.",
      ],
    },
    {
      heading: "Born on 29 February",
      paragraphs: [
        "In a year without a 29 February, this calculator puts the birthday on 28 February. Laws differ. The United Kingdom and Hong Kong use 1 March, while New Zealand uses 28 February. If a legal age depends on that one day, find out which rule applies where you live.",
      ],
    },
    {
      heading: "Months, weeks and days",
      paragraphs: [
        "The totals are handy for babies, whose age is often given in weeks or months, and for fun. The person in the example was 10,000 days old on 31 December 2025. To find your own, add 10,000 days to your birth date with the [add or subtract days calculator](/tools/add-subtract-days-calculator).",
      ],
      table: {
        caption: "Useful totals",
        head: ["Age", "Days, roughly", "Weeks, roughly"],
        rows: [
          ["1 year", "365", "52"],
          ["10 years", "3,652", "522"],
          ["18 years", "6,574", "939"],
          ["27 years 4 months", "10,000", "1,429"],
        ],
      },
    },
    {
      heading: "In some countries, age is counted another way",
      paragraphs: [
        "In East Asia a baby was traditionally one year old at birth and grew a year older at New Year. South Korea stopped using that count for official purposes in 2023. This page counts from birth, as passports and official forms do.",
      ],
    },
  ],
  useCases: [
    "Filling in “age as on” boxes in exam and job forms.",
    "Checking the age limit for school admission.",
    "Finding the weekday of your next birthday.",
    "Working out a baby's age in weeks.",
  ],
  faq: [
    {
      question: "How do I calculate my age from my date of birth?",
      answer:
        "Take your birth year from this year, and subtract one if your birthday hasn't come yet. For months and days, count on from your last birthday.",
    },
    {
      question: "Can I find my age on a past or future date?",
      answer: "Yes. Change the second date to any date after the birth.",
    },
    {
      question: "Which day of the week was I born on?",
      answer:
        "It is shown in the results. 15 August 1998, for example, was a Saturday.",
    },
    {
      question: "Does it count the day of birth?",
      answer:
        "The day of birth is day 0, so you are 1 day old on the next day. That is how age is normally counted.",
    },
    {
      question: "Is my date of birth saved?",
      answer:
        "No. It stays on your device and disappears when you close the page.",
    },
  ],
});
