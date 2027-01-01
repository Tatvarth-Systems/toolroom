import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "On any web page, select the table with your mouse, from the first cell to the last, and copy it.",
    "Paste it into the box. The page's HTML comes along with it, so rows and columns stay in place.",
    "If there are several tables, choose one from the Table list.",
    "Decide how merged cells and stacked header rows should be handled, and check the preview.",
    "Choose CSV or JSON, then copy the result or download it.",
  ],
  sections: [
    {
      heading: "Get a table off a web page in one paste",
      paragraphs: [
        "Pasting a web table straight into Excel or Google Sheets often goes wrong: links, images and styles come along, numbers arrive as text, merged cells shift columns, and on some sites everything lands in a single column. Copying by hand is slower still. This converter reads the table's structure instead of its appearance and gives you a plain grid of values.",
        "When you copy part of a web page, the browser puts two versions on the clipboard: plain text and the page's HTML. Pasting here uses the HTML version, so every row and cell boundary is exact. You can also paste HTML source you got some other way, or open a saved `.html` page; every `<table>` in it is found and listed.",
      ],
    },
    {
      heading: "Merged cells and stacked headers",
      paragraphs: [
        "Many web tables merge cells with `rowspan` and `colspan`, such as a region name spanning several rows or a Price heading spanning Monthly and Yearly. A spreadsheet needs every value in its own column, so merged cells are laid out on a proper grid. By default the value goes in the first cell of the merge and the rest are left empty; tick Repeat merged cells to fill every cell, which makes sorting and filtering work row by row.",
        "Tables with two or more header rows are common on Wikipedia and in reports. With Combine header rows ticked, they become a single row with names such as `Price (₹) / Monthly`, so each column has one clear name. Untick it to keep the header rows as they are.",
      ],
      table: {
        caption: "A two-row header, before and after combining",
        head: ["On the page", "Combined column name"],
        rows: [
          ["Plan (spans both rows)", "`Plan`"],
          ["Price (₹) › Monthly", "`Price (₹) / Monthly`"],
          ["Price (₹) › Yearly", "`Price (₹) / Yearly`"],
        ],
      },
    },
    {
      heading: "What is kept and what is dropped",
      paragraphs: [
        "Only the visible text of each cell is kept. Line breaks and paragraphs inside a cell are kept as line breaks, images are replaced by their alt text, and scripts, styles, hidden icons and text hidden with `hidden` or `display:none` on the element itself are ignored. Link addresses aren't included, only the link text.",
        "JSON output uses the header row as keys and turns plain numbers and true or false into JSON values. Formatted figures such as `4,990` stay text so nothing is misread; the [CSV Viewer](/tools/csv-viewer) and spreadsheet apps can treat them as numbers later. To send the data to someone who uses Excel, [CSV to Excel](/tools/csv-to-excel) turns the CSV into a workbook.",
      ],
    },
    {
      heading: "Private and free of tracking",
      paragraphs: [
        "The HTML is read by your browser on your device. Nothing you paste is uploaded, no request is made to the site the table came from, and images in the pasted HTML are never loaded. Please respect the website's terms of use and copyright when you reuse data you copied from it.",
      ],
    },
  ],
  useCases: [
    "Analysts copying statistics tables from Wikipedia or government sites into a spreadsheet.",
    "Students collecting data from web pages for a project or assignment.",
    "Marketers pulling price lists or rankings from a web page for comparison.",
    "Developers extracting a table from saved HTML for a test fixture.",
  ],
  faq: [
    {
      question: "How do I copy a table from a website into Excel?",
      answer:
        "Select the table on the page and copy it, paste it here, and download the CSV. You can also turn the CSV into an .xlsx workbook with the CSV to Excel tool.",
    },
    {
      question: "Why is everything in one column when I paste into Excel?",
      answer:
        "Some pages build tables in ways Excel's paste doesn't understand. Pasting here reads the table's HTML structure instead, so each value lands in the right column.",
    },
    {
      question: "Can I paste the page's HTML source instead?",
      answer:
        "Yes. Paste HTML that contains one or more table elements, or open a saved .html file. Every table is found and you can pick the one you want.",
    },
    {
      question: "Does it fetch the web page for me?",
      answer:
        "No. It works only with what you paste or open, and it never connects to the site. That keeps your browsing private and works with pages behind a login too.",
    },
  ],
});
