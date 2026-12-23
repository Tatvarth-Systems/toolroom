import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the locked PDFs onto the box, one or many.",
    "Type the password of each file. If they share one, type it once for all.",
    "If a file only has limits on printing or copying, confirm that you are allowed to change it.",
    "Press Save unlocked PDF. The original stays as it is.",
  ],
  sections: [
    {
      heading: "For files whose password you know",
      paragraphs: [
        "Banks, employers and government offices like to send PDFs with a password. That makes sense on the way to you, but it is a nuisance once the file is in your own folder: you type the same password every month, and your accountant has to ask for it.",
        "This tool saves a copy that opens without it. It needs the right password to do so, because the content is encrypted and nobody can read it otherwise. It doesn't guess passwords and can't help with one you have forgotten. In that case, the sender is the right one to ask.",
      ],
    },
    {
      heading: "Where to find the password",
      paragraphs: [
        "The email that came with the file nearly always explains how the password is made. Often it is put together from things only you know. The senders choose the pattern themselves, so take the table as a hint and the email as the rule.",
      ],
      table: {
        caption: "Common ways in which passwords are made up in India",
        head: ["Document", "Password is often"],
        rows: [
          [
            "e-Aadhaar",
            "First 4 letters of the name in capitals and the birth year",
          ],
          [
            "Bank or card statement",
            "Part of the name and the birth date, or the customer number",
          ],
          ["Income tax papers", "PAN in small letters and the birth date"],
          ["Payslip", "Employee number, PAN or birth date"],
        ],
      },
    },
    {
      heading: "Files that open but can't be printed or copied",
      paragraphs: [
        "Some PDFs open for everyone, but their author switched off printing, copying or changing. That note can be taken off without a password. Do so only if you are allowed to, for instance because it is your own document or the author agreed. The tool asks you to confirm that.",
        "After unlocking, other tools take the file without asking again. Turn a statement into a table with [PDF to Excel](/tools/pdf-to-excel), or put several months together with [Merge PDF](/tools/merge-pdf). Remember that the new copy can be read by anyone who gets hold of it, so keep it where the original was kept, or lock it again with a password of your own in [Protect PDF](/tools/protect-pdf).",
      ],
    },
  ],
  useCases: [
    "Statements of a whole year for an accountant or a loan.",
    "Payslips that go into one folder without a password each.",
    "Your own old documents whose print limit is in the way.",
    "Files that another program can't open because they are locked.",
  ],
  faq: [
    {
      question: "Can you open a PDF without its password?",
      answer:
        "No. If a password is needed to open a file, its content is encrypted and this tool needs that password too. Ask the sender for it if you have lost it.",
    },
    {
      question: "Is it legal to unlock a PDF?",
      answer:
        "Taking the password off your own statement is normally fine. For documents of others, copyright, a contract or company rules can forbid it. If in doubt, ask the author.",
    },
    {
      question: "Is my bank statement uploaded?",
      answer:
        "No. Your browser opens the file and writes the new one. The document and its password stay on your device and aren't stored by this page.",
    },
    {
      question: "Does unlocking change the pages?",
      answer:
        "No. Text, pictures, links and form fields stay as they were. Only a digital signature ends, because the file is written anew.",
    },
    {
      question: "Why does the right password not work?",
      answer:
        "Check capital letters, spaces at the end that were copied along, and whether the sender means the birth date with two or four digits for the year. Then try to open the file in another PDF program to see if it accepts the password.",
    },
  ],
});
