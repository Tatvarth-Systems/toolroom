import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Export your contacts as a `.vcf` file: from the Contacts app on Android, iCloud.com for iPhone, or Google Contacts.",
    "Open or drop the file here. Press Sample to see how it works first.",
    "Choose how to handle contacts with several numbers: all in one column, or Phone 1, Phone 2 and so on.",
    "Check the preview, then download the CSV and open it in Excel or Google Sheets.",
  ],
  sections: [
    {
      heading: "From your phone's contacts to a spreadsheet",
      paragraphs: [
        "Phones and address books share contacts as vCard files, with the `.vcf` extension. They are perfect for moving contacts between phones but awkward for anything else: Excel can't open them properly, and you can't sort, filter or tidy hundreds of contacts by hand. Converting to CSV gives you one row per contact, with names, numbers, emails, companies and addresses in their own columns.",
        "Typical reasons are building a customer list from a shop owner's phone, checking a contacts backup before switching phones, finding duplicates, importing contacts into a CRM or billing app, or sharing a team directory.",
      ],
      table: {
        caption: "Where to get a .vcf file",
        head: ["From", "How to export"],
        rows: [
          [
            "Android",
            "Contacts app › Settings or Manage contacts › Export (to a .vcf file)",
          ],
          ["iPhone", "iCloud.com › Contacts › select all › Export vCard"],
          ["Google Contacts", "contacts.google.com › Export › vCard"],
        ],
      },
    },
    {
      heading: "Every vCard version, every language",
      paragraphs: [
        "Older Android phones and feature phones write vCard 2.1, which stores names in other scripts as quoted-printable codes such as `=E0=A4=B0`. These are decoded, so Hindi, Marathi, Tamil, Bengali and other names come out readable instead of as codes. vCard 3.0, used by iPhone and Google, and vCard 4.0 are read too, along with long lines that have been folded and the custom labels iPhone adds, such as Assistant or Office.",
        "Names are split into prefix, first, middle and last name where the file has them, and the full display name is kept as well. Addresses are written on one line in the simple layout, or split into street, city, state, PIN or postcode and country in the numbered layout. Birthdays are written as ISO dates, and contact photos are left out.",
      ],
    },
    {
      heading: "Several numbers per contact",
      paragraphs: [
        "Many contacts have a mobile, a work number and a WhatsApp number. One column per field puts all of them in one Phone cell, separated by semicolons with their labels in brackets, such as `+91 98450 12345 (cell); 080 2222 3333 (work)`. This is the easiest to read.",
        "Numbered columns gives each number its own Phone 1, Phone 2 and Phone 3 column with a matching type column, as many as the contact with the most numbers needs. Choose this when you plan to import the CSV into another app or a mail-merge, where each column must hold one value. Hide empty columns leaves out fields no contact uses.",
      ],
    },
    {
      heading: "Your contacts stay on your device",
      paragraphs: [
        "A contacts file holds other people's phone numbers and addresses, so it should never be uploaded to an unknown website. This converter reads the file in your browser and nothing is sent anywhere. The UTF-8 marker option is on by default so Excel shows ₹, accents and Indian-language names correctly, and leading zeros in numbers like `022` are kept because the CSV is plain text.",
        "To go the other way, from a spreadsheet to a file your phone can import, use [CSV to VCF](/tools/csv-to-vcf). To send the list to an Excel user as a proper workbook, use [CSV to Excel](/tools/csv-to-excel).",
      ],
    },
  ],
  useCases: [
    "Shop owners turning the customer numbers on their phone into a list for billing or offers.",
    "Checking a contacts backup in Excel before switching or resetting a phone.",
    "Finding duplicates and missing numbers in a large address book.",
    "Importing phone contacts into a CRM, school or clinic management system.",
    "Sharing an office or society directory as a spreadsheet.",
  ],
  faq: [
    {
      question: "How do I open a VCF file in Excel?",
      answer:
        "Excel can't read vCard files properly. Convert the .vcf to CSV here, then open the CSV in Excel, where each contact is a row and each field a column.",
    },
    {
      question: "Why do names show up as =E0=A4 codes?",
      answer:
        "That is quoted-printable encoding, used by vCard 2.1 on older Android phones for non-English names. This converter decodes it, so Hindi and other names are readable in the CSV.",
    },
    {
      question: "Can it handle a file with thousands of contacts?",
      answer:
        "Yes. All contacts in the file are converted at once, and large files stay fast because everything happens on your own device.",
    },
    {
      question: "Are contact photos included?",
      answer:
        "No. Photos are stored inside the vCard as large blocks of encoded data, which don't fit in a spreadsheet cell, so they are skipped.",
    },
    {
      question: "Is it safe to convert my contacts here?",
      answer:
        "Yes. The file is read by your browser and never uploaded, so the names and numbers in it stay on your device.",
    },
  ],
});
