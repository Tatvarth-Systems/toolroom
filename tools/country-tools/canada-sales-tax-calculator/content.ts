import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose whether to add tax, remove it, or work back from a tax amount.",
    "Type the price in Canadian dollars.",
    "Pick the province or territory where your customer gets the goods or service.",
    "If the sale has no provincial tax, tick the box to leave it out.",
    "Copy the breakdown for your invoice.",
  ],
  sections: [
    {
      heading: "Five tax names, three systems",
      paragraphs: [
        "Everywhere in Canada there is a 5% federal tax, the GST. What the provinces add is what makes it confusing. Five provinces merge their tax with the GST into one HST. Four charge their own tax next to the GST: PST in British Columbia and Saskatchewan, RST in Manitoba and QST in Quebec. Alberta and the three territories add nothing.",
        "Nova Scotia is the one that changed last. Its HST went from 15% to 14% on April 1, 2025, so check old templates and price lists.",
      ],
      table: {
        caption: "Sales tax by province and territory, checked December 2026",
        head: [
          "Province or territory",
          "Federal part",
          "Provincial part",
          "Total",
        ],
        rows: [
          ["Alberta", "5% GST", "None", "5%"],
          ["British Columbia", "5% GST", "7% PST", "12%"],
          ["Manitoba", "5% GST", "7% RST", "12%"],
          ["New Brunswick", "15% HST", "Inside the HST", "15%"],
          ["Newfoundland and Labrador", "15% HST", "Inside the HST", "15%"],
          ["Northwest Territories", "5% GST", "None", "5%"],
          ["Nova Scotia", "14% HST", "Inside the HST", "14%"],
          ["Nunavut", "5% GST", "None", "5%"],
          ["Ontario", "13% HST", "Inside the HST", "13%"],
          ["Prince Edward Island", "15% HST", "Inside the HST", "15%"],
          ["Quebec", "5% GST", "9.975% QST", "14.975%"],
          ["Saskatchewan", "5% GST", "6% PST", "11%"],
          ["Yukon", "5% GST", "None", "5%"],
        ],
      },
    },
    {
      heading: "Adding and removing the tax",
      paragraphs: [
        "A $200 item in Ontario carries 13% HST, which is $26, so the customer pays $226. To go back from $226, divide by 1.13. Taking 13% off $226 would give $196.62, which is wrong.",
        "With two taxes, each is worked out on the price before tax. In Quebec, $200 gets $10 of GST and $19.95 of QST, for $229.95 in all. You don't charge QST on top of the GST.",
      ],
      formula: [
        "Price with tax = price × (1 + total rate)",
        "Price before tax = price with tax ÷ (1 + total rate)",
      ],
    },
    {
      heading: "Use the customer's province, not yours",
      paragraphs: [
        "The rate generally depends on where the customer receives the goods or service. A seller in Calgary who ships to Toronto charges 13% HST, not Alberta's 5%. Some services have their own rules, so check if yours isn't clear-cut.",
        "Provincial taxes don't cover the same things as the GST. Many services carry GST but no PST, and the exceptions differ between provinces. That is why the tool has a box to leave the provincial part out.",
      ],
    },
    {
      heading: "Do you need to register?",
      paragraphs: [
        "Most businesses can skip GST/HST registration while their taxable sales stay at $30,000 or less over four calendar quarters in a row. Go past that in a single quarter and you have to charge tax from the sale that took you over.",
        "GST/HST registration covers the federal side and the HST provinces. British Columbia, Saskatchewan, Manitoba and Quebec run their own tax, with separate registration and rules for sellers from outside.",
      ],
    },
  ],
  useCases: [
    "Online sellers shipping to several provinces.",
    "Freelancers adding the right tax to an invoice.",
    "Shoppers checking what an item will cost at the till.",
    "Bookkeepers splitting a receipt into GST and PST.",
    "Foreign businesses quoting a price to a Canadian customer.",
  ],
  faq: [
    {
      question: "Which provinces charge HST?",
      answer:
        "Ontario at 13%, Nova Scotia at 14%, and New Brunswick, Newfoundland and Labrador and Prince Edward Island at 15%. The GST is already inside those rates.",
    },
    {
      question: "How do I take HST out of a total?",
      answer:
        "Divide by 1 plus the rate. In Ontario that is the total divided by 1.13. Choose Remove tax and the province, and the tool does it.",
    },
    {
      question: "Is QST charged on top of GST?",
      answer:
        "No. Revenu Québec works out the 9.975% on the price before GST. Both taxes use the same starting price.",
    },
    {
      question: "Do I charge PST to a customer in another province?",
      answer:
        "It depends on that province's rules and how much you sell there. Some ask sellers from outside to register once they pass a limit. Check with the province before you start charging.",
    },
    {
      question: "Are groceries taxed?",
      answer:
        "Basic groceries carry 0% GST/HST. Snacks, soft drinks, alcohol and restaurant meals are normally taxed.",
    },
    {
      question: "What happens to a sale in US dollars?",
      answer:
        "The rates are the same. Work out the tax in the currency of the sale, then convert it to Canadian dollars for your return.",
    },
  ],
});
