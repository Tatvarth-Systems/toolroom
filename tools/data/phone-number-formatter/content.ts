import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a list of numbers, or a whole contact list from a spreadsheet, or drop a CSV file.",
    "Choose the country for numbers that have no country code. If the list has a country column, each row follows its own country.",
    "Pick how to write the numbers, for example +14155552671 for a texting or CRM tool.",
    "Look at the check column to see which numbers were repaired, repeated or can't be right.",
    "Leave out bad numbers and repeats if you like, then copy or download the list.",
  ],
  sections: [
    {
      heading: "Why a list needs one format",
      paragraphs: [
        "A contact list grows from web forms, business cards and old exports, so the same person can be in it as (415) 555-2671 and as +1 415-555-2671. Your CRM sees two people, and a texting service rejects the first one because it doesn't know the country.",
        "Most of these services ask for E.164, the international standard: a plus sign, the country code and the number, with no spaces and at most 15 digits. Every number in the world has exactly one such form, and that is what makes repeats easy to find.",
      ],
      table: {
        caption: "The same numbers in each format",
        head: ["Format", "United States", "United Kingdom", "Use it for"],
        rows: [
          [
            "E.164",
            "+14155552671",
            "+442079460018",
            "CRM, texting, calling tools",
          ],
          [
            "International",
            "+1 415 555 2671",
            "+44 20 7946 0018",
            "Websites, signatures",
          ],
          [
            "National",
            "(415) 555-2671",
            "020 7946 0018",
            "Local print and forms",
          ],
          ["Digits only", "14155552671", "442079460018", "WhatsApp links"],
        ],
      },
    },
    {
      heading: "What gets repaired, and what can't be",
      paragraphs: [
        "Spreadsheets like to drop the plus sign, so 971501234567 comes back as +971501234567 when it is a valid number in the Emirates. Numbers that start with 00 or with the US exit code 011 are understood too, and so is a slash after the area code, as in 0664/1234567, and the British habit of writing +44 (0)20. The zero at the front of a national number goes away in the international form, as it should.",
        "Some damage is final. If Excel shows 9.71501E+11 and you saved the file like that, the last digits are gone. Go back to the original, format the column as text and export it again. A cell that holds two numbers gives you the first one, with a note.",
        "The list keeps cells it can't read as they were, so nothing disappears unless you tick Leave out invalid numbers.",
      ],
    },
    {
      heading: "What “good” means here",
      paragraphs: [
        "Each number is compared with the numbering plan of its country: the length, and the ranges that are in use for mobiles, landlines and toll-free lines. Doubtful means that the length fits but no such range exists. Made-up numbers with a 555 area code end up there.",
        "A good number isn't always a live one. Nobody can tell from the digits if a line still works or who answers it. Services that check this have to contact the phone network, and they charge for it. For the US and Canada the type often reads Landline or mobile, because both share the same ranges.",
      ],
    },
    {
      heading: "Opening the result in Excel",
      paragraphs: [
        "If you double-click a CSV file, Excel reads +14155552671 as a sum and shows 14155552671. The plus is still in the file. To keep it on screen, import the file through Data, From Text/CSV and set the phone column to Text. Google Sheets needs the same care: turn off the option that converts text to numbers when you import.",
        "To load the contacts into a phone, turn the cleaned list into a contact file with the [CSV to VCF converter](/tools/csv-to-vcf).",
      ],
    },
  ],
  useCases: [
    "Preparing contacts for a CRM or a texting service that asks for E.164.",
    "Adding +1, +44 or +91 to a list that was typed without country codes.",
    "Finding customers who are in the list twice.",
    "Sorting sign-ups by country, or mobiles from landlines.",
  ],
  faq: [
    {
      question: "How do I add a country code to many numbers at once?",
      answer:
        "Paste the list, choose the country under Numbers without a country code are from, and keep the format with the plus sign. Numbers that already have a code are left in their own country.",
    },
    {
      question: "What is E.164 format?",
      answer:
        "The international way to write a phone number: +, the country code, then the number without its leading zero, with no spaces or brackets. The London number 020 7946 0018 becomes +442079460018.",
    },
    {
      question: "Can one list have numbers from several countries?",
      answer:
        "Yes. Numbers with a country code are recognised by it. For the others, add a column named Country with names or codes such as USA, GB or India.",
    },
    {
      question: "Are my contacts uploaded?",
      answer:
        "No. The rules for all countries are loaded with the page, and the list is worked through in your browser. That matters here, because phone numbers are personal data under laws such as the GDPR.",
    },
    {
      question: "What happens to extensions?",
      answer:
        "415-555-2671 x204 keeps ext. 204 in the international and national formats. E.164 has no place for an extension, so it is left out there.",
    },
    {
      question: "Why does a number show a country I didn't expect?",
      answer:
        "Some countries share a code. +1 covers the US, Canada and much of the Caribbean, and +44 also covers Jersey, Guernsey and the Isle of Man. The digits after the code decide which one it is.",
    },
  ],
});
