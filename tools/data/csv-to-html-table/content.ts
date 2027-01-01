import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV, or copy cells from Excel or Google Sheets and paste them in. Press Sample to try it.",
    "Add a caption and a class name if your site's styles expect one, such as `table` for Bootstrap.",
    "Tick Inline styles for a table that looks tidy anywhere, even where you can't add CSS.",
    "Check the preview underneath, then copy the HTML or download it as a file.",
  ],
  sections: [
    {
      heading: "Clean table code you can paste anywhere",
      paragraphs: [
        "Spreadsheet programs can save a sheet as a web page, but the result is full of extra markup, fonts and styling that is hard to fit into a website or blog. This generator writes only what a table needs: `<table>`, a `<thead>` with the header row, a `<tbody>` with the data and, if you want one, a `<caption>`. Paste it into a CMS such as WordPress or Ghost in HTML mode, into a static site, an email template or a documentation page.",
        "With Indent ticked the code is laid out with two-space indents so it is easy to read and edit. Untick it to get the whole table on one line, which suits places that add their own line breaks or where size matters.",
      ],
    },
    {
      heading: "Accessible by default",
      paragraphs: [
        'Header cells are written as `<th scope="col">`, which tells screen readers that each header belongs to the column under it, so a visitor who can\'t see the table still hears which column a value is in. A caption gives the table a title that assistive technology reads out first, and it is better than a separate heading because it stays attached to the table.',
        "Amounts and counts are right-aligned by default when a column holds only numbers, so digits line up and are easier to compare. Untick Right-align numbers to leave alignment to your own styles.",
      ],
    },
    {
      heading: "Styling options",
      paragraphs: [
        'If your site already has table styles, set the class and leave inline styles off. Bootstrap, for example, styles any table with `class="table"`, and adding `table-striped` gives alternating row colours. Tailwind\'s typography plugin styles plain tables inside prose without a class at all.',
        "Inline styles add borders, padding and a shaded header directly to each element. They make the table look the same wherever it is pasted, which matters in HTML emails, where style sheets are dropped when you paste into a message and by some email apps, and in editors that strip `<style>` blocks.",
      ],
      table: {
        caption: "Which options to use where",
        head: ["Where the table goes", "Suggested settings"],
        rows: [
          ["Site with Bootstrap", "Class `table`, inline styles off"],
          ["Blog or CMS with its own theme", "No class, inline styles off"],
          ["HTML email or newsletter", "Inline styles on"],
          ["Documentation page", "Caption set, indent on"],
        ],
      },
    },
    {
      heading: "Safe with any data",
      paragraphs: [
        "Every value is escaped, so characters such as `<`, `>`, `&` and quotes appear as text and can't break the page or inject code. Line breaks inside a cell become `<br>`. The preview is drawn from the data itself, not by running the generated HTML.",
        "Need the reverse? [HTML Table to CSV](/tools/html-table-to-csv) pulls a table out of a web page into a spreadsheet. For READMEs and wikis, the [CSV to Markdown Table](/tools/csv-to-markdown-table) converter writes Markdown instead. All of this runs in your browser, with nothing uploaded.",
      ],
    },
  ],
  useCases: [
    "Bloggers adding a price list, comparison or schedule to a post.",
    "Web developers turning a client's spreadsheet into table markup for a page.",
    "Marketers putting a table of offers or results into an HTML email.",
    "Teachers publishing a timetable or results table on a school website.",
  ],
  faq: [
    {
      question: "How do I convert an Excel sheet to an HTML table?",
      answer:
        "Select the cells in Excel, copy them and paste them into the input. The HTML table code appears straight away, ready to copy into your page.",
    },
    {
      question: "Will the table work with Bootstrap?",
      answer:
        "Yes. Type table in the Class box, or table table-striped for alternating rows, and leave inline styles off so Bootstrap's own styles apply.",
    },
    {
      question: "How do I make a table look right in an email?",
      answer:
        "Tick Inline styles. Style sheets are removed when you paste into a message, and some email apps ignore them altogether. Borders, padding and header shading written on each element are safe, and this option does that.",
    },
    {
      question: "Is the generated HTML accessible?",
      answer:
        "Header cells use th with scope set to col and you can add a caption, which is what screen readers need to read a simple data table correctly.",
    },
  ],
});
