import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick your first and last day at work.",
    "Enter your last monthly basic pay with dearness allowance.",
    "Add your whole monthly pay if you know it. It matters when basic pay is low.",
    "Choose how the job ends, then read the sum and the steps.",
  ],
  sections: [
    {
      heading: "The formula",
      paragraphs: [
        "Gratuity is a thank-you sum the employer pays when you leave after long service. For each year you get fifteen days' wages. A month counts as 26 working days.",
        "Someone who worked from 12 June 2017 to 31 December 2026 has 9 years, 6 months and 20 days. More than six months counts as a year, so ten years are paid. With ₹45,000 of basic pay the sum is ₹2,59,615.",
      ],
      formula: ["Gratuity = last monthly wages ÷ 26 × 15 × years of service"],
    },
    {
      heading: "What the labour code changed",
      paragraphs: [
        "The Code on Social Security replaced the Payment of Gratuity Act on 21 November 2025. The formula stayed, but the meaning of wages is wider. If allowances and the employer's PF share are more than half of your pay, the part above half is added back to the wages.",
        "The Labour Ministry's example: a total of ₹60,000 with ₹20,000 of basic pay means wages of ₹30,000. Its answers to common questions also say that the new wages apply to all your years of service, also those before the change.",
      ],
      table: {
        caption: "Gratuity after 10 years with whole pay of ₹60,000",
        head: ["Basic pay", "Wages counted", "Gratuity"],
        rows: [
          ["₹20,000", "₹30,000", "₹1,73,077"],
          ["₹30,000", "₹30,000", "₹1,73,077"],
          ["₹40,000", "₹40,000", "₹2,30,769"],
        ],
      },
    },
    {
      heading: "How much service you need",
      paragraphs: [
        "The law covers establishments with ten or more employees. State rules can differ in detail for employers outside the central government's charge.",
        "After a death and on a fixed-term contract, part years are paid pro rata. One year and three months count as 1.25 years.",
      ],
      table: {
        caption: "Service needed before gratuity is due",
        head: ["How the job ends", "Service needed"],
        rows: [
          ["Resigning, retiring or being laid off", "5 years"],
          ["Fixed-term contract", "1 year under the contract"],
          ["Death or disablement", "None"],
          ["Working journalists", "3 years"],
        ],
      },
    },
    {
      heading: "Four years and eight months",
      paragraphs: [
        "The Code treats 240 days of work in twelve months as a year of continuous service, or 190 days where people work fewer than six days a week. From this, some say that the fifth year is complete after about eight months. Not every employer agrees, so the calculator marks such cases as not certain. If you are close, waiting for the full five years is safer.",
      ],
    },
    {
      heading: "Limit, payment and tax",
      paragraphs: [
        "The legal maximum is ₹20 lakh, and a contract can promise more. The employer has to pay within 30 days and owes interest after that. Gratuity up to certain limits is free of income tax. The tax law still points to the repealed 1972 Act, so ask your employer or a tax adviser how your payment is treated.",
      ],
    },
  ],
  useCases: [
    "Choosing a last working day before you resign.",
    "Checking the gratuity line in a final settlement.",
    "Setting money aside for staff in a small business.",
    "Finding out what the end of a fixed-term contract brings.",
  ],
  faq: [
    {
      question: "Is gratuity paid if I resign before five years?",
      answer:
        "Usually not. The exceptions are fixed-term contracts, where one year is enough, and death or disablement. An employer may still choose to pay it.",
    },
    {
      question: "Which salary is used?",
      answer:
        "The last monthly basic pay and dearness allowance. If that is less than half of your whole pay, half of the whole pay is used.",
    },
    {
      question: "Does my notice period count as service?",
      answer:
        "You are in service until your last working day, so notice that you work counts. If the employer lets you go early, use the date on your relieving letter.",
    },
    {
      question: "Is gratuity cut from my salary?",
      answer:
        "No, the employer pays it. Many offer letters list it inside the CTC, though. The [in-hand salary calculator](/tools/in-hand-salary-calculator) shows what that means for your monthly pay.",
    },
    {
      question: "Can an employer refuse to pay gratuity?",
      answer:
        "Only in cases the law names, such as violence at work or an offence involving moral turpitude on the job. For damage to property, the loss can be taken off. In a dispute you can go to the labour authority.",
    },
  ],
});
