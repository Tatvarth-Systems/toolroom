import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter each trip with its date and the miles you drove. For a round trip, count both ways.",
    "Choose the purpose: business, medical, charity or a military move.",
    "Write where you went and why. An employer or the IRS will ask for it.",
    "If your employer pays its own rate, enter it in cents per mile.",
    "Read the total, then download the CSV as your mileage log.",
  ],
  sections: [
    {
      heading: "IRS rates by date",
      paragraphs: [
        "2026 has two rates. The IRS raised the business rate in the middle of the year, from 72.5 to 76 cents. So 100 business miles in June 2026 pay $72.50, the same drive in July pays $76.00, and in January 2027 it pays $76.50. This page picks the rate from the date of each trip.",
      ],
      formula: ["Amount = Miles × Rate on the day of the trip"],
      table: {
        caption: "Cents per mile",
        head: ["Trips", "Business", "Medical or military move", "Charity"],
        rows: [
          ["2027", "76.5", "22.5", "14"],
          ["July to December 2026", "76", "23.5", "14"],
          ["January to June 2026", "72.5", "20.5", "14"],
          ["2025", "70", "21", "14"],
          ["2024", "67", "21", "14"],
        ],
      },
    },
    {
      heading: "Which miles count",
      paragraphs: [
        "Driving from one workplace to another counts, and so does a visit to a client, a supplier or the bank for the business. Driving from home to your usual workplace is commuting and doesn't count, however far it is.",
        "The rate already covers gas, insurance, repairs and wear, so you can't claim those on top. Parking and tolls on a business trip are extra. Add them to an [expense report](/tools/expense-report-generator).",
      ],
    },
    {
      heading: "If you are an employee",
      paragraphs: [
        "The IRS rate is a ceiling for tax-free pay, not a duty. Your employer can pay less, or more. Up to the IRS rate, the money is normally tax-free if you hand in a proper log. Handing it in within 60 days of the trip is always soon enough for the IRS. Anything above the rate is treated as wages.",
        "What your employer doesn't pay back, you generally can't deduct. That deduction is gone for good for most employees. A few states make employers cover work costs, so ask your state's labor office.",
      ],
    },
    {
      heading: "If you work for yourself",
      paragraphs: [
        "You deduct the total on Schedule C instead of claiming it from someone. With your own car, you have to choose the standard rate in the first year you use it for business. After that you may switch to actual costs from year to year. With a leased car, you keep the standard rate for the whole lease.",
        "Write down the date, the place, the reason and the miles while you still remember them. A log made up at the end of the year is the first thing an auditor doubts.",
      ],
    },
  ],
  useCases: [
    "Claiming a month of client visits from an employer.",
    "Pricing trips on both sides of July 1, 2026.",
    "Adding up business miles for Schedule C.",
    "Totaling drives to medical appointments or volunteer work.",
    "Small businesses paying staff who use their own cars.",
  ],
  faq: [
    {
      question: "What is the IRS mileage rate for 2027?",
      answer:
        "76.5 cents a mile for business, 22.5 cents for medical trips and military moves, and 14 cents for charity. It applies to trips from January 1, 2027.",
    },
    {
      question: "Does the rate depend on when I am paid back?",
      answer:
        "No, for business it depends on when you drove. A trip on December 30, 2026 is worth 76 cents a mile, even if you are paid in January.",
    },
    {
      question: "Is it the same for an electric car?",
      answer:
        "Yes. The same rate applies to gas, hybrid and electric cars, vans and pickups.",
    },
    {
      question: "Can I deduct miles for moving to a new job?",
      answer:
        "Not unless you are on active duty in the military and moving under orders, or in one of the intelligence services covered since 2026. For everyone else that deduction has ended.",
    },
    {
      question: "Are my trips saved here?",
      answer:
        "No. The list lives in this browser tab and is gone when you close it. Nothing is sent anywhere, so download the CSV when you finish.",
    },
  ],
});
