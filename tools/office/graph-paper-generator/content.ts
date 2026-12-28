import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the kind of paper, such as squares, dots or isometric.",
    "Set the size in millimetres.",
    "Pick the paper, the margin, the color and how strong the lines are.",
    "Print it with a scale of 100%.",
    "Measure the line at the foot. If it is 5 cm long, the size is right.",
  ],
  sections: [
    {
      heading: "Which paper for which job?",
      paragraphs: [
        "The right grid saves work. A few kinds are hard to buy in a shop, such as isometric or half logarithmic paper, but print just as easily.",
      ],
      table: {
        caption: "Kinds of paper and what they are for",
        head: ["Paper", "Usual size", "For"],
        rows: [
          ["Squares", "5 mm", "Maths, sketches, floor plans"],
          ["Millimetre", "1 mm", "Graphs in physics and chemistry"],
          ["Dots", "5 mm", "Notes, journals, wireframes"],
          ["Isometric", "5 mm", "Drawing objects in 3D, piping"],
          ["Hexagons", "6 mm", "Organic chemistry, game maps"],
          ["Circles", "10 mm", "Polar graphs, compass bearings"],
          [
            "Half logarithmic",
            "5 mm across",
            "Growth, decay, frequency response",
          ],
          ["Cornell notes", "8 mm lines", "Lectures and revision"],
        ],
      },
    },
    {
      heading: "Getting the exact size",
      paragraphs: [
        "Printers like to shrink pages a little to leave a white edge. In the print window, set the scale to 100% or Actual size, not Fit to page. Then check the line at the foot with a ruler. If it measures 4.8 cm, the scale was still 96%.",
        "Most office printers can't print the outer 4 to 5 mm of a page. A margin of 10 mm is safe with all of them.",
      ],
      formula: ["Scale of your print = measured length ÷ 5 cm"],
    },
    {
      heading: "How many squares are on a page",
      paragraphs: [
        "Only whole squares are drawn, in the middle of the page. A4 with a margin of 10 mm and squares of 5 mm has 38 squares across and 55 down, 2,090 in all. Millimetre paper of the same size is cut to full centimetres: 19 cm by 27 cm.",
        "For a floor plan, let one square of 5 mm stand for 25 cm. That is a scale of 1 to 50, and A4 then holds a flat of about 9.5 by 13.7 metres.",
      ],
    },
    {
      heading: "Reading half logarithmic paper",
      paragraphs: [
        "Across, all steps are equal. Upwards, the distance from 1 to 2 is as large as from 2 to 4 or from 5 to 10. A value that doubles again and again becomes a straight line. That is why this paper is used for bacteria, for interest over many years and for the discharge of a capacitor.",
        "The numbers at the left start again at 1 for each power of ten. Write your own values next to them, such as 1, 10 and 100.",
      ],
    },
  ],
  useCases: [
    "Students who need millimetre paper the night before a lab report.",
    "Teachers who print handwriting lines in the size a class needs.",
    "Designers who sketch screens on a dot grid.",
    "Drawing a room to scale before buying furniture.",
  ],
  faq: [
    {
      question: "Can I save the paper as a PDF?",
      answer:
        "Yes. Press Print or save PDF and choose Save as PDF. The lines stay lines, so the file is small and sharp at any size.",
    },
    {
      question: "Which color should I print?",
      answer:
        "Light blue or gray in fine lines stays in the background, and your pencil stands out. Black works better if you want to photocopy the page.",
    },
    {
      question: "Can I print it on both sides?",
      answer:
        "Yes, if your printer does that. Set the number of copies to two and switch on printing on both sides.",
    },
    {
      question: "Is there paper in inches?",
      answer:
        "Sizes are in millimetres. For squares of a quarter inch type 6.35, and choose US Letter as the paper.",
    },
    {
      question: "Can I use it for a book or a workbook?",
      answer:
        "Yes. The sheets are free for private use, for school and for sale, and there is no mark on them.",
    },
  ],
});
