import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my receipt, then type the monthly rent and how you paid it.",
    "Pick the first and last month, or press Full year for April to March.",
    "Add your name, the address of the home, and the landlord's name, address and PAN.",
    "Download the PDF. Up to three receipts fit on a page, with a line to cut along.",
    "Stick a revenue stamp on each one if it needs it, and have the landlord sign.",
  ],
  sections: [
    {
      heading: "What a rent receipt for HRA should show",
      paragraphs: [
        "Payroll teams look for the same few details every year. A receipt that has them all rarely comes back.",
      ],
      table: {
        caption: "Details to check before you submit",
        head: ["Detail", "Get it right"],
        rows: [
          ["Tenant's name", "The employee who claims the HRA"],
          ["Amount", "Rent you paid that month, in figures and words"],
          ["Month", "One receipt for each month"],
          ["Address", "The home you rent, not the landlord's own"],
          ["Landlord", "Name and address, with PAN when it is needed"],
          ["Signature", "The landlord's, in ink"],
        ],
      },
    },
    {
      heading: "When the landlord's PAN is needed",
      paragraphs: [
        "Rule 205 of the Income-tax Rules, 2026 asks an employee to give the landlord's name, address and PAN when rent for the tax year is more than ₹1,00,000. That is about ₹8,333 a month for a full year. You give these details to your employer in Form 124, which took over from Form 12BB. The form also asks how you are related to the landlord, if you are.",
        "The limit is on the year's total, so count every month, even if you moved home. At ₹18,000 a month, the year comes to ₹2,16,000, and the PAN is needed.",
      ],
      formula: ["Rent for the year = monthly rent × months you paid"],
    },
    {
      heading: "The revenue stamp",
      paragraphs: [
        "A receipt for more than ₹5,000 needs a ₹1 revenue stamp under the Indian Stamp Act. Post offices sell them. The landlord signs across the stamp, so that part of the signature is on the stamp and part on the paper. Each receipt leaves a marked square for it. Untick the box if the rent is ₹5,000 or less.",
      ],
    },
    {
      heading: "Receipts have to match the rent you paid",
      paragraphs: [
        "A receipt is the landlord's word that the money arrived. Put in the real amount and the real dates, and ask the landlord to sign only for months that are paid. Claiming HRA on rent nobody paid is a false claim, and it is easy to catch when the landlord's PAN is on the form and their return shows no rent.",
        "Keep the bank or UPI record of each payment with the receipts. If the tax office asks, the two together settle the question.",
      ],
    },
    {
      heading: "If the rent changed or you moved",
      paragraphs: [
        "Make one file for the months at the old rent and another for the months at the new rent. Do the same for a new home or landlord. Receipt numbers carry on if you press Next month, or you can type any number to start from.",
        "Is your rent more than ₹50,000 a month? You may also have to deduct tax before you pay the landlord. The [TDS calculator](/tools/tds-calculator) shows how much.",
      ],
    },
  ],
  useCases: [
    "Salaried tenants sending HRA proof to payroll in January.",
    "New employees who need receipts from April up to the month they joined.",
    "Landlords who give every tenant a receipt each month.",
    "People who rent a room from their parents and pay by bank transfer.",
    "Tenants who want proof that a cash payment was received.",
  ],
  faq: [
    {
      question: "Can I make all twelve rent receipts at once?",
      answer:
        "Yes. Press Full year, April to March, and you get twelve receipts in one PDF, up to three on each page. Each has its own number, month and date. Wait until the rent is paid before the landlord signs.",
    },
    {
      question: "What if my landlord has no PAN or won't share it?",
      answer:
        "Ask your payroll team before you file the claim. Employers have usually accepted a signed declaration from a landlord who has no PAN. If the landlord has one and won't share it, the employer may not allow the claim.",
    },
    {
      question: "Can I pay rent to my parents and claim HRA?",
      answer:
        "People do, when the parent owns the home and the rent is really paid, best by bank transfer. The parent shows the rent as income, and Form 124 asks you to state the relationship. Check your own case with a tax adviser.",
    },
    {
      question: "Do I get HRA benefit in the new tax regime?",
      answer:
        "No. The HRA exemption belongs to the old regime. If you have chosen the new one, receipts don't lower your tax, though you may still want them as proof of payment.",
    },
    {
      question: "Does the landlord have to sign by hand?",
      answer:
        "It is the safest way, and the revenue stamp has to be signed across. That is why this tool leaves space for a signature and doesn't ask for a picture of one.",
    },
    {
      question: "Should maintenance be included in the rent?",
      answer:
        "Type the rent alone. If you pay society maintenance or electricity separately, ask for a separate receipt, because those aren't rent.",
    },
    {
      question: "Who can see the PAN and address I type?",
      answer:
        "Nobody else. The receipts are made in your browser and nothing is uploaded. They are kept on your device only if you turn on Remember on this device.",
    },
  ],
});
