import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "To see running costs, enter your price per unit, then each appliance with its power and hours.",
    "To check a bill, switch to My monthly bill and enter the units used.",
    "Copy the slab rates from your own bill. Leave the last limit blank.",
    "Choose how your supplier charges slabs, then add the fixed charge and duty.",
    "Read the total and where the money goes.",
  ],
  sections: [
    {
      heading: "What a unit is",
      paragraphs: [
        "One unit is one kilowatt-hour: 1,000 watts running for one hour. A 1,500 watt air conditioner used 6 hours a day takes 9 units a day, or 270 a month. At ₹8 a unit that is ₹2,160. Eight 9 watt LED bulbs for the same hours take only 13 units.",
        "The power is printed on a label on the appliance. If it shows only amps, multiply by the voltage, which is about 230 in India.",
      ],
      formula: ["Units = Watts × Hours × Days ÷ 1,000"],
      table: {
        caption: "Typical use in a 30-day month",
        head: ["Appliance", "Power and use", "Units"],
        rows: [
          ["Air conditioner, 1.5 ton", "1,500 W, 6 hours a day", "270"],
          ["3 ordinary ceiling fans", "75 W each, 14 hours a day", "94.5"],
          ["3 BLDC ceiling fans", "28 W each, 14 hours a day", "35.3"],
          ["Water heater", "2,000 W, 30 minutes a day", "30"],
          ["Television", "100 W, 5 hours a day", "15"],
          ["Iron", "1,200 W, 15 minutes a day", "9"],
          ["Wi-Fi router", "10 W, all day", "7.2"],
        ],
      },
    },
    {
      heading: "How slab rates work",
      paragraphs: [
        "In most places the first units are cheap and later ones cost more. Suppose the first 100 units cost ₹4, the next 200 cost ₹6 and the rest ₹8. For 260 units you pay ₹400 for the first 100 and ₹960 for the other 160, so ₹1,360 before other charges. Crossing into a higher slab doesn't raise the price of the units before it.",
      ],
    },
    {
      heading: "When crossing a slab costs a lot",
      paragraphs: [
        "Some tariffs work differently past a certain point, and charge every unit at the rate of the slab you reach. Kerala does this for homes that use more than 250 units a month. With the sample rates above and that method, 300 units cost ₹1,800 but 301 units cost ₹2,408. If your tariff works this way, choose All units at the top rate, and keep an eye on the meter near the limit.",
      ],
    },
    {
      heading: "Which rate to use for one appliance",
      paragraphs: [
        "To see what an extra hour of cooling costs, use the rate of the highest slab you reach, because that is what the extra units are charged at. The average rate on your bill often makes savings look smaller than they are. The bill option shows it as the rate for one more unit.",
      ],
    },
    {
      heading: "Why the estimate can differ",
      paragraphs: [
        "A fridge and an inverter air conditioner switch on and off or slow down, so they use less than their label suggests. For these, use the yearly units printed on the energy label. Bills may also cover more or fewer than 30 days, and many add fuel charges, meter rent and duty. Rates change most years, so copy them from a recent bill.",
      ],
    },
  ],
  useCases: [
    "Finding out which appliance pushes up the bill.",
    "Checking if a new BLDC fan or inverter AC will pay for itself.",
    "Verifying a bill that looks too high.",
    "Dividing a shared electricity bill with a tenant.",
  ],
  faq: [
    {
      question: "How much does a 1.5 ton AC cost to run?",
      answer:
        "At about 1,500 watts for 6 hours a day, it uses 270 units a month. At ₹8 a unit that is ₹2,160. An inverter AC often uses less.",
    },
    {
      question: "How do I convert watts to units?",
      answer:
        "Multiply watts by hours and divide by 1,000. A 2,000 watt heater for half an hour uses 1 unit.",
    },
    {
      question: "Does it have my state's tariff?",
      answer:
        "No. Tariffs change often and differ by state, supplier and type of connection. Enter the rates from your own bill.",
    },
    {
      question: "How many units does a ceiling fan use?",
      answer:
        "An ordinary 75 watt fan used 14 hours a day takes about 31.5 units a month. A 28 watt BLDC fan takes about 11.8.",
    },
    {
      question: "Do appliances on standby use power?",
      answer:
        "A little. 10 watts left on all day adds up to 7.2 units a month.",
    },
  ],
});
