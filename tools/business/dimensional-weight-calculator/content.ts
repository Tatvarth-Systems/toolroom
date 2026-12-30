import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose inches and pounds, or centimeters and kilograms.",
    "Pick your carrier. If your contract has another divisor, choose My own divisor.",
    "Measure the packed box on the outside, at its widest points.",
    "Type the weight on the scale and the number of parcels.",
    "Read the charged weight, then compare the carriers in the table.",
  ],
  sections: [
    {
      heading: "Why a light box can cost so much",
      paragraphs: [
        "A van fills up long before it gets too heavy. So carriers look at two numbers: what your parcel weighs, and what a parcel of that size ought to weigh. They charge for the higher one. The second number is called dimensional weight, or volumetric weight outside the US.",
        "Take a box of 18 × 14 × 12 inches with 9 pounds inside. Its volume is 3,024 cubic inches. Divided by 139 that is 21.76, so UPS charges it as 22 pounds. You pay for 13 pounds of air.",
      ],
      formula: [
        "Pounds = Length × Width × Height in inches ÷ 139",
        "Kilograms = Length × Width × Height in cm ÷ 5,000",
        "Charged weight = the higher of dimensional and actual weight",
      ],
    },
    {
      heading: "The divisor of each carrier",
      paragraphs: [
        "The divisor says how many cubic inches count as one pound. A lower divisor makes your box “heavier”. These are the figures for normal accounts. Large shippers often get a better one in their contract.",
      ],
      table: {
        caption: "Divisors, checked in December 2026",
        head: ["Carrier", "Inches, pounds", "cm, kg"],
        rows: [
          ["UPS, account rates", "139", "5,000"],
          ["UPS, retail counter in the US", "166", "–"],
          ["FedEx", "139", "5,000"],
          ["DHL Express", "139", "5,000"],
          ["USPS, over 1 cubic foot", "139", "–"],
          ["Air freight", "166", "6,000"],
        ],
      },
    },
    {
      heading: "What changed at USPS in July 2026",
      paragraphs: [
        "Until then the Postal Service used 166, so bulky parcels were cheaper there. On 12 July 2026 it moved to 139 and began to round every side up to a whole inch. Many older pages and calculators still show 166.",
        "Two things still help. USPS ignores the size of a parcel up to 1,728 cubic inches, which is one cubic foot. A 12 × 10 × 8 box with 3 pounds is charged as 3 pounds at USPS and as 7 at UPS. And the size never counts for more than 70 pounds.",
      ],
    },
    {
      heading: "Rounding makes a difference",
      paragraphs: [
        "UPS, FedEx and USPS round each side up before they multiply. A light cube of exactly 12 inches is charged as 13 pounds by UPS. One of 12.2 inches is measured as 13 × 13 × 13 and charged as 16, and at USPS it loses the free cubic foot too. A box that is a quarter inch smaller can save money on every order.",
        "The result is rounded up as well, to a whole pound, or usually to half a kilogram. The page shows each step. Real bills can add extra charges for long, heavy or oddly shaped parcels, and those aren't part of this sum.",
      ],
    },
  ],
  useCases: [
    "Choosing between two box sizes for a product you ship often.",
    "Setting shipping prices in an online shop that cover the real cost.",
    "Checking a carrier's bill that looks too high.",
    "Comparing courier and air freight for a bulky order.",
  ],
  faq: [
    {
      question: "Is dimensional weight the same as volumetric weight?",
      answer:
        "Yes. US carriers say dimensional weight or DIM weight. DHL and most carriers in Europe and Asia say volumetric weight.",
    },
    {
      question: "Do I measure the product or the box?",
      answer:
        "The box, on the outside, when it is packed and closed. Include any bulge, because the carrier's scanner sees it too.",
    },
    {
      question: "How can I lower the charged weight?",
      answer:
        "Use a box that fits. Soft goods can go in a mailer bag, and some products can be packed flat. Two small parcels are sometimes cheaper than one large box, but not always, so try both here.",
    },
    {
      question: "Why does my carrier use 6,000 and not 5,000?",
      answer:
        "Air freight forwarders and some local couriers use 6,000, which is kinder to bulky goods. Choose My own divisor and type the number from your price list.",
    },
    {
      question: "Does the tool show shipping prices?",
      answer:
        "No. Prices depend on your contract, the distance and the week. With the charged weight you can look up the right row in the carrier's price list.",
    },
  ],
});
