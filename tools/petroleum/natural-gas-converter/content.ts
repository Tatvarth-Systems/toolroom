import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Convert or Check a bill.",
    "Enter the amount and its unit, or the SCM from the bill.",
    "Enter the gross calorific value from the bill or the gas report.",
    "For a bill, choose what the price is for: gross MMBtu, net MMBtu or SCM.",
    "Read all units, or compare the total with your bill.",
  ],
  sections: [
    {
      heading: "The meter counts SCM, the price is per MMBtu",
      paragraphs: [
        "A factory owner rings the gas marketing officer. The meter shows 12,500 SCM, the contract says ₹1,150 per MMBtu, and the bill doesn't look right. Volume and heat are joined by one number, the calorific value, and it is on the bill or in the gas report of the fortnight.",
        "At 10,000 kcal per SCM, 12,500 SCM are 496.03 MMBtu. At ₹1,150 and with 10% tax, the bill comes to ₹6,27,480. Read the same price as one for net heat, and it is ₹5,64,732. That is why the word gross or net in the contract is worth more than the second decimal.",
      ],
    },
    {
      heading: "How the units fit together",
      paragraphs: [
        "One MMBtu is taken as 252,000 kcal, as India's gas trade does. PPAC, the planning cell of the petroleum ministry, prints 25.2 SCM to the MMBtu for gas of 10,000 kcal. Your gas is likely to be a little poorer or richer, so use its own value.",
      ],
      formula: [
        "MMBtu = SCM × Calorific value ÷ 252,000",
        "Net calorific value = 0.9 × Gross (PPAC's share for natural gas)",
      ],
      table: {
        caption: "SCM in one MMBtu",
        head: ["Gross calorific value", "By gross heat", "By net heat"],
        rows: [
          ["8,500 kcal/SCM", "29.65", "32.94"],
          ["9,000 kcal/SCM", "28.00", "31.11"],
          ["9,500 kcal/SCM", "26.53", "29.47"],
          ["10,000 kcal/SCM", "25.20", "28.00"],
          ["10,500 kcal/SCM", "24.00", "26.67"],
        ],
      },
    },
    {
      heading: "Gross and net",
      paragraphs: [
        "Burning gas makes water vapour. Gross heat counts what the vapour would give back if it turned to water, net heat leaves it out. Most boilers lose it up the chimney. Pipeline tariffs and gas prices in India are normally set on gross heat, while some city gas bills convert with the net value. Neither is wrong, but price and quantity must be on the same side.",
        "If a quote looks 10% cheaper than another, check this first.",
      ],
    },
    {
      heading: "Kilograms, LNG and big numbers",
      paragraphs: [
        "CNG is sold by weight. PPAC takes 1,325 SCM for a tonne of LNG, so one SCM weighs about 0.755 kg. Gas with more ethane and propane is heavier, and you can change the figure. In news and plans you meet MMSCMD, a million SCM a day. One million tonnes of LNG a year is about 3.6 of them.",
        "SCM means a cubic metre at 15°C and normal air pressure. A European normal cubic metre is counted at 0°C and holds about 5.5% more gas. The volume on a plain meter before correction for pressure is something else again. For gas in a line, see the [pipeline volume calculator](/tools/pipeline-volume-calculator).",
      ],
    },
  ],
  useCases: [
    "Gas marketing officers who explain a bill.",
    "Factory accountants who check PNG invoices each fortnight.",
    "Planners who move between MMSCMD and million tonnes a year.",
    "Students who learn what a calorific value does.",
  ],
  faq: [
    {
      question: "How many SCM are in one MMBtu?",
      answer:
        "25.2 for gas of 10,000 kcal per SCM. In general, divide 252,000 by the calorific value. Gas of 9,300 kcal gives 27.1.",
    },
    {
      question: "How many SCM is 1 kg of CNG?",
      answer:
        "About 1.32, if one SCM weighs 0.755 kg. It depends on the mix of the gas. Your city gas company can tell you the density it uses.",
    },
    {
      question: "Where do I find the calorific value?",
      answer:
        "On the bill or in the joint ticket or gas analysis that comes with it. It changes from fortnight to fortnight. Use the average for the billing period.",
    },
    {
      question: "Why is my result a few rupees off?",
      answer:
        "The bill may use a calorific value with more decimals, or round the MMBtu. The page treats a gap of up to 0.1% as equal.",
    },
    {
      question: "Which tax do I enter?",
      answer:
        "The VAT or sales tax of your state, as natural gas is outside GST. The rates differ widely between states, so the page doesn't fill in one for you. The 10% is only an example.",
    },
  ],
});
