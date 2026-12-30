import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter every visit of the last 180 days, with the day you arrived and the day you left.",
    "Choose the day you want to enter next.",
    "Read the last day you may stay. If it is too early to enter, you see the first day that works.",
    "Add the day you plan to leave to test your dates.",
  ],
  sections: [
    {
      heading: "How the 90/180 rule works",
      paragraphs: [
        "Without a residence permit or a long-stay visa, you can spend up to 90 days in any 180 days in the Schengen area. The 29 countries count as one, so a week in Spain and a week in Austria use 14 days.",
        "The 180 days aren't a fixed half year. On each day you are there, look back 180 days with that day included and count. The number must never go above 90. The day you arrive and the day you leave both count, even when you land just before midnight.",
      ],
      formula: [
        "Window = the day itself and the 179 days before it",
        "Days in the window ≤ 90, on every day of your stay",
      ],
    },
    {
      heading: "An example, and why you may have longer than you think",
      paragraphs: [
        "Say you spent all of March and all of June 2027 in Europe. That is 61 days. If you come back on August 1, all of them are still in the window, so 29 are left.",
        "Yet you can stay until September 29, which is 60 days. From August 28, the days of March drop out of the window one by one, and each makes room for a new one. Counting only the days left on arrival would send you home a month early.",
      ],
    },
    {
      heading: "Which countries count",
      paragraphs: [
        "Bulgaria and Romania joined in full in January 2025, so days there count now. Ireland and Cyprus are in the EU but not in the Schengen area, so days there don't. Cyprus wants to join. The European Commission said in December 2026 that it is ready, but there was no date yet when this page was checked on December 30, 2026.",
      ],
      table: {
        caption: "Countries in the Schengen area",
        head: ["Group", "Countries"],
        rows: [
          [
            "25 EU countries",
            "Austria, Belgium, Bulgaria, Croatia, Czechia, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Italy, Latvia, Lithuania, Luxembourg, Malta, Netherlands, Poland, Portugal, Romania, Slovakia, Slovenia, Spain, Sweden",
          ],
          ["4 others", "Iceland, Liechtenstein, Norway, Switzerland"],
          ["Not included", "Ireland, Cyprus, United Kingdom"],
        ],
      },
    },
    {
      heading: "The border now counts for you",
      paragraphs: [
        "Since April 2026, the Entry/Exit System records when you enter and leave, usually with a photo and fingerprints, and has replaced passport stamps. An overstay shows up by itself. It can mean a fine, a ban on coming back, or trouble with the next visa.",
        "The time on a residence permit or a national long-stay visa isn't part of the 90 days, so leave those visits out. Some countries also have older agreements with single states that allow more. Ask the embassy in writing before you rely on one.",
      ],
    },
  ],
  useCases: [
    "Remote workers who split the year between Europe and other places.",
    "British and American owners of a second home in France or Spain.",
    "Students who travel before or after an exchange term.",
    "Companies that send staff to customers in Europe several times a year.",
  ],
  faq: [
    {
      question: "Does leaving for a day reset the 90 days?",
      answer:
        "No. A short trip to London or Istanbul only stops the count while you are away. Your earlier days stay in the window until they are more than 180 days old.",
    },
    {
      question: "When do I get a fresh 90 days?",
      answer:
        "After 90 days in a row outside the area, you can always stay 90 days again. By then, all the older days have dropped out or will drop out in time.",
    },
    {
      question: "Do airport transfers count?",
      answer:
        "Not if you stay in the international zone and never pass border control. If you pass it, for example to change airports, the day counts.",
    },
    {
      question: "I have a Schengen visa. Does this apply?",
      answer:
        "Yes, but your visa can allow less. Look at its dates and at the field for the duration of stay. You must keep to the visa and to the 90 days.",
    },
    {
      question: "Do I need ETIAS?",
      answer:
        "Not yet. The travel permit for visitors who need no visa is planned for the second quarter of 2027 and will cost €20. It doesn't change the 90 days. The official EU site will name the start date.",
    },
    {
      question: "Is this result official?",
      answer:
        "No. It follows the rule as the law states it, but the officer at the border decides. Leave a few days free in case a flight is canceled. Your dates aren't sent or stored.",
    },
  ],
});
