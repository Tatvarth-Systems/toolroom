import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose a wording, such as course completed or taking part, and change it as you like.",
    "Paste the names from Excel, or write one on each line.",
    "Pick a design, your color and a logo.",
    "Add up to three people who sign.",
    "Go through the preview, then save one PDF for printing or a file for each person.",
  ],
  sections: [
    {
      heading: "One list, many certificates",
      paragraphs: [
        "The headings of your list become fields. If there is a column called Course, write {{Course}} in the text and everybody gets their own. {{Date|date}} turns 05/01/2027 into 5 January 2027. A plain list of names works without any heading.",
        "Long names get smaller until they fit on the line. Look at the longest name in your list before you save, and check the spelling with the people themselves. A certificate with a wrong name has to be made again.",
      ],
    },
    {
      heading: "What belongs on a certificate",
      paragraphs: [
        "Six details make a certificate useful to someone who sees it years later. The number is the one that gets forgotten, and it is the only way to look up a certificate when an employer calls.",
      ],
      table: {
        caption: "Parts of a certificate",
        head: ["Part", "Example"],
        rows: [
          ["Who gives it", "Example Training Institute"],
          ["What for", "Certificate of Completion"],
          ["Who receives it", "Full name as on the ID"],
          ["The course or event", "Food Safety Basics, 16 hours"],
          ["Date", "5 January 2027"],
          ["Signature and number", "Course Leader, No. ETI-2027-001"],
        ],
      },
    },
    {
      heading: "PDF or PNG?",
      paragraphs: [
        "Use the PDF with all certificates for the printer. The pages have the exact size of A4 or US Letter. In the print window choose Actual size, or Fit if your printer leaves a white edge. Paper of 200 to 250 g/m² feels like a real certificate, and most office printers take it through the manual tray.",
        "Use single files to send them by email or WhatsApp. PNG shows up directly in a chat and can be posted on LinkedIn. PDF is better for printing at home.",
      ],
    },
    {
      heading: "Can a certificate be forged?",
      paragraphs: [
        "Anyone can copy a picture, so a printed certificate alone proves little. Keep your list with the numbers, and tell people where they can ask. For important ones, sign the PDF with a digital certificate, or add a page on your website where a number can be checked.",
      ],
    },
  ],
  useCases: [
    "Trainers who hand out certificates at the end of a course.",
    "Schools after a sports day, a quiz or an annual function.",
    "Companies that end an internship programme.",
    "Clubs and charities that thank their volunteers.",
  ],
  faq: [
    {
      question: "Is there a watermark?",
      answer:
        "No, and no account either. The certificates carry your name and logo only.",
    },
    {
      question: "How many can I make at once?",
      answer:
        "Up to 500 in one go. They are drawn one after the other on your device, so a few hundred take some minutes on an older phone and less on a computer.",
    },
    {
      question: "Does it work with Hindi and other scripts?",
      answer:
        "Yes. The certificate is drawn with the fonts of your device, so any script that you can read there also appears on the certificate.",
    },
    {
      question: "Can I use my own background?",
      answer:
        "Not yet. You can change the design, the color, the logo and every text. For a layout of your own, make it in Word and fill it with [mail merge](/tools/mail-merge).",
    },
    {
      question: "Why can't I select the text in the PDF?",
      answer:
        "Each page is a sharp picture. That way names in any script look the same on every device, and the text can't be changed with a few clicks.",
    },
  ],
});
