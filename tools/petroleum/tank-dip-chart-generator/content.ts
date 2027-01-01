import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the shape of the tank.",
    "Enter the inside dimensions in cm, and the kind of ends for a lying tank.",
    "Choose how fine the chart should be.",
    "Enter a dip to see the litres and the room for a delivery.",
    "Print the chart on A4 or save it as CSV.",
  ],
  sections: [
    {
      heading: "The stick says 85 cm. How much is that?",
      paragraphs: [
        "Behind the factory stands a diesel tank for the generators. There is a dip stick, but the chart that came with the tank is lost. The next lorry is ordered by feel, and sooner or later it doesn't fit. Measure the tank once, print a chart, and hang it beside the stick.",
        "For a lying tank, the litres can't be guessed from the height. The first and last centimetres hold far less than those in the middle. In a tank 2.1 m wide and 5.8 m long, the centimetre at a dip of 5 cm holds about 39 litres, and the one at half height about 122.",
      ],
    },
    {
      heading: "Chart of a 20 KL tank",
      paragraphs: [
        "This is a common size under petrol pumps, 2.10 m wide and 5.80 m long, with flat ends. Your tank may differ by a few centimetres, and that matters: enter your own dimensions for a chart you can use.",
      ],
      table: {
        caption: "Lying tank, 210 cm × 580 cm, flat ends",
        head: ["Dip, cm", "Litres", "Share of the tank"],
        rows: [
          ["15", "637", "3.2%"],
          ["30", "1,760", "8.8%"],
          ["45", "3,156", "15.7%"],
          ["60", "4,736", "23.6%"],
          ["75", "6,441", "32.1%"],
          ["90", "8,224", "40.9%"],
          ["105", "10,044", "50.0%"],
          ["120", "11,865", "59.1%"],
          ["135", "13,648", "67.9%"],
          ["150", "15,353", "76.4%"],
          ["165", "16,933", "84.3%"],
          ["180", "18,329", "91.2%"],
          ["195", "19,452", "96.8%"],
          ["210", "20,089", "100.0%"],
        ],
      },
    },
    {
      heading: "Measuring the tank",
      paragraphs: [
        "Use inside dimensions. From outside, take off twice the thickness of the steel. For a lying tank, measure the straight part without the ends, and then choose the ends: flat, dished, elliptical or round. If you don't know, look at the drawing or the plate of the maker.",
        "The chart assumes a level tank, a perfect shape and nothing inside. Real tanks lie with a slight slope so that water collects at one end, they sag, and they hold pipes. So check one or two points with a delivery of known quantity, and correct the length until they fit.",
      ],
    },
    {
      heading: "What the chart is not",
      paragraphs: [
        "It doesn't replace a calibration chart. Petrol pumps, depots and anyone who buys, sells or pays tax by the dip need a chart certified by the authority or an approved agency, made by measuring that very tank. The printed sheet says so at the foot.",
        "Fill no tank to the brim, because diesel and petrol grow when they warm. The page takes 97% as the fill level, and you can change it. For litres at 15°C or tonnes, go on to the [tank stock calculator](/tools/tank-stock-calculator).",
      ],
    },
  ],
  useCases: [
    "Factories, hospitals and hotels with diesel for generators.",
    "Farmers and fleet owners with their own tank.",
    "Dealers who want a quick check while the certified chart is being renewed.",
    "Maintenance staff who must order what really fits.",
  ],
  faq: [
    {
      question: "Is there a chart for tanks with a slope?",
      answer:
        "No. A slope changes the litres by where the stick stands. For small slopes, dip in the middle of the length, where the error is smallest.",
    },
    {
      question: "Can I get a chart in millimetres?",
      answer:
        "Yes. Choose 1 mm or 5 mm as the step. A chart in millimetres for a tank of 2.1 m has 2,101 lines, which fills about eleven printed pages, so the CSV may suit you better.",
    },
    {
      question: "What are dished ends?",
      answer:
        "Shallow domes, common on pressed tank heads. The page takes the common shape with a crown as wide as the tank and a small knuckle, which holds 0.081 times the diameter cubed. Elliptical ends are deeper, a quarter of the diameter.",
    },
    {
      question: "How do I convert the stick to litres directly?",
      answer:
        "Print the chart with steps of 1 or 5 cm and copy the litres onto the stick with paint or engraving. Mark the fill level in red.",
    },
    {
      question: "Does the page need internet to work?",
      answer:
        "Only to open. After that, the chart is calculated and drawn on your device, and nothing about your tank is sent.",
    },
  ],
});
