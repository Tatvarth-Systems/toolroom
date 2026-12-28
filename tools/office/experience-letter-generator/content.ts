import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose experience, relieving, or both in one letter.",
    "Enter the name, job title and the first and last working day.",
    "Describe the work in a few words and choose what to say about conduct.",
    "For a relieving letter, add the date of the resignation and tick what is settled.",
    "Read the checks, then print it on your letterhead or save it as Word.",
  ],
  sections: [
    {
      heading: "Experience or relieving letter?",
      paragraphs: [
        "New employers often ask for both. They answer different questions, and one letter can hold them together.",
      ],
      table: {
        caption: "What each letter is for",
        head: ["", "Experience letter", "Relieving letter"],
        rows: [
          [
            "Says",
            "What someone did, and for how long",
            "That someone has left and is free to join elsewhere",
          ],
          ["Addressed to", "Whoever reads it", "The person who leaves"],
          [
            "Needs",
            "Job title, dates, work done",
            "Resignation date, last working day",
          ],
          [
            "Issued",
            "On the last day or any time later",
            "On the last working day",
          ],
        ],
      },
    },
    {
      heading: "How the time is counted",
      paragraphs: [
        "The first and the last working day both count. Full years and months are written out, and days beyond the last full month are left out, as is usual in such letters. Someone who worked for less than a month gets the number of days.",
      ],
      table: {
        caption: "Length of service",
        head: ["From", "To", "In the letter"],
        rows: [
          ["15 April 2023", "28 December 2026", "3 years and 8 months"],
          ["1 January 2025", "31 December 2026", "2 years"],
          ["1 June 2026", "30 November 2026", "6 months"],
          ["5 October 2026", "18 October 2026", "14 days"],
        ],
      },
    },
    {
      heading: "Write about facts, not feelings",
      paragraphs: [
        "Name the job, the dates and the main duties, and stay with what your records show. If the conduct was a problem, choose to say nothing about it. A hint between the lines helps nobody, and an untrue compliment can come back to you when the next employer calls.",
        "Mention a promotion. Enter the first job title as well, and the letter says that the person joined in one role and left in another.",
      ],
    },
    {
      heading: "Pay the last wages quickly",
      paragraphs: [
        "Section 17 of the Code on Wages asks for wages to be paid within two working days when someone resigns or is dismissed. Gratuity and other dues have their own time limits. The letter only says that all dues are settled if you tick the box, so tick it when the money has gone out and not before.",
      ],
    },
    {
      heading: "When a new employer checks",
      paragraphs: [
        "Background checks compare the letter with what HR says on the phone. The dates and the job title have to match your payroll and the PF record, because a gap of a few days already leads to questions. Give each letter a reference number and keep a copy, so that a colleague can confirm it in five years.",
      ],
    },
  ],
  useCases: [
    "An employee leaves and needs papers for the next job.",
    "Someone from years ago asks for proof of their work.",
    "Ending an internship or a fixed-term contract properly.",
    "A visa or a loan application that asks for proof of employment.",
  ],
  faq: [
    {
      question: "Can I write my own experience letter?",
      answer:
        "You can prepare a draft for your employer, which saves them time. It is only valid when someone with authority in the company signs it. Making one up is fraud, and background checks find it.",
    },
    {
      question: "What if the company never gave me a relieving letter?",
      answer:
        "Ask HR in writing and keep the accepted resignation, the last salary slip and the PF record. Many employers accept these together when the old company doesn't answer.",
    },
    {
      question: "Does it need a stamp?",
      answer:
        "A company stamp is common in India but the signature of an authorised person is what counts. Leave the signature picture out if you want to sign and stamp by hand.",
    },
    {
      question: "Should the salary be in the letter?",
      answer:
        "Usually not. If a bank or an embassy asks for it, add a sentence under Something to add, or give a [salary slip](/tools/salary-slip-generator).",
    },
  ],
});
