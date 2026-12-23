import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the protected .xlsx or .xlsm file.",
    "See which sheets are protected or hidden.",
    "Confirm that you may change the file.",
    "Press Remove protection and open the copy.",
  ],
  sections: [
    {
      heading: "The cell you want to change is protected",
      paragraphs: [
        "Excel says that the cell is on a protected sheet, and the person who set the password left the company years ago. Or it was you, and you can't remember. The workbook opens, you see every number, but you can't correct one.",
        "Sheet protection is a note in the file that asks Excel not to allow changes. It doesn't encrypt anything. So it can be taken out without knowing the password, and values, formulas, formats and charts stay exactly as they are. Microsoft itself describes it as a guard against accidents and not as a security feature.",
      ],
    },
    {
      heading: "Three kinds of protection",
      paragraphs: [
        "People call all of them a password on an Excel file. Only the last one keeps the content secret.",
      ],
      table: {
        caption: "What can be removed here",
        head: ["Protection", "What it does", "Removed here"],
        rows: [
          ["Sheet", "Cells can't be changed", "Yes"],
          ["Workbook structure", "Sheets can't be added or shown", "Yes"],
          ["Password to change", "Opens read-only without it", "Yes"],
          ["Password to open", "The file is encrypted", "No"],
        ],
      },
    },
    {
      heading: "If Excel asks for a password at the start",
      paragraphs: [
        "Then the whole file is encrypted, and without the password there is no way in. This page doesn't guess passwords. If you know it, open the workbook, take the password off under File, Info and Protect Workbook, and save it.",
        "Otherwise, look for an older copy of the workbook that opens without one, or ask the person who made it. A password manager on your computer may also have kept it.",
      ],
    },
    {
      heading: "Hidden sheets",
      paragraphs: [
        "Workbooks often have sheets that you don't see, with lists or calculations. Some are hidden so well that Excel's own menu doesn't offer them. You find their names in the list here and can show them in the copy.",
        "The reverse matters too: if you protect a sheet to keep salaries or margins secret, others can read them just as easily. Take such data out before you send the file, or lock the file with a password to open.",
      ],
    },
  ],
  useCases: [
    "Correcting a template after its password was lost.",
    "Adding rows to a form that a former colleague protected.",
    "Finding out what a hidden sheet calculates.",
    "Taking the protection off many monthly reports at once.",
  ],
  faq: [
    {
      question: "Is this allowed?",
      answer:
        "For your own files, or with the permission of whoever they belong to, yes. Don't use it to change figures that somebody else protected on purpose.",
    },
    {
      question: "Do I find out the old password?",
      answer:
        "No, and you don't need it. The protection is taken out. You can set a new one in Excel at any time.",
    },
    {
      question: "Does it work with .xls and .xlsb files?",
      answer:
        "Not directly. Open the file in Excel or LibreOffice, save it as .xlsx or .xlsm, and drop that. Protection survives this step and can then be removed.",
    },
    {
      question: "What about Google Sheets?",
      answer:
        "Protection there belongs to the owner's account and not to the file. Ask the owner for access, or make a copy if the sheet allows it.",
    },
    {
      question: "Are macros unlocked as well?",
      answer:
        "No. Macros are kept, and a password on their code stays in place.",
    },
  ],
});
