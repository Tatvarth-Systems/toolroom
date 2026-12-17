import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my claim, and add your name and what the expenses were for.",
    "Add each expense with its date, category, amount and bill number.",
    "For trips in your own car or bike, choose Own vehicle and type the kilometres.",
    "Add any advance you took, and where the company should pay you.",
    "Download the PDF, attach the bills in the same order and send it for approval.",
  ],
  sections: [
    {
      heading: "How the amount to be paid is worked out",
      paragraphs: [
        "Bills count at the amount you paid. Your own vehicle counts by distance. The advance comes off at the end. If the advance was bigger than what you spent, the claim says how much you return.",
        "In the example, 450 km at ₹10 is ₹4,500. Hotel, food and tolls add ₹3,494, which makes ₹7,994. After the ₹5,000 advance, the company owes ₹2,994.",
      ],
      formula: [
        "Own vehicle = kilometres × rate per km",
        "To be paid = total spent − advance",
      ],
    },
    {
      heading: "Why claims get sent back",
      paragraphs: [
        "Accounts teams return claims for a handful of reasons, and most take a minute to fix before you send it.",
      ],
      table: {
        caption: "Common reasons, and how to avoid them",
        head: ["Reason", "What to do"],
        rows: [
          ["No bill", "Attach it, or explain in Notes why there is none"],
          ["Same bill twice", "The tool points out likely repeats"],
          ["Vague details", "Write Cab, station to client, not Travel"],
          ["Date outside the trip", "Check the period, or make a second claim"],
          ["Card slip with no bill", "Ask for the itemised bill as well"],
        ],
      },
    },
    {
      heading: "Claiming for your own car or bike",
      paragraphs: [
        "Most companies pay a fixed rate per kilometre that covers fuel and wear. There is no single rate for everyone, so use the one in your travel policy. Type where you started, where you went and why, and the distance from your map app or odometer.",
        "With a per-km rate, don't add petrol bills for the same trip, or you claim the fuel twice. Tolls and parking are normally separate, so add them as Travel.",
      ],
    },
    {
      heading: "Bills worth asking for",
      paragraphs: [
        "If your company is registered for GST, ask hotels and larger shops to print the company's name and GSTIN on the bill. Your accounts team may be able to claim back the GST, and can't without it. For tolls, download the FASTag statement. For cabs, use the receipt the app emails you.",
        "Thermal paper fades in a few months. Take a photo of those bills on the day.",
      ],
    },
    {
      heading: "For small businesses without an expense system",
      paragraphs: [
        "One form used by everybody is enough for a small team. Set a date each month for claims, name one person to approve them, and keep the signed claim with its bills. Employees can turn on Remember on this device and press Next claim, so their name, company and rate are already filled in.",
        "Pay claims apart from salary. If you add one to pay, show it on its own line in the [salary slip](/tools/salary-slip-generator), so nobody mistakes it for earnings.",
      ],
    },
  ],
  useCases: [
    "Sales staff claiming for customer visits and fuel.",
    "Employees settling a travel advance after a trip.",
    "Small firms that want one claim format for everybody.",
    "Freelancers sending a client the costs agreed in a contract.",
    "Trustees and volunteers claiming back what they spent for a society.",
  ],
  faq: [
    {
      question: "What is the difference between an expense report and a claim?",
      answer:
        "In practice they are the same form. A report lists what was spent. A claim asks for the money back. This one does both, and takes off any advance.",
    },
    {
      question: "What rate per km should I use for my car or bike?",
      answer:
        "The rate in your company's travel policy. Companies set their own and revise it when fuel prices change, so the box starts empty. If there is no policy, agree on a rate before the trip.",
    },
    {
      question: "Can I claim without a bill?",
      answer:
        "That is up to your company. Many allow small amounts, such as auto fares and tips, with a note. Leave the bill number blank and explain in Notes. The tool reminds you, but doesn't stop you.",
    },
    {
      question: "Can I attach photos of the bills to the PDF?",
      answer:
        "Not here. Staple the bills behind the printed claim, or attach photos to the same email. Keep them in the order of the list and write the expense number on each.",
    },
    {
      question: "Is money I get back for expenses taxed as salary?",
      answer:
        "Money that repays real business spending, backed by bills, isn't normally treated as salary. A fixed monthly allowance can be. Your accounts team or a tax adviser can tell you how yours is handled.",
    },
    {
      question: "Does my manager get this claim from ToolRoom?",
      answer:
        "No. Nothing leaves your browser. You download the PDF and send it yourself, by email or on paper. There is a line on it for the approver's signature.",
    },
  ],
});
