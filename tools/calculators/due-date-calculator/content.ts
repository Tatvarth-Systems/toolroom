import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose what you know: your last period, the date of conception, an IVF transfer, a scan or a due date you were given.",
    "Enter the date. For a last period, add your usual cycle length.",
    "For a scan, enter the weeks and days written on the report.",
    "Read the due date, how far along you are today and the main dates ahead.",
  ],
  sections: [
    {
      heading: "How a due date is worked out",
      paragraphs: [
        "By convention a pregnancy lasts 280 days, or 40 weeks, from the first day of the last period. If that day was 1 January 2027, the due date is 8 October 2027.",
        "Counting from the period can seem odd, since conception usually comes about two weeks later. Doctors do it because most people know when their period began, and few know the day they conceived. It also means that at “6 weeks pregnant” the embryo is about 4 weeks old.",
      ],
      formula: ["Due date = First day of last period + 280 days"],
      table: {
        caption: "Days to the due date",
        head: ["Starting from", "Add"],
        rows: [
          ["First day of last period", "280 days"],
          ["Conception", "266 days"],
          ["IVF transfer, day-5 embryo", "261 days"],
          ["IVF transfer, day-3 embryo", "263 days"],
          ["Scan showing 8 weeks 0 days", "224 days"],
        ],
      },
    },
    {
      heading: "If your cycle isn't 28 days",
      paragraphs: [
        "The 280 days assume a 28-day cycle. With a longer cycle you probably released the egg later, so the due date moves later too. For a 32-day cycle, this calculator adds 4 days. If your periods are irregular, or you recently stopped taking the pill, a date from the last period is only a rough guide and an early scan is far better.",
      ],
    },
    {
      heading: "Why a scan may change the date",
      paragraphs: [
        "In the first weeks all babies grow at nearly the same pace, so an early scan is the most exact way to date a pregnancy. If it differs from your own date by more than a few days, your doctor may change the due date. Later scans are less reliable for this, because by then babies differ in size. After IVF the transfer date is known, so it is used instead.",
      ],
    },
    {
      heading: "Trimesters and term",
      paragraphs: [
        "The second trimester begins at 14 weeks and the third at 28. Birth from 37 weeks is called early term and from 39 weeks full term. A pregnancy that reaches 42 weeks is post-term.",
        "Few babies arrive on the exact day. Think of the due date as the middle of a few likely weeks, and have your bag and your plans ready by week 37. This page gives an estimate only. If your doctor or midwife has given you another date, follow theirs, and call them about any pain, bleeding or worry instead of waiting.",
      ],
    },
  ],
  useCases: [
    "Getting a first idea of the date after a positive test.",
    "Finding the current week before an appointment.",
    "Working out dates after an IVF transfer.",
    "Planning leave, travel and help at home.",
  ],
  faq: [
    {
      question: "How many weeks pregnant am I?",
      answer:
        "Count the weeks from the first day of your last period to today. Enter that date above and the page shows it in weeks and days.",
    },
    {
      question: "Can I work out when I conceived?",
      answer:
        "Roughly. Take 266 days off the due date. The real day may be several days earlier or later.",
    },
    {
      question: "Is a due date from an app the same?",
      answer:
        "It should be, if the app uses the same starting date and cycle length. Most add 280 days as well.",
    },
    {
      question: "How is the due date found after IVF?",
      answer:
        "Add 261 days to the transfer date for a day-5 embryo and 263 for a day-3 embryo.",
    },
    {
      question: "Is this private?",
      answer:
        "Yes. The dates stay on your device. They are not sent, stored or put in the page address.",
    },
  ],
});
