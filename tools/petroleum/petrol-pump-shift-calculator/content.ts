import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Enter the price of each product.",
    "Enter opening and closing reading for every nozzle, and litres used for testing.",
    "If the price changed during the shift, tick the box and add the reading at that moment.",
    "Enter the cash, UPI, cards, credit sales and what was paid out.",
    "See if the shift is short or over, and copy the summary.",
  ],
  sections: [
    {
      heading: "Ten minutes before the next shift",
      paragraphs: [
        "The new team is already at the pumps, the cash is counted, and two nozzles don't add up. With a calculator and a pencil, one wrong key costs another round. Here you type the readings once. Litres, amounts and the difference appear at once, and a reading that can't be right is marked.",
        "Take two nozzles. Petrol runs from 145,230.4 to 146,105.7 and diesel from 88,412.1 to 90,231.6, with 5 litres of testing on each. At ₹100 and ₹90 a litre, the shift has sold 870.30 and 1,814.50 litres for ₹2,50,335. If ₹2,50,320 are accounted for, ₹15 are short.",
      ],
    },
    {
      heading: "How the sum works",
      paragraphs: [
        "The meter counts every litre that passes, also the five litres that are drawn for the daily check and poured back. They weren't sold, so they come off. The guidelines of the oil companies ask that all nozzles are tested each day before sales begin and that the litres are entered in the stock register.",
      ],
      formula: [
        "Sold = Closing − Opening − Testing",
        "Amount = Sold × Price",
        "Difference = Cash + UPI + Cards + Credit + Paid out − Amount",
      ],
    },
    {
      heading: "When the price changes in the shift",
      paragraphs: [
        "Prices in India change at 6 in the morning, and many night shifts end later. Note the reading of every nozzle at six o'clock. The page then takes the litres up to that reading at the old price and the rest at the new one. Testing comes off the first part, as it is usually done before sales start.",
        "Example: a nozzle opens at 1,000, stands at 1,205 at the change and closes at 1,505, with 5 litres of testing. That makes 200 litres at ₹100 and 300 at ₹102, or ₹50,600. At one price for all, the shift would be ₹600 off.",
      ],
      table: {
        caption: "One nozzle with a price change",
        head: ["Part", "Litres", "Price", "Amount"],
        rows: [
          ["Up to the change", "200", "₹100", "₹20,000"],
          ["After the change", "300", "₹102", "₹30,600"],
        ],
      },
    },
    {
      heading: "Finding a difference",
      paragraphs: [
        "Look at the size first. A round sum, such as ₹500, is often a note or a credit slip. A difference that fits a few litres points to testing or a misread digit. If it equals a UPI payment, it may have come in just before or after the shift. Compare the time on the bank's report with the handover.",
        "Small coins add up too, since customers round off. If one shift is short again and again, look at the nozzle as well as at the people: the five litre measure shows whether it gives too much. For the fuel itself, use the [stock variation calculator](/tools/petrol-pump-stock-variation-calculator) once the shifts are added up.",
      ],
    },
  ],
  useCases: [
    "Shift managers who close the sheet at handover.",
    "Dealers who check the day from home.",
    "New staff who learn how the readings become money.",
    "Accountants who look for one wrong shift in a month.",
  ],
  faq: [
    {
      question: "Which reading do I use, litres or rupees?",
      answer:
        "The totaliser for litres. Many dispensers also show a total in rupees, which you can compare with the amount here. Don't use the display of the last sale.",
    },
    {
      question: "Where do I enter oil and other goods?",
      answer:
        "The page covers fuel only. Take the money for lubricants, air or other goods out of the cash before you enter it, or the shift will show too much.",
    },
    {
      question: "What counts as paid out?",
      answer:
        "Money that left the cash box during the shift, such as for tea, cleaning or change handed to the next team. It was collected, so it counts as accounted for.",
    },
    {
      question: "Is the sheet saved for tomorrow?",
      answer:
        "No. The page forgets everything when it is closed. Copy the summary into your register or a message. Tomorrow's opening readings are today's closing readings.",
    },
    {
      question: "Must I enter the names of the staff?",
      answer:
        "No, and there is no field for them. Nozzles are simply numbered. How a shortage is settled with staff is a matter for you and the labour rules.",
    },
  ],
});
