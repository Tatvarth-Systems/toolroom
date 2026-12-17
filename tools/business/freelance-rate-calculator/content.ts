import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the monthly pay you want to keep after tax and work costs.",
    "Add a year's work costs, such as software, internet, health cover and your accountant.",
    "Put in a rough tax rate and a cushion for slow months.",
    "Say how many weeks you take off, and how many hours a day clients really pay for.",
    "Add project hours for a fixed price, or the dollar rate for clients abroad.",
  ],
  sections: [
    {
      heading: "Why your old salary is the wrong starting point",
      paragraphs: [
        "People leaving a ₹80,000 job often divide by working hours and land at about ₹460 an hour. That figure leaves out a lot. A salary pays you for holidays, sick days, meetings and slow weeks. The employer also buys the laptop and may pay into your provident fund.",
        "As a freelancer you pay for all of that, and only some of your hours can be billed. With the example figures here, keeping ₹80,000 a month takes ₹1,135 an hour, well over double the first guess.",
      ],
      formula: [
        "Yearly billing = (Take-home ÷ (1 − tax %) + work costs) × (1 + cushion %)",
        "Hourly rate = Yearly billing ÷ hours you can bill in a year",
      ],
    },
    {
      heading: "Be honest about the hours you can bill",
      paragraphs: [
        "An eight-hour day doesn't give eight paid hours. Writing proposals, chasing payments, calls, accounts and learning all take time that no client pays for. Five paid hours a day is good going for someone working alone, and three or four is common in the first year.",
        "This figure changes your rate more than any other. At four hours a day instead of five, the example rises from ₹1,135 to ₹1,419 an hour. If you don't know your number, note your paid hours for two weeks.",
      ],
    },
    {
      heading: "Income tax, TDS and GST",
      paragraphs: [
        "Use a rough share of profit for income tax. It depends on your slab, deductions and other income. Certain professions, such as doctors, lawyers, architects, engineers and accountants, can choose to declare half of their receipts as profit, for receipts up to ₹50 lakh a year, or ₹75 lakh if hardly any of it is in cash. Ask your accountant whether your work qualifies.",
        "Business clients often hold back TDS, usually 10% on professional fees. It isn't an extra cost. It is tax paid early in your name, though you have less cash in hand until you file. The [TDS calculator](/tools/tds-calculator) shows what will be cut.",
        "You must register for GST when your yearly billing crosses ₹20 lakh, or ₹10 lakh in a few states. Then you add 18% for most services. GST isn't income, so it goes on top of your rate.",
      ],
    },
    {
      heading: "From a rate to a project price",
      paragraphs: [
        "Multiply the hourly rate by the hours you expect, then add time for the parts that always run over: feedback, changes and handover. Forty hours at ₹1,135 is about ₹45,400. If the last project took a third longer than planned, quote for that.",
        "You don't have to show clients the hourly rate. Many prefer a fixed price with a clear scope. Put that on a [quotation](/tools/quotation-generator) with the number of revisions included.",
      ],
    },
  ],
  useCases: [
    "Employees working out whether going freelance will pay.",
    "Designers, writers and developers quoting a fixed-price project.",
    "Consultants moving from monthly retainers to day rates.",
    "Freelancers setting a dollar rate for clients abroad.",
    "Anyone who hasn't raised prices in two years and wants a reason to.",
  ],
  faq: [
    {
      question: "How much should a beginner freelancer charge in India?",
      answer:
        "There is no standard figure. Work out the lowest rate that covers your costs and living expenses, then compare it with what others with your skill charge. If the market is below your minimum, look for better clients or a narrower skill rather than longer hours.",
    },
    {
      question: "How do I charge foreign clients?",
      answer:
        "Set the rate in rupees first, then convert. Add the dollar rate in the form to see it. Leave some room for bank and platform charges, since you may receive less than the rate you see online.",
    },
    {
      question: "Do I charge GST to clients outside India?",
      answer:
        "Services to clients abroad can count as exports, which carry no GST if you file a Letter of Undertaking. You usually need to be paid in foreign currency. Check the conditions with your accountant.",
    },
    {
      question: "Should I charge by the hour or by the project?",
      answer:
        "Charge by the hour when the work is open-ended, and by the project when the result is clear. A project price rewards you for being fast, but you carry the risk if it takes longer.",
    },
    {
      question: "What should I put as the cushion?",
      answer:
        "Ten to twenty per cent suits someone with steady clients. Go higher if your work is seasonal or clients pay late. It isn't profit. It covers the month when nothing comes in.",
    },
    {
      question: "How often should I raise my rate?",
      answer:
        "Once a year is easy to explain to clients. Tell regular clients a month or two ahead, and quote the new rate to new clients straight away.",
    },
  ],
});
