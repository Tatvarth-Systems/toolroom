import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Add the names of everyone in the group.",
    "Add each expense with its amount and the person who paid.",
    "Untick anyone the expense was not for.",
    "Read the list of payments that settles everything.",
    "Copy the result and send it to the group.",
  ],
  sections: [
    {
      heading: "How it works out who owes whom",
      paragraphs: [
        "For each person it adds up two things: what they paid, and what their share of the costs came to. The difference is their balance. Someone who paid more than their share gets money back, and someone who paid less owes it.",
        "Say four friends take a trip. Asha pays ₹6,000 for the hotel and Ravi ₹2,400 for dinner, both for everyone. Meera pays ₹900 for a cab that John didn't take.",
      ],
      formula: ["Balance = What you paid − Your share"],
      table: {
        caption: "The trip above",
        head: ["Person", "Paid", "Share", "Balance"],
        rows: [
          ["Asha", "₹6,000", "₹2,400", "gets ₹3,600"],
          ["Ravi", "₹2,400", "₹2,400", "even"],
          ["Meera", "₹900", "₹2,400", "owes ₹1,500"],
          ["John", "₹0", "₹2,100", "owes ₹2,100"],
        ],
      },
    },
    {
      heading: "Fewer payments",
      paragraphs: [
        "If everyone paid back every expense one by one, this small trip would need eight separate transfers. Settling the balances needs only two: John pays Asha ₹2,100, and Meera pays Asha ₹1,500. Ravi does nothing, because he already paid exactly his share.",
        "The list first pairs people whose amounts match, then has the person who owes the most pay the person who is owed the most. A group never needs more payments than its number of people minus one. In a large group a cleverer order may now and then save one more.",
      ],
    },
    {
      heading: "Costs that aren't for everyone",
      paragraphs: [
        "This is where most arguments begin. Untick the people an expense wasn't for, such as the friend who skipped the boat ride or the flatmate who was away. The cost is divided among those who are left.",
        "If one person's part should be bigger, split the cost into two expenses. For a room one person had alone, add it as an expense for that person only.",
      ],
    },
    {
      heading: "Keep it friendly",
      paragraphs: [
        "Note costs on the day, while everyone remembers them. Agree at the start what counts as shared, such as fuel, snacks and tips. Settle within a day or two of getting home. For paying back a single restaurant bill by what each person ate, use the [split bill calculator](/tools/split-bill-calculator).",
      ],
    },
  ],
  useCases: [
    "Settling up after a holiday with friends.",
    "Dividing rent, groceries and internet between flatmates.",
    "Sharing the cost of a wedding gift or an office party.",
    "Splitting a road trip when several people filled the tank.",
  ],
  faq: [
    {
      question: "Is the list saved if I close the page?",
      answer:
        "No. Nothing is stored or sent anywhere, so copy the result before you leave.",
    },
    {
      question: "Do my friends need an account?",
      answer:
        "No. One person enters the costs and shares the result as a message.",
    },
    {
      question: "Can one person pay for something that was only for others?",
      answer:
        "Yes. Choose who paid, then untick that person under Split between.",
    },
    {
      question: "What if someone already paid part of it back?",
      answer:
        "Add it as an expense. The person who paid back is the payer, and only the person who received the money is ticked. The final payments are then right, though the total spent also includes the repayment.",
    },
    {
      question: "Can I mix currencies?",
      answer:
        "Not in one list. Convert foreign costs to one currency first, ideally at the rate on the card statement.",
    },
    {
      question: "How many people and expenses can I add?",
      answer: "Up to 20 people and 100 expenses.",
    },
  ],
});
