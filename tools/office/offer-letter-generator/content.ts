import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose an offer letter, or an appointment letter for the day someone joins.",
    "Enter the person, the position and the first day.",
    "Type the CTC. The salary table is worked out from it.",
    "Set probation, notice and working hours, and add your own terms.",
    "Check the preview, then save as PDF or as a Word file you can still change.",
  ],
  sections: [
    {
      heading: "Offer letter and appointment letter are two things",
      paragraphs: [
        "An offer letter says: we want you, on these terms, please answer by this date. An appointment letter confirms the employment itself. Many small companies stop after the first one.",
        "Since 21 November 2025, the Occupational Safety, Health and Working Conditions Code asks employers to give every employee a letter of appointment. In general it covers establishments with ten or more workers. A smaller company does well to issue one too, because it settles arguments before they start.",
      ],
    },
    {
      heading: "What an appointment letter has to say",
      paragraphs: [
        "The central rules of May 2026 list the particulars. Choose Appointment letter and they appear as a table at the end of the letter. We took the list from published summaries of rule 6 and not from the gazette, and your state may have rules of its own, so let your adviser confirm it.",
      ],
      table: {
        caption: "Particulars in the central rules",
        head: ["About", "Particulars"],
        rows: [
          [
            "The person",
            "Name, date of birth, father's or mother's name, Aadhaar number with consent",
          ],
          [
            "Numbers",
            "Labour Identification Number, UAN or insurance number if available",
          ],
          [
            "The job",
            "Designation, type of employment, category of skill, date of joining, nature of duties",
          ],
          ["The pay", "Basic pay and dearness allowance, other allowances"],
          [
            "Social security",
            "Whether EPFO and ESIC apply, maternity benefit for women",
          ],
        ],
      },
    },
    {
      heading: "How the salary table is made",
      paragraphs: [
        "The tool splits the fixed part of the CTC into monthly amounts. What is left after the basic pay, HRA, PF and gratuity becomes the special allowance. This is the table for ₹6,00,000 a year with 50% basic pay, 40% HRA, PF up to the ceiling and gratuity.",
      ],
      table: {
        caption: "CTC of ₹6,00,000",
        head: ["Part", "Each month"],
        rows: [
          ["Basic pay", "₹25,000"],
          ["HRA", "₹10,000"],
          ["Special allowance", "₹10,798"],
          ["Employer's PF", "₹3,000"],
          ["Gratuity", "₹1,202"],
        ],
      },
      formula: [
        "Special allowance = fixed CTC ÷ 12 − basic pay − HRA − employer's PF − gratuity",
      ],
    },
    {
      heading: "Tell people what reaches the bank",
      paragraphs: [
        "CTC contains money that a new colleague never sees on payday. In the example, PF and gratuity take ₹4,202 a month before their own PF share and tax are even counted. Say so in the interview. The [in-hand salary calculator](/tools/in-hand-salary-calculator) shows the amount.",
        "Do the same with variable pay. State in the letter that it depends on performance, and tell people when it is paid and what they usually get. It is the most common reason for bad feelings in the first year.",
      ],
    },
  ],
  useCases: [
    "A small company that hires its first employees.",
    "Sending an internship offer with a stipend and an end date.",
    "Giving existing staff the appointment letter they never got.",
    "Comparing two salary structures before the offer goes out.",
  ],
  faq: [
    {
      question: "Is an offer letter binding?",
      answer:
        "Once it is accepted, it can be. So write only what you are ready to keep, set a last day for the answer, and state conditions such as proof of qualifications in the letter.",
    },
    {
      question: "Why is there a line for Aadhaar and no field?",
      answer:
        "The rules ask for the number only with the employee's consent. The person can write it in by hand, and you don't have to collect it beforehand.",
    },
    {
      question: "Why does basic pay start at 50%?",
      answer:
        "Under the labour codes, allowances above half of the total pay are counted as wages for PF and gratuity. With 50% basic pay, what the table shows is close to what you owe.",
    },
    {
      question: "Can I change the wording?",
      answer:
        "Yes. Add paragraphs under Further terms, or save the letter as Word and edit everything there.",
    },
    {
      question: "Is the salary data stored?",
      answer:
        "Not unless you tick Remember on this device. Then it is kept in this browser only. Nothing is ever sent to us.",
    },
  ],
});
