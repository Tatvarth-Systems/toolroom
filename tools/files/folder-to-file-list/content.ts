import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a folder on the page, or choose one with the button.",
    "Tick the columns you need, such as name, folder, size and date.",
    "Choose how the list is sorted.",
    "Save it as Excel or CSV, copy it into a spreadsheet, or print it.",
  ],
  sections: [
    {
      heading: "A folder as a real table",
      paragraphs: [
        "People often need to say what is in a folder: documents for an audit, drawings for a client, photos for an archive. Typing the names takes ages, and screenshots can't be sorted. This tool reads the folder with all its subfolders and writes one row for each file.",
        "In the Excel file, sizes are numbers and dates are dates. So you can add them up, sort and filter right away, and the filter buttons are already there. The name without its ending is a column of its own, handy when file names are invoice or article numbers.",
      ],
    },
    {
      heading: "Click a name to open the file",
      paragraphs: [
        "Turn on links, and the names in the Excel file lead to the files themselves. The links say where a file is from the point of view of the list. So put the Excel file next to the folder, not into it, and move or send both together. Packed as one ZIP, that makes a neat handover: a table of contents with everything behind it.",
      ],
    },
    {
      heading: "Folder tree for documents and README files",
      paragraphs: [
        "The second view draws folders and files as a tree of text, like the command `tree`. It fits into an email, a manual or the README of a project. Hide the files to show only how the folders are arranged.",
      ],
    },
    {
      heading: "On paper or as a PDF",
      paragraphs: [
        "Print or PDF makes a plain page with a title, the number of files and the table, without the rest of this website. Choose Save as PDF in the print window to get a file instead of paper. Three or four columns fit best on an A4 sheet.",
      ],
    },
  ],
  useCases: [
    "An index of documents for an audit, a tender or a court file.",
    "A list of photos or drawings that goes along with a delivery.",
    "Copying hundreds of file names into a spreadsheet.",
    "Showing the structure of a project in its documentation.",
  ],
  faq: [
    {
      question: "Are the files themselves read?",
      answer:
        "No. The list needs only names, sizes and dates. The content stays closed, and nothing is uploaded.",
    },
    {
      question: "Are subfolders included?",
      answer:
        "Yes, all of them. The Folder column says where a file is. Empty folders are missing, because browsers don't report them.",
    },
    {
      question: "Why is there no date of creation?",
      answer:
        "Browsers only tell a page when a file was last changed. For photos, the date they were taken can be put into the name with [Batch Rename Files](/tools/batch-rename-files).",
    },
    {
      question: "Hindi or accented names look broken in Excel. What helps?",
      answer:
        "Save as Excel instead of CSV. The CSV file is marked as Unicode too, which Excel recognises when you open it with a double click, but some import windows ask for the encoding: choose UTF-8.",
    },
    {
      question: "How long may a list be?",
      answer:
        "An Excel sheet holds 1,048,576 rows. Beyond that, CSV still works. Links are left out in lists with more than about 65,000 of them, which is the most Excel accepts.",
    },
  ],
});
