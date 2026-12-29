import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the tax year you want to test.",
    "Enter your visits to the US in that year and the two before it, or type the days if you know them.",
    "Leave out days that don't count, such as most student days on an F or J visa.",
    "Read whether you meet the test, and on which day you met it.",
    "If you don't meet it, see how many more days you could stay this year.",
  ],
  sections: [
    {
      heading: "It is not simply 183 days in a year",
      paragraphs: [
        "People who aren't citizens and have no green card become US tax residents by spending time there. Two things must be true: at least 31 days in the year itself, and at least 183 counted days over three years. Older days count in part.",
        "The IRS gives this example. You spend 120 days in the US in each of three years. That counts as 120, plus 40, plus 20, which is 180. You don't meet the test. With 122 days each year, the count is exactly 183, and you do.",
      ],
      formula: [
        "Counted days = this year + last year ÷ 3 + the year before ÷ 6",
        "You meet the test at 183 or more, with at least 31 this year",
      ],
      table: {
        caption: "Most days this year without meeting the test",
        head: ["Last year", "Year before", "Most days this year"],
        rows: [
          ["0", "0", "182"],
          ["60", "60", "152"],
          ["120", "120", "122"],
          ["180", "180", "92"],
          ["365", "365", "30"],
        ],
      },
    },
    {
      heading: "Days you don't count",
      paragraphs: [
        "Any part of a day in the US is a day, so arrival and departure both count. The law leaves out some days. If you leave out days as a student, teacher or patient, you have to send the IRS Form 8843, even when you owe nothing.",
      ],
      table: {
        caption: "Days to leave out",
        head: ["Who", "Which days"],
        rows: [
          [
            "Students on F, J, M or Q visas",
            "Usually all, for the first 5 calendar years",
          ],
          [
            "Teachers and trainees on J or Q visas",
            "Usually all, unless exempt in 2 of the last 6 years",
          ],
          [
            "Regular commuters from Canada or Mexico",
            "Days you travel in to work and back",
          ],
          ["Travelers in transit", "Under 24 hours between two places abroad"],
          [
            "People who fell ill there",
            "Days you couldn't leave for medical reasons",
          ],
          ["Diplomats and crews of foreign ships", "Days in that role"],
        ],
      },
    },
    {
      heading: "If you meet the test but live elsewhere",
      paragraphs: [
        "Many people who winter in Florida or Arizona meet it on about four months a year. If you were there on fewer than 183 days this year, kept your tax home in another country all year and have closer ties to it, you can file Form 8840 and stay a nonresident. You can't use it if you have applied for a green card.",
        "File it on time, by the due date of a tax return. A late form can cost you the exception. A tax treaty may also decide where you are resident, and that needs a return and usually an adviser.",
      ],
    },
    {
      heading: "What changes when you are a resident",
      paragraphs: [
        "A tax resident reports income from the whole world on Form 1040, like a citizen, and may have to report foreign bank accounts. A nonresident reports mainly US income on Form 1040-NR. Residency normally starts on your first day in the US that year, not on the day you reach 183.",
        "This is about tax only. It doesn't change your visa or how long you may stay. If you split your time with Europe, the [Schengen calculator](/tools/schengen-calculator) counts the 90 days there.",
      ],
    },
  ],
  useCases: [
    "Canadians who spend the winter in the south.",
    "Workers in their first year on an H-1B or L-1 visa.",
    "Students who move from an F-1 visa to a job.",
    "Founders who visit US customers every few weeks.",
    "HR teams that track staff on long business trips.",
  ],
  faq: [
    {
      question: "Do the days have to be in a row?",
      answer:
        "No. Every day in the three calendar years is added up, whether it was one long stay or many short ones.",
    },
    {
      question: "I moved from an F-1 to an H-1B visa in October. What counts?",
      answer:
        "Days on F-1 usually don't count in the first five calendar years. Days on H-1B do. From October 1 to December 31 that is 92 days, so without earlier days you would not meet the test that year.",
    },
    {
      question: "Do weekends and vacations count?",
      answer:
        "Yes. What matters is that you were in the country, not what you did there. A holiday in Hawaii counts like a day at the office.",
    },
    {
      question: "How do I find my old travel dates?",
      answer:
        "The official I-94 website lists recent arrivals and departures. It has gaps, above all at land borders, so compare it with your passport, tickets and calendar.",
    },
    {
      question: "I don't meet the test. Am I a nonresident?",
      answer:
        "Usually, unless you had a green card at any time in the year. Some people can also choose to be treated as residents, for example with a spouse who is one. You may still owe US tax on US income.",
    },
    {
      question: "Is this result official?",
      answer:
        "No. It applies the counting rule from IRS Publication 519 to the dates you enter. Ask a tax adviser before you file or rely on an exception. Your dates aren't sent or stored.",
    },
  ],
});
