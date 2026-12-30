import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the place the time is given in. Your own time zone is filled in.",
    "Set the date and the time. Until you do, the page follows the clock.",
    "Read the same moment in each place on the list.",
    "Add or remove places, or swap the first one with yours.",
    "Copy all the times to paste into a message.",
  ],
  sections: [
    {
      heading: "Why the date matters",
      paragraphs: [
        "India stays at UTC+5:30 all year, but much of the world moves its clocks. New York is 10 hours 30 minutes behind India in winter and 9 hours 30 minutes in summer. A call at 9:00 am in New York is 7:30 pm in India in January and 6:30 pm in July. So enter the real date of the call, not today's.",
      ],
      table: {
        caption: "9:30 am in India elsewhere",
        head: ["Place", "January", "July"],
        rows: [
          ["London", "4:00 am", "5:00 am"],
          ["New York", "11:00 pm, previous day", "12:00 am"],
          ["Los Angeles", "8:00 pm, previous day", "9:00 pm, previous day"],
          ["Dubai", "8:00 am", "8:00 am"],
          ["Singapore", "12:00 pm", "12:00 pm"],
          ["Sydney", "3:00 pm", "2:00 pm"],
        ],
      },
    },
    {
      heading: "The weeks when clocks disagree",
      paragraphs: [
        "Countries don't change their clocks on the same day. In 2027 the United States moves forward on 14 March and the United Kingdom on 28 March, so for two weeks New York and London are 4 hours apart, not 5. In autumn the UK goes back on 31 October and the US on 7 November. Regular calls are often missed in these weeks. Australia changes in the opposite direction, because its summer is in December.",
      ],
    },
    {
      heading: "Which EST do they mean?",
      paragraphs: [
        "Short names for time zones are easy to misread. IST can be India, Israel or Ireland. CST can be Chicago or China. People also write EST in July, when New York is on EDT, an hour ahead of EST. If an invitation says “10 am EST” in summer, they almost certainly mean the time in New York that day, so pick New York here and not a fixed offset.",
        "To avoid all doubt, write the city: “10:00 am New York time”. Or give the offset, as in “10:00 UTC−4”.",
      ],
    },
    {
      heading: "Times that don't exist",
      paragraphs: [
        "When clocks jump forward, an hour is missing. When they go back, an hour happens twice. If you choose such a time, a note appears and tells you how it was read. It is best not to plan anything for that hour.",
      ],
    },
    {
      heading: "Where the rules come from",
      paragraphs: [
        "Your browser has a copy of the international time zone database, with every country's clock changes. The conversion uses that copy on your device. Governments sometimes change their rules at short notice, so keep your browser up to date and check again for dates far ahead.",
        "In 2026 British Columbia, Alberta, Manitoba and the Northwest Territories stopped changing their clocks, and Morocco moved to UTC for good. Older browsers don't know that yet, so this page corrects those places itself. Some towns in British Columbia keep a different time from Vancouver.",
      ],
    },
  ],
  useCases: [
    "Joining a call with a client abroad.",
    "Finding the local time of a match or a launch.",
    "Reading server logs written in UTC.",
    "Telling family the arrival time of a flight.",
  ],
  faq: [
    {
      question: "What is the time difference between India and the US?",
      answer:
        "New York is 9 hours 30 minutes behind India in summer and 10 hours 30 minutes in winter. Los Angeles is 12 hours 30 minutes or 13 hours 30 minutes behind.",
    },
    {
      question: "How do I convert EST to IST?",
      answer:
        "Add 10 hours 30 minutes to EST, or 9 hours 30 minutes to EDT in summer. Choosing New York and the date here picks the right one.",
    },
    {
      question: "How do I convert UTC to IST?",
      answer: "Add 5 hours 30 minutes. 12:00 UTC is 5:30 pm in India.",
    },
    {
      question: "What is the difference between GMT and UTC?",
      answer:
        "For daily life, none. London uses GMT in winter only and is an hour ahead of it in summer.",
    },
    {
      question: "Does it handle daylight saving?",
      answer: "Yes, for the date you enter, in each place.",
    },
  ],
});
