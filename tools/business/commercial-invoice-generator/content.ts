import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Press Start my commercial invoice and fill in the sender and the receiver, each with a phone number.",
    "Set the two countries, the reason for sending and the delivery terms.",
    "Describe each kind of goods: what it is, what it is made of, where it was made and what one piece is worth.",
    "Add the number of packages, the gross weight and the freight charge.",
    "Read the list of gaps next to the preview, then print the invoice, sign it and put it with the parcel.",
  ],
  sections: [
    {
      heading: "What customs does with this paper",
      paragraphs: [
        "When goods cross a border, an officer has to decide three things without opening the box: what is inside, how much duty is due and if the goods may come in at all. The commercial invoice answers those questions. A parcel with a poor one waits until somebody phones you.",
        "There is no single form for the whole world. The US government's trade office says that most countries accept the exporter's own version as long as the details are there. A few countries want their own form, so ask your courier about places you haven't shipped to before.",
      ],
    },
    {
      heading: "Describe goods so that nobody has to ask",
      paragraphs: [
        "The description causes more trouble than any other field. “Parts”, “samples” and “gift” say nothing. Write what the thing is, its material and its use. This page warns you when a description is too vague.",
      ],
      table: {
        caption: "Descriptions that get stuck, and better ones",
        head: ["Too vague", "Clear"],
        rows: [
          ["Clothes", "Women's T-shirts, 100% cotton, knitted"],
          ["Parts", "Steel brake discs for passenger cars"],
          ["Gift", "Wooden toy train, painted, for children over 3"],
          ["Samples", "Ceramic floor tiles, glazed, 10 × 10 cm"],
        ],
      },
    },
    {
      heading: "HS code, origin and value",
      paragraphs: [
        "The HS code is a number for each kind of product. Its first six digits are the same in nearly every country, and the rest belongs to one country's own list. Search for it on the website of the customs office. A right code gives the right duty rate.",
        "Origin means where the goods were made, not where you ship them from. A towel woven in Portugal and posted from Oregon is still Portuguese. Origin decides on extra tariffs and on lower rates under trade agreements.",
        "The value is what the buyer pays, or what the goods would cost if you sold them. Gifts, samples and free replacements have a value too. Couriers warn that customs may set one for you if yours is zero or doesn't look right.",
      ],
    },
    {
      heading: "Who pays the duty: Incoterms",
      paragraphs: [
        "The three letters say where your part ends. With DAP you bring the goods to the place named and the receiver pays duty and import tax. With DDP you pay those as well. Under EXW the buyer collects from you. Always add the place, such as DAP Berlin, because the letters mean little without it.",
        "In the example, 48 mugs and 30 towels are worth $966. Freight of $118 and insurance of $12 bring the total to $1,096. The UK and the EU work out duty on a value that includes freight, while the US doesn't. The [landed cost calculator](/tools/landed-cost-calculator) shows what the receiver will pay in the end.",
      ],
    },
  ],
  useCases: [
    "Online sellers sending orders to customers abroad.",
    "Makers who ship samples to a buyer or a trade fair.",
    "Companies returning goods for repair without paying duty twice.",
    "Families sending a parcel by courier to another country.",
  ],
  faq: [
    {
      question:
        "What is the difference between a commercial invoice and a normal invoice?",
      answer:
        "A normal invoice asks for payment. A commercial invoice travels with the goods and tells customs what they are, where they were made and what they are worth. For a sale, both should show the same number and amounts.",
    },
    {
      question: "Do I need one for a gift or a free sample?",
      answer:
        "By courier, usually yes. Choose Gift or Sample as the reason and give a real value. A gift isn't always free of duty, because each country has its own limit.",
    },
    {
      question: "How many copies should I print?",
      answer:
        "Ask your courier. Many want two or three signed copies in a pouch on the box, while others take the invoice online and need no paper.",
    },
    {
      question: "Do I need a commercial invoice within the European Union?",
      answer:
        "No, not for goods that move freely between member states, because there is no customs check. You need one for Norway, Switzerland, the UK and every other country outside the EU.",
    },
    {
      question: "What is an EORI number?",
      answer:
        "It is the number that customs in the UK and the EU use for a business that imports or exports. You get it from your own customs office. Private people sending a parcel normally don't need one.",
    },
    {
      question: "Are the details in my invoice uploaded?",
      answer:
        "No. The page and the PDF are made in your browser, so prices and customer addresses stay with you.",
    },
  ],
});
