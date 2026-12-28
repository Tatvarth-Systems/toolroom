import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Clear all fields, or change the example line by line to your own.",
    "Add your jobs with the newest first, and write one result on each line.",
    "Fill in education, skills and languages. Tick Education first if this is your first job.",
    "Read the checks and the number of pages.",
    "Save it as PDF to send, and as Word to change later.",
  ],
  sections: [
    {
      heading: "Points that say something",
      paragraphs: [
        "A recruiter reads the first page in well under a minute. Points that begin with what you did, and carry a number, stay in the mind. Take the figures from your own work: how many a day, how much faster, how many people.",
        "You don't need secret company figures for this. A count such as 60 vouchers a day is harmless and still shows how much you handle.",
      ],
      table: {
        caption: "The same work, written twice",
        head: ["Vague", "Better"],
        rows: [
          [
            "Responsible for invoices",
            "Matched 900 purchase invoices a month with GSTR-2B",
          ],
          [
            "Helped with closing",
            "Cut the month-end closing from 9 to 5 working days",
          ],
          ["Good team player", "Trained 2 new colleagues in Tally Prime"],
          [
            "Handled customers",
            "Answered 40 calls a day and closed 8 in 10 on the first call",
          ],
        ],
      },
    },
    {
      heading: "What to leave out",
      paragraphs: [
        "In India many resumes still carry the father's name, date of birth, marital status, religion and a full postal address. None of that helps you get an interview, and a file that is passed around with your birth date and address is a gift to fraudsters. The city is enough. Never put your Aadhaar or PAN number in a resume.",
        "A photo is a matter of habit in some fields, such as aviation or hospitality. Elsewhere leave it out, which is why there is no field for one here.",
      ],
    },
    {
      heading: "Why the designs are plain",
      paragraphs: [
        "Large companies read applications with software first. It copies the text out of your file, line by line. Columns, text boxes and skill bars can come out in a strange order or not at all. The three designs here have one column, normal headings and real text, so what you see is what the software gets.",
        "Test it yourself: open the PDF, select everything and paste it into a note. If the order is right there, it should be right elsewhere. The [resume keyword checker](/tools/resume-keyword-checker) does the same and compares the text with a job ad.",
      ],
    },
    {
      heading: "First job or a break",
      paragraphs: [
        "Without work experience, put education first and use projects, internships, college events and volunteer work as entries. They follow the same rule: what you did, how much, what came of it.",
        "A break of a year or two doesn't sink an application, but silence about it raises questions. One entry such as Career break, cared for a parent, with the dates, is enough.",
      ],
    },
  ],
  useCases: [
    "Freshers who need a one-page resume for campus placement.",
    "People who change jobs and want a clean file without a monthly plan.",
    "Making a second version for another kind of job from a saved file.",
    "Filling in application forms with the Copy text button.",
  ],
  faq: [
    {
      question: "Is it really free, also for the PDF?",
      answer:
        "Yes. There is no account, no trial and no watermark. The PDF comes from the print window of your browser, the Word file is made on this page.",
    },
    {
      question: "How do I save the PDF?",
      answer:
        "Press Print or save PDF, choose Save as PDF as the printer and switch off headers and footers if your browser adds the date or address of the page.",
    },
    {
      question: "How long should a resume be?",
      answer:
        "One page for up to about five to eight years of work, two pages after that. The page shows how many pages of A4 you have, and the Compact design saves some room.",
    },
    {
      question: "Can I save it and go on later?",
      answer:
        "Yes. Tick Remember on this device, or save a file. The file also lets you keep one version for each kind of job.",
    },
    {
      question: "Can I write it in Hindi?",
      answer:
        "Your text can be in any script. The headings, such as Experience, are in English. You can change them in the Word file.",
    },
  ],
});
