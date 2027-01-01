import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your contact list with its header row, or open a CSV file. From Excel, select the cells and copy them, or save the sheet as CSV. Press Sample to try it.",
    "Check the Columns table: each column has been matched by its header, such as Name, Mobile or Email. Fix any that are wrong.",
    "Pick the country code to add to local numbers, and whether dates are written day first or month first.",
    "Download the `.vcf` file and open it on your phone, or import it into Google Contacts or iCloud.",
  ],
  sections: [
    {
      heading: "Put a whole contact list on your phone at once",
      paragraphs: [
        "Customer lists, staff directories, parents' numbers for a class and supplier lists usually live in a spreadsheet, but typing them into a phone one by one takes hours. Phones and address books import contacts from vCard files, with the `.vcf` extension. This converter turns each row of your spreadsheet into a contact in a single `.vcf` file, which you can import in one go.",
        "On Android, copy the file to the phone and open it, or use the Contacts app's Import option. On iPhone, open the file from Mail or Files and tap Add all contacts, or import it at iCloud.com so it syncs to all your Apple devices. Google Contacts imports `.vcf` files directly from its Import button, and the contacts then appear on every phone signed in to that Google account.",
      ],
    },
    {
      heading: "Columns are matched for you",
      paragraphs: [
        "Header names are recognised in the forms people really use: Name, Full Name or Customer Name; First Name and Last Name or Surname; Mobile, Mobile No, WhatsApp, Phone or Office Phone; Email or Email ID; Company or Organisation; Designation; City, State, PIN Code and Country; DOB or Birthday; and Notes, Remarks or Groups. Anything else is left out until you choose what it is.",
        "When there is only a full name, it is split so the last word becomes the surname, which keeps sorting by surname working on phones. Contacts with several numbers in one cell, such as `98450 12345 / 91234 56789`, get each number separately. Rows with no name, number, email or company are skipped and counted.",
      ],
      table: {
        caption: "How phone numbers are written with India (+91) chosen",
        head: ["In the sheet", "In the contact"],
        rows: [
          ["`98450 12345`", "`+919845012345`"],
          ["`098450-12345`", "`+919845012345`"],
          ["`080 2222 3333`", "`+918022223333`"],
          ["`+1 415 555 0100`", "`+1 415 555 0100` (already international)"],
          ["`1800-123-456`", "`1800-123-456` (kept as typed)"],
        ],
      },
    },
    {
      heading: "Why the country code matters",
      paragraphs: [
        "A number saved without its country code works for calls inside the country, but WhatsApp, Telegram and other messaging apps match contacts by their full international number. Saving numbers as `+91…` means your new contacts show up in those apps straight away, and the numbers keep working if the phone is used abroad.",
        "The code is only added when the number clearly is a local one: ten digits for an Indian mobile, or a number with the leading 0 trunk prefix. Toll-free numbers, short codes and anything unusual are kept exactly as typed. Choose Don't add to leave every number as it is.",
      ],
    },
    {
      heading: "Compatible and private",
      paragraphs: [
        "vCard 3.0 is the default because phones and address books read it, including older Android phones. Outlook for Windows takes only the first contact of a file with many, so import the file into Google Contacts, or give Outlook the CSV. vCard 4.0 is available for newer systems that ask for it. Names in Hindi, Tamil and any other language are written in UTF-8, commas and semicolons in values are escaped, and long lines are folded the way the standard requires, so nothing gets cut or merged on import.",
        "The list is converted in your browser and never uploaded, which matters because it holds other people's personal details. To go the other way, use [VCF to CSV](/tools/vcf-to-csv). If your list is an Excel workbook with several sheets, [Excel to CSV](/tools/excel-to-csv) gets the right sheet out first.",
      ],
    },
  ],
  useCases: [
    "Shop owners adding customer numbers from a billing spreadsheet to a phone for WhatsApp updates.",
    "Teachers and school offices saving parents' numbers for a class in one go.",
    "Sales teams loading a lead list onto a new phone.",
    "HR teams sharing an office directory that staff can import.",
    "Event organisers saving volunteers' or attendees' numbers.",
  ],
  faq: [
    {
      question: "How do I import contacts from Excel to my phone?",
      answer:
        "Copy the cells from Excel and paste them here, or save the sheet as CSV and open it. Download the .vcf file, then open it on your phone or import it into Google Contacts.",
    },
    {
      question: "Will the contacts show up on WhatsApp?",
      answer:
        "Yes, if they use WhatsApp. Choosing your country code saves numbers in international form like +919845012345, which is how WhatsApp matches contacts.",
    },
    {
      question: "Can I import the .vcf file into Google Contacts?",
      answer:
        "Yes. In Google Contacts, choose Import and select the .vcf file. The contacts sync to every Android phone signed in to the same Google account.",
    },
    {
      question:
        "What if my sheet has first and last names in separate columns?",
      answer:
        "That works too. First Name, Last Name and Surname columns are recognised, and the full display name is built from them.",
    },
    {
      question: "Is there a limit on how many contacts I can convert?",
      answer:
        "Not here: thousands of rows convert in moments on your device. Google Contacts can refuse an import of more than 3,000 contacts at a time and holds 25,000 in all, so split a longer list first.",
    },
  ],
});
