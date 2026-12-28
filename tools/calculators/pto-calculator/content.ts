import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose if your leave grows with each pay period or with the hours you work.",
    "Enter the leave you get in a full year and when it is added.",
    "Set your next payday and the day you want to know the balance for.",
    "Add the leave you have now and any time off you plan to take.",
    "If your employer has a limit on saved leave, enter it to see what you would lose.",
  ],
  sections: [
    {
      heading: "How leave builds up",
      paragraphs: [
        "PTO means paid time off. Many employers don't hand out the whole year at once. They add a small part with each payslip. With 15 days a year and 8-hour days you earn 120 hours. Paid every two weeks, that is 4.62 hours each time.",
        "Say you have 3 days saved, your next payday is 8 January 2027 and you want to go away at the end of June. There are 13 paydays by 30 June. They bring 60 hours, and with your 24 hours you have 84, which is 10.5 days.",
      ],
      formula: [
        "Earned each pay period = Days a year × Hours a day ÷ Pay periods a year",
        "Balance = Leave now + Earned − Time off taken",
      ],
      table: {
        caption: "Hours of leave earned every two weeks, with 8-hour days",
        head: ["Days a year", "Hours a year", "Every two weeks"],
        rows: [
          ["10", "80", "3.08"],
          ["15", "120", "4.62"],
          ["20", "160", "6.15"],
          ["25", "200", "7.69"],
        ],
      },
    },
    {
      heading: "Leave by hours worked",
      paragraphs: [
        "Part-time and hourly jobs often use a rate, such as one hour of leave for every 30 hours of work. Several US states use rates like this for paid sick leave. After 640 hours at that rate you have 21.33 hours, or a little over two and a half days. The rate and any yearly limit are in your state's rules or your contract.",
      ],
    },
    {
      heading: "Limits and leave that expires",
      paragraphs: [
        "With a limit, leave stops growing once you hold that much. In the example above, a limit of 7.5 days (60 hours) would cost you 24 hours by the end of June. Taking a few days in spring keeps it growing. Some employers instead cancel what is left at the end of the year, so read your policy before you save up for a long trip.",
      ],
    },
    {
      heading: "What the law says about leave",
      paragraphs: [
        "US federal law doesn't require paid vacation. It is a matter between you and your employer, and some states have rules on sick leave or on paying out leave when you go.",
        "In the European Union, employees get at least four weeks a year. In the UK, almost all workers get 5.6 weeks, which is 28 days for a five-day week, and bank holidays may be part of that. Contracts often give more.",
      ],
    },
  ],
  useCases: [
    "Checking if you will have enough days for a trip.",
    "Finding out when saved leave reaches the limit.",
    "Setting up a leave policy for a small team.",
    "Comparing the leave in two job offers.",
  ],
  faq: [
    {
      question: "How much PTO is 4.62 hours every two weeks?",
      answer:
        "15 days a year with 8-hour days. 4.62 hours × 26 pay periods is 120 hours.",
    },
    {
      question: "How many hours are two weeks of vacation?",
      answer:
        "80 hours at 8 hours a day, five days a week. Paid every two weeks, that is 3.08 hours each time.",
    },
    {
      question: "Is PTO the same as vacation?",
      answer:
        "Not always. PTO often puts vacation, sick days and personal days into one balance. Other employers keep them apart.",
    },
    {
      question: "Do I get paid for unused leave when I quit?",
      answer:
        "It depends on where you work and on your contract. Some US states treat earned vacation as wages that must be paid out, and others leave it to the employer's policy.",
    },
    {
      question: "Why does my payslip show a slightly different number?",
      answer:
        "Payroll systems often round each amount, for example to 4.62 hours, and some years have 27 biweekly paydays. The payslip is the one that counts.",
    },
  ],
});
