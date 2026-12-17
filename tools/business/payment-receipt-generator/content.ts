import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a plain payment receipt, or a GST receipt voucher if you took an advance and are registered for GST.",
    "Type the amount, how it was paid and the reference, such as the UTR or cheque number.",
    "Say what it was for. Add the invoice number and the amount due to show the balance left.",
    "Fill in who paid and your own details.",
    "Download the PDF, or print it and sign across the revenue stamp if one is needed.",
  ],
  sections: [
    {
      heading: "Which receipt do you need?",
      paragraphs: [
        "Everyone can give a plain receipt. The receipt voucher is a GST document with its own list of contents.",
      ],
      table: {
        caption: "Picking the right document when money comes in",
        head: ["What happened", "Give this"],
        rows: [
          ["Customer paid an invoice, fully or in part", "Payment receipt"],
          ["You aren't registered for GST", "Payment receipt"],
          ["You are registered and took an advance", "Receipt voucher"],
          [
            "The order was cancelled and you returned the advance",
            "Refund voucher",
          ],
        ],
      },
    },
    {
      heading: "What goes on a receipt voucher",
      paragraphs: [
        "Rule 50 of the CGST Rules lists it: your name, address and GSTIN; a serial number of up to 16 characters; the date; the customer's name, address and GSTIN if they have one; what the advance is for; the amount; the GST rate and the tax; the place of supply and its state for a sale to another state; whether reverse charge applies; and a signature.",
        "You may not know everything yet. If the tax rate isn't settled when the money arrives, the rule says to use 18%. If you can't tell where the supply will take place, treat it as a sale to another state, which means IGST. Both choices are in the form.",
      ],
    },
    {
      heading: "The GST hidden in an advance",
      paragraphs: [
        "An advance is taken to include the tax. If a client pays ₹11,800 towards an 18% service, ₹10,000 is your fee and ₹1,800 is GST. The voucher works this out. Report it in the return for that month, and adjust it when you raise the final invoice.",
        "This applies to services. Since 15 November 2017, tax on an advance for goods isn't due until the invoice, though the law still asks registered sellers for a voucher or another document for the advance.",
      ],
      formula: ["GST inside the advance = advance × rate ÷ (100 + rate)"],
    },
    {
      heading: "Does it need a revenue stamp?",
      paragraphs: [
        "The Indian Stamp Act asks for a ₹1 revenue stamp on a receipt for more than ₹5,000. The usual practice is to paste it near the signature and sign across it. Tick Leave a space for a revenue stamp and the printout has a marked box.",
        "The Act's wording covers any written proof that money or a cheque was received. It is far older than UPI and bank transfers, and opinions differ on whether those receipts need a stamp. If a receipt might be used in a dispute, a stamp costs one rupee and removes the doubt.",
      ],
    },
    {
      heading: "Taking cash",
      paragraphs: [
        "Income-tax law bars you from receiving ₹2 lakh or more in cash from one person in a day, for one transaction, or for one event such as a wedding. The penalty can equal the amount you took. Splitting the bill into smaller receipts doesn't help. The tool reminds you when a cash receipt reaches that limit.",
      ],
    },
  ],
  useCases: [
    "Shops and contractors taking part payment in cash.",
    "Tutors, coaches and clinics giving a receipt for fees.",
    "Consultants who took an advance and need a GST receipt voucher.",
    "Landlords and caretakers acknowledging a deposit.",
    "Anyone whose customer asks for proof after a UPI payment.",
  ],
  faq: [
    {
      question: "Is a UPI screenshot enough as a receipt?",
      answer:
        "It shows money left an account, not what it was for or that you accept it as payment. A receipt with your name, the purpose and the balance avoids arguments later.",
    },
    {
      question: "What is the difference between an invoice and a receipt?",
      answer:
        "An invoice asks for payment for something sold. A receipt confirms the payment came. A customer who has paid in full may want both.",
    },
    {
      question: "Do I have to give a receipt voucher for every advance?",
      answer:
        "Registered businesses must give a receipt voucher or a similar document when they take an advance. If the final invoice goes out at the same time, the invoice covers it.",
    },
    {
      question: "What if the order is cancelled after a receipt voucher?",
      answer:
        "If no supply is made and no invoice was issued, return the money with a refund voucher that quotes the number and date of the receipt voucher. This tool doesn't make refund vouchers yet.",
    },
    {
      question: "Can I write the receipt for a cheque before it clears?",
      answer:
        "Yes. Choose Cheque, and the receipt says it is valid once the cheque clears.",
    },
    {
      question: "Can I use this for rent receipts?",
      answer:
        "You can, for a one-off. Write the month and the address in What it was for. Tenants claiming house rent allowance should also check what their employer wants on it, such as the landlord's PAN.",
    },
  ],
});
