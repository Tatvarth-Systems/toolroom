import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Monthly pay or IDA arrears.",
    "Enter your basic pay.",
    "Check the IDA rate, which starts at the latest one.",
    "Choose the class of your city and the share of perks.",
    "Read the pay, or the arrears for the months paid at the old rate.",
  ],
  sections: [
    {
      heading: "Every quarter, the same question",
      paragraphs: [
        "The order for the new IDA comes weeks after the quarter began. The one for October 2026 is dated 27 October. The canteen wants to know: how much more is it, and what will the arrears be? For a basic pay of ₹60,000, the step from 55.7% to 59.1% is ₹2,040 a month.",
        "The other question comes from people with an offer letter. The advertisement says ₹60,000 to ₹1,80,000, and the family asks what arrives in the bank.",
      ],
    },
    {
      heading: "What a month is made of",
      paragraphs: [
        "Basic pay lies in the scale of your grade. IDA, the industrial dearness allowance, follows consumer prices and changes every quarter. House rent is a share of basic pay by the size of the city, and is not paid with company housing. Perks and allowances may reach 35% of basic pay. Your company decides the share and the list to choose from.",
        "At ₹60,000 in a large city, with full perks, the gross pay is ₹1,34,460. After 12% for the provident fund, ₹1,23,005 is left before income tax. Pension, medical schemes and performance pay differ by company and are not included.",
      ],
      formula: [
        "IDA = Basic pay × Rate",
        "Gross pay = Basic pay + IDA + House rent + Perks",
        "Arrears = Basic pay × (New rate − Old rate) × Months",
      ],
      table: {
        caption:
          "At the start of a grade: 59.1% IDA, 30% house rent, 35% perks",
        head: ["Grade", "Basic pay", "Gross pay", "After 12% PF"],
        rows: [
          ["E1", "₹40,000", "₹89,640", "₹82,003"],
          ["E2", "₹50,000", "₹1,12,050", "₹1,02,504"],
          ["E3", "₹60,000", "₹1,34,460", "₹1,23,005"],
          ["E4", "₹70,000", "₹1,56,870", "₹1,43,506"],
          ["E5", "₹80,000", "₹1,79,280", "₹1,64,006"],
        ],
      },
    },
    {
      heading: "IDA rates of the 2017 scales",
      paragraphs: [
        "The rates come from the quarterly orders of the Department of Public Enterprises, for executives and non-unionised supervisors. From October 2020 to June 2021 the rate was frozen. The rate from January 2027 was not out when this page was checked on 30 December 2026.",
      ],
      table: {
        caption: "IDA by quarter, in percent of basic pay",
        head: ["Year", "January", "April", "July", "October"],
        rows: [
          ["2026", "53.4", "54.1", "55.7", "59.1"],
          ["2025", "49.6", "48.7", "49.0", "51.8"],
          ["2024", "43.7", "44.3", "44.8", "47.7"],
          ["2023", "37.2", "37.7", "39.2", "43.8"],
          ["2022", "29.4", "30.0", "32.5", "34.8"],
          ["2021", "18.4", "18.4", "24.7", "27.2"],
        ],
      },
    },
    {
      heading: "House rent rises with IDA",
      paragraphs: [
        "The pay order of August 2017 set house rent at 24%, 16% and 8% for large, middle and small cities. It rose to 27%, 18% and 9% when IDA crossed 25%, and to 30%, 20% and 10% above 50%. The last step came with 51.8% in October 2025. If your slip still shows 27%, ask.",
        "Income tax depends on your whole year. Take the yearly gross pay to the [income tax calculator](/tools/income-tax-calculator).",
      ],
    },
  ],
  useCases: [
    "PSU officers who check a pay slip or arrears.",
    "Candidates who compare offers.",
    "Staff who plan a loan or a move to another city.",
    "HR teams that answer the same question each quarter.",
  ],
  faq: [
    {
      question: "What is the IDA rate now?",
      answer:
        "59.1% of basic pay from 1 October 2026 on the 2017 scales. On the 2007 scales it is 249.2%, because that scale starts from older prices. Enter the rate that belongs to your scale.",
    },
    {
      question: "Does this work for workmen's pay?",
      answer:
        "The IDA part often does. Unionised staff have wage settlements of their own, with other scales, perks and sometimes other rates. Enter the figures of your settlement.",
    },
    {
      question: "Why is my perks share lower than 35%?",
      answer:
        "35% is the ceiling. The board of each company decides. Some facilities, such as a company car or club, may also be counted within it.",
    },
    {
      question: "Is IDA the same as DA?",
      answer:
        "No. Central government staff get dearness allowance, revised twice a year on their own scales. PSUs on the industrial pattern get IDA, revised every quarter.",
    },
    {
      question: "Is PF taken on perks?",
      answer:
        "Normally not. It is taken on basic pay and IDA. Companies with their own trust may have other rules, so you can change the percent.",
    },
  ],
});
