import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Write your letter in Word and put fields where the text changes, such as {{Name}} and {{Address}}.",
    "Drop the Word file here, or use a template that already has Word's own merge fields.",
    "Paste your list from Excel, with the same names as headings.",
    "Look at the preview for a few people and read the checks.",
    "Save one Word file for each person, or a single file for printing.",
  ],
  sections: [
    {
      heading: "How to write the fields",
      paragraphs: [
        "A field is the heading of a column in double curly brackets. Capitals, spaces and underscores don't matter, so {{First Name}} finds a column called first_name. Format the field in Word the way you want the text to look: a bold field gives a bold name.",
        "After a bar you can say how a value is written. That saves extra columns in Excel.",
      ],
      table: {
        caption: "Fields and what they become",
        head: ["You write", "In the list", "In the letter"],
        rows: [
          ["{{Name}}", "Bilal Khan", "Bilal Khan"],
          ["{{Name|upper}}", "Bilal Khan", "BILAL KHAN"],
          ["{{Salary|rupees}}", "125000", "₹1,25,000"],
          [
            "{{Salary|words}}",
            "125000",
            "Rupees One Lakh Twenty Five Thousand Only",
          ],
          ["{{From|date}}", "01/04/2027", "1 April 2027"],
        ],
      },
    },
    {
      heading: "Separate files or one for the printer?",
      paragraphs: [
        "Separate files are right when every person gets their own by email, or when each letter goes into a different folder. You choose the pattern for the file names, for example {{Number}} {{Name}}, and get everything in one ZIP.",
        "For post, one file is easier: every letter starts on a new page and counts its pages from 1. This isn't possible if the header or footer of your template has fields, because Word shows the same header in the whole file. The page tells you when that is the case.",
      ],
    },
    {
      heading: "Check before you print 200 letters",
      paragraphs: [
        "Most bad mail merges come from the list, not from the letter. An empty cell gives Dear , and nobody notices until the reply comes. The checks name every field without a column and every empty cell with its row.",
        "Look at the shortest and the longest entry in the preview. A long address may push the signature onto a second page. Then open one finished file in Word, because the preview can break lines in other places.",
      ],
    },
    {
      heading: "What stays as it was",
      paragraphs: [
        "Only the fields change. Your fonts, tables, pictures and page numbers are copied from the template untouched. Fields also work in tables, text boxes, headers and footers. Word rules such as IF are left alone, so use the mail merge in Word itself when a letter needs those.",
      ],
    },
  ],
  useCases: [
    "Salary letters and contracts for the whole team.",
    "Fee reminders from a school or a housing society.",
    "Letters to customers when prices or addresses change.",
    "WhatsApp messages with a name and an amount for each person.",
  ],
  faq: [
    {
      question: "Do I need Microsoft Word?",
      answer:
        "Only to write the template, and LibreOffice or Google Docs can do that too if you save as .docx. The merge itself runs in your browser.",
    },
    {
      question: "Is my list of people uploaded?",
      answer:
        "No. The template and the list are read on your device, and the letters are made there. Once you have opened your files and seen a preview, you can even switch off your internet connection.",
    },
    {
      question: "Can I get PDF files?",
      answer:
        "The result is Word files, so you can still change a letter. For a PDF, open one with [Word to PDF](/tools/word-to-pdf), or save the file for printing as PDF in Word.",
    },
    {
      question: "Can it send the emails for me?",
      answer:
        "No, nothing is sent from here. Choose Message to write the text for every person, then copy it or save all of them as a CSV that your mail program can import.",
    },
    {
      question: "How many rows can I use?",
      answer:
        "Up to 1,000 in one go. Large pictures in the template make every file larger, so shrink them first if the ZIP gets too big.",
    },
  ],
});
