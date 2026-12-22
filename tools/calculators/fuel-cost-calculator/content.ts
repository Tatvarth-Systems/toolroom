import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose how your vehicle's mileage is given, such as km per litre or miles per gallon.",
    "Enter the mileage, the distance one way and today's fuel price.",
    "Add tolls and parking, and the number of people sharing the cost.",
    "For a daily drive, set the number of trips, such as 22 for a month at the office.",
    "Read the total, the cost per kilometre and each person's share.",
  ],
  sections: [
    {
      heading: "The sum behind it",
      paragraphs: [
        "Divide the distance by the mileage to get the fuel, then multiply by the price. A place 150 km away is 300 km there and back. At 18 km per litre that takes 16.67 litres. At ₹100 a litre the fuel costs ₹1,666.67. With ₹300 of tolls and parking it comes to ₹1,966.67, or ₹655.56 each for three people.",
      ],
      formula: [
        "Fuel = Distance ÷ Mileage",
        "Cost = Fuel × Price + Tolls and parking",
      ],
    },
    {
      heading: "Use your real mileage",
      paragraphs: [
        "The figure in the brochure comes from a test, and most cars do worse on real roads. To find yours, fill the tank and note the odometer. Drive as usual, fill up again, then divide the kilometres covered by the litres it took. Do it two or three times and take the average. City traffic, air conditioning, soft tyres and a loaded roof all bring it down.",
      ],
    },
    {
      heading: "What a daily commute costs",
      paragraphs: [
        "Small differences add up over a month. For an office 20 km away and 22 working days, you drive 880 km a month.",
      ],
      table: {
        caption: "Monthly fuel for 880 km at ₹100 a litre",
        head: ["Mileage", "Cost a month"],
        rows: [
          ["12 km per litre", "₹7,333"],
          ["15 km per litre", "₹5,867"],
          ["18 km per litre", "₹4,889"],
          ["22 km per litre", "₹4,000"],
        ],
      },
    },
    {
      heading: "CNG and electric vehicles",
      paragraphs: [
        "CNG is sold by the kilogram and electricity by the unit, so mileage is given in km per kg or km per kWh. The sum is the same. Over that 880 km commute, a CNG car doing 22 km per kg at ₹80 a kg costs ₹3,200. An electric car doing 7 km per kWh costs ₹1,006 when charged at home for ₹8 a unit. Public fast chargers cost more, and some energy is lost while charging, so allow about 10% extra.",
      ],
    },
    {
      heading: "Fuel isn't the whole cost",
      paragraphs: [
        "Tyres, servicing, insurance and the fall in the car's value often cost as much as the fuel. For a fair comparison with a train ticket, fuel and tolls are enough, since you own the car either way. If you are charging a client, use a full rate per kilometre. To change a mileage figure from one unit to another, use the [fuel economy converter](/tools/fuel-economy-converter).",
      ],
    },
  ],
  useCases: [
    "Budgeting for a road trip.",
    "Splitting petrol fairly between passengers.",
    "Comparing the monthly cost of two cars.",
    "Checking if driving is cheaper than the train.",
  ],
  faq: [
    {
      question: "How do I calculate petrol cost for a trip?",
      answer:
        "Divide the total kilometres by your mileage, then multiply by the price per litre. 300 km at 18 km per litre and ₹100 is about ₹1,667.",
    },
    {
      question: "How do I work out cost per km?",
      answer:
        "Divide the fuel price by the mileage. At ₹100 a litre and 18 km per litre, each kilometre costs ₹5.56 in fuel.",
    },
    {
      question: "Does it know today's petrol price?",
      answer:
        "No. Prices differ by city and change often, so type the price where you fill up.",
    },
    {
      question: "Which gallon should I choose?",
      answer:
        "The one your car's figure uses. A UK gallon is 4.546 litres and a US gallon 3.785, so the same car shows a higher mpg in the UK. With UK mpg you enter the price per litre, as pumps there show it.",
    },
    {
      question: "How should we split fuel if the driver owns the car?",
      answer:
        "Many groups split the fuel between everyone, driver included. Others leave the driver out, to make up for wear on the car. Just change the number of people.",
    },
  ],
});
