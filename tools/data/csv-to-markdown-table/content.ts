import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste CSV, or select cells in Excel or Google Sheets, copy them and paste them in. Press Sample to try it.",
    "Choose a style: Markdown, ASCII, Unicode box or Jira / Confluence.",
    "Pick an alignment. Auto right-aligns columns that hold only numbers.",
    "For Markdown, choose whether to line the columns up so the table reads well as plain text.",
    "Copy the table into your README, document, ticket or chat, or download it.",
  ],
  sections: [
    {
      heading: "Tables without the typing",
      paragraphs: [
        "Writing a Markdown table by hand means counting pipes and dashes, and one mistake breaks the whole thing. This generator builds the table from data you already have. Paste a CSV file, or copy a range of cells straight from Excel or Google Sheets: copied cells arrive separated by tabs, and the separator is detected automatically.",
        "The output follows GitHub-flavoured Markdown, the table syntax used by GitHub, GitLab, Bitbucket, Notion, Obsidian, Reddit, Discord's documentation pages and most static site generators. The first row becomes the header, and the line of dashes underneath it sets each column's alignment.",
      ],
      table: {
        caption: "Markdown alignment markers",
        head: ["Marker", "Alignment"],
        rows: [
          ["`---`", "Default (left in most renderers)"],
          ["`:--`", "Left"],
          ["`:-:`", "Centre"],
          ["`--:`", "Right, best for amounts and counts"],
        ],
      },
    },
    {
      heading: "Four styles for different places",
      paragraphs: [
        "Markdown suits READMEs, pull requests, documentation and notes. With Line up columns ticked, cells are padded so the table is also readable as plain text in an editor or a diff; untick it for the most compact table, which renders the same.",
        "ASCII draws the table with `+`, `-` and `|`, so it survives anywhere that shows fixed-width text: code comments, terminal output, plain-text emails and commit messages. Unicode box uses line-drawing characters such as `┌─┐` for a cleaner look in places that support them.",
        "Jira / Confluence writes the wiki markup used by Jira tickets and Confluence pages in their text editors, with `||` around header cells and `|` around the rest.",
      ],
    },
    {
      heading: "Special characters and wide text",
      paragraphs: [
        "A `|` inside a value would split the cell, so it is escaped as `\\|`. Line breaks inside a cell become `<br>` in Markdown, which GitHub renders as a new line, and a space in the text styles. Empty Jira cells get a space so the row keeps its shape.",
        "To keep columns lined up, widths are measured the way a fixed-width font draws them: Chinese, Japanese and Korean characters and most emoji take two columns, and accented letters count as one. For an HTML version of the same table, use the [CSV to HTML Table](/tools/csv-to-html-table) converter. Everything happens in your browser, so the data you paste stays on your device.",
      ],
    },
  ],
  useCases: [
    "Developers adding a table of options, endpoints or benchmarks to a README.",
    "Writers and bloggers turning a spreadsheet into a table for a Markdown post.",
    "Support and QA teams pasting test results into a Jira ticket.",
    "Putting a neat ASCII table in a code comment, log message or plain-text email.",
    "Students formatting data for notes in Obsidian or Notion.",
  ],
  faq: [
    {
      question: "How do I make a Markdown table from Excel?",
      answer:
        "Select the cells in Excel, copy them, and paste them into the input. The tab-separated cells are detected automatically and the Markdown table appears straight away.",
    },
    {
      question: "How do I right-align a column in Markdown?",
      answer:
        "Put a colon at the right end of the dashes under the header, as in ---:. With Align set to Auto, columns of numbers are right-aligned for you.",
    },
    {
      question: "Can a Markdown table cell contain a line break?",
      answer:
        "Not directly, because each row must be on one line. Line breaks in your data are turned into <br>, which GitHub and many other renderers show as a new line.",
    },
    {
      question: "Does the Jira output work in Confluence?",
      answer:
        "Yes, in places that accept wiki markup, such as the Jira text editor and Confluence's markup insert. The new Confluence editor can also paste a Markdown table.",
    },
    {
      question: "Is my data uploaded?",
      answer:
        "No. The table is built in your browser from what you paste, and nothing is sent anywhere.",
    },
  ],
});
