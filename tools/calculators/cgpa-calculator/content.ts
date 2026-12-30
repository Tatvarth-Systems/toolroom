import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "For one semester, choose SGPA from subjects and enter each subject's credits and grade.",
    "Switch to grade points if your university uses different letters.",
    "For the whole course, choose CGPA from semesters and enter each semester's SGPA and credits.",
    "To plan ahead, add a target CGPA and the credits still to come.",
  ],
  sections: [
    {
      heading: "SGPA and CGPA",
      paragraphs: [
        "SGPA is the average for one semester and CGPA is the average for all semesters so far. Both are weighted by credits, so a 4-credit subject counts four times as much as a 1-credit lab.",
        "Take a semester with Mathematics (4 credits, A+), Physics (4, A), Programming (3, O), English (2, B+) and a Physics lab (1, A+). The credit points are 36 + 32 + 30 + 14 + 9 = 121. Divided by 14 credits, the SGPA is 8.64. A plain average of the five grades would give 8.6.",
      ],
      formula: ["SGPA = Sum of (Credits × Grade point) ÷ Total credits"],
    },
    {
      heading: "Letter grades and points",
      paragraphs: [
        "Most Indian universities follow the ten-point scale that the UGC suggested for its credit system. Some use S in place of O, or give E or D for a pass, so check your own regulations. If the letters differ, enter grade points instead.",
      ],
      table: {
        caption: "The UGC ten-point scale",
        head: ["Grade", "Meaning", "Points"],
        rows: [
          ["O", "Outstanding", "10"],
          ["A+", "Excellent", "9"],
          ["A", "Very good", "8"],
          ["B+", "Good", "7"],
          ["B", "Above average", "6"],
          ["C", "Average", "5"],
          ["P", "Pass", "4"],
          ["F", "Fail", "0"],
        ],
      },
    },
    {
      heading: "Averaging SGPAs can mislead",
      paragraphs: [
        "Adding up your SGPAs and dividing by the number of semesters only works when every semester has the same credits. Three semesters of 7.8, 8.1 and 8.4 with 20, 22 and 24 credits give a CGPA of 8.12, not 8.1. The gap is small here. It grows when one semester is much lighter, such as one with only a project or an internship.",
      ],
      formula: ["CGPA = Sum of (Semester credits × SGPA) ÷ All credits"],
    },
    {
      heading: "Planning for a target",
      paragraphs: [
        "In the example above, 66 credits are done. To finish a 160-credit degree with 8.5, you need an average of 8.77 over the 94 credits left. The later it gets, the harder a CGPA is to move, because each semester is a smaller part of the whole. If the answer is above 10, the target is out of reach.",
      ],
    },
    {
      heading: "Failed and repeated subjects",
      paragraphs: [
        "A failed subject counts as 0 points here while its credits still count, which pulls the average down sharply. Many universities don't publish an SGPA until the subject is cleared, and then use the new grade. Leave out audit courses and others that carry no credits.",
        "To turn the result into a percentage for a form, use the [CGPA to percentage calculator](/tools/cgpa-to-percentage-calculator). For the US 4.0 scale, use the [GPA calculator](/tools/gpa-calculator).",
      ],
    },
  ],
  useCases: [
    "Checking your SGPA before results are published.",
    "Working out a CGPA from several marksheets.",
    "Seeing if a placement cut-off is still possible.",
    "Showing a class how credits change an average.",
  ],
  faq: [
    {
      question: "How do I calculate CGPA from SGPA?",
      answer:
        "Multiply each semester's SGPA by its credits, add the results and divide by the total credits. If all semesters have equal credits, a simple average gives the same answer.",
    },
    {
      question: "Where do I find the credits?",
      answer:
        "On your marksheet, in the syllabus or in the course structure on your university's website.",
    },
    {
      question: "Is CGPA rounded?",
      answer:
        "Most universities print two decimals. Rules on rounding differ, and some cut the extra digits instead, so the last digit may not match.",
    },
    {
      question: "Can one bad semester be recovered?",
      answer:
        "Often, if it comes early. Enter your semesters and a target to see the average you need from here.",
    },
    {
      question: "Does this work for a 4-point GPA?",
      answer:
        "Yes. Choose Grade points and enter values such as 4, 3.7 and 3.3. The sum is the same on any scale.",
    },
  ],
});
