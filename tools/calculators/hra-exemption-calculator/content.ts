import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter your monthly basic pay, with dearness allowance if your job terms include it.",
    "Enter the HRA on your payslip and the rent you pay.",
    "Choose your city. Eight cities have the higher limit.",
    "Did anything change during the year? Add another part and set the months.",
  ],
  sections: [
    {
      heading: "How the exemption is worked out",
      paragraphs: [
        "Rule 279 of the Income-tax Rules, 2026 compares three amounts. The smallest one is free of tax and the rest of the allowance is taxed like salary.",
        "With ₹50,000 basic pay, ₹25,000 HRA and ₹22,000 rent in Pune, the year's amounts are ₹3,00,000, ₹2,04,000 and ₹3,00,000. So ₹2,04,000 is free of tax and ₹96,000 is taxed.",
      ],
      formula: [
        "1. HRA you received",
        "2. Rent paid − 10% of salary",
        "3. 50% of salary in eight cities, 40% elsewhere",
      ],
    },
    {
      heading: "The eight cities at 50%",
      paragraphs: [
        "Until March 2026 only Mumbai, Delhi, Kolkata and Chennai had the higher limit. Since 1 April 2026 Bengaluru, Hyderabad, Pune and Ahmedabad have it too.",
        "The list names cities, not regions, so Noida, Gurugram, Thane and Navi Mumbai stay at 40%. The rule's table goes by where the rented home is. Its wording also mentions the place of work, so if you live in one city and work in another, ask your payroll team which one they use.",
      ],
    },
    {
      heading: "Rent that brings no extra benefit",
      paragraphs: [
        "At some point a higher rent stops helping, because one of the other two amounts becomes the smallest. In the example above that point is ₹30,000 a month: ₹25,000 of HRA plus a tenth of basic pay. The calculator shows this rent for your own pay.",
        "It works the other way too. If your rent is less than a tenth of your salary, nothing is exempt.",
      ],
    },
    {
      heading: "If you moved or got a raise",
      paragraphs: [
        "The amounts are compared for the time you lived in the home, so add a part for every change in rent, pay, HRA or city. Five months in Pune at ₹22,000 and seven in Nashik at ₹14,000, with the same pay, give ₹85,000 and ₹63,000, together ₹1,48,000.",
      ],
    },
    {
      heading: "Papers your employer asks for",
      paragraphs: [
        "You claim HRA from your employer in Form 124. Above ₹1 lakh of rent in the year it needs the landlord's PAN, and it asks if you are related to the landlord. You can make the monthly receipts with the [rent receipt generator](/tools/rent-receipt-generator).",
      ],
    },
  ],
  useCases: [
    "Filling in Form 124 for your employer.",
    "Checking if the old regime is worth it once HRA is counted.",
    "Splitting a year in which you changed homes or cities.",
    "Deciding what share of the rent to put in your name when you share a flat.",
  ],
  faq: [
    {
      question: "Can I claim HRA in the new tax regime?",
      answer:
        "No. The new regime taxes the whole allowance. Use the [income tax calculator](/tools/income-tax-calculator) to see if the old regime, with HRA, costs you less.",
    },
    {
      question: "Can I pay rent to my parents and claim HRA?",
      answer:
        "Yes, if you really live there, pay the rent and they own the home. Pay by bank transfer. They have to show the rent as income, and Form 124 asks you to state how you are related.",
    },
    {
      question: "Is Bengaluru a metro city for HRA now?",
      answer:
        "Yes, from tax year 2026-27 the limit there is 50% of salary. For income before 1 April 2026 the old list still applies, and Bengaluru has 40%.",
    },
    {
      question: "What counts as salary here?",
      answer:
        "Basic pay, and dearness allowance if your terms of employment provide for it. Special allowance, bonus and other allowances don't count.",
    },
    {
      question: "I get no HRA but pay rent. Can I claim anything?",
      answer:
        "There is a separate deduction for people without HRA, known as 80GG under the earlier law. It has its own limits and also needs the old regime. This page doesn't work it out.",
    },
  ],
});
