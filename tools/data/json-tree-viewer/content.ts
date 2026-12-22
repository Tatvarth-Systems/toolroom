import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste JSON or drop a `.json` file. Press Sample to try a paged API response.",
    "Open and close branches with the arrows, or choose Open to and a level to expand the whole tree to that depth.",
    "Type in the search box to highlight matching keys and values. Press Enter, or the arrows, to jump from match to match.",
    "Click any key to select it, then copy its JSONPath, JSON Pointer or value from the Selected panel.",
    "If the JSON holds a list of records, switch to Table to see it as rows and columns.",
  ],
  sections: [
    {
      heading: "Read JSON the way it is structured",
      paragraphs: [
        "A formatted JSON file is still hard to follow once it runs to hundreds of lines: you scroll past one order's items to find the next order, lose track of which bracket you're inside, and can't tell how many records there are. A tree shows the structure instead of the text. Each object and list can be opened or closed, collapsed nodes show how many keys or items they hold, and values are coloured by type so strings, numbers, booleans and nulls stand apart.",
        "The tree opens two levels deep, which is usually enough to see the shape of an API response. Lists with more than 100 items show them 100 at a time, so even a file with tens of thousands of records stays quick to scroll.",
      ],
    },
    {
      heading: "Copy the path to any value",
      paragraphs: [
        "When you write code or a query against JSON, you need the exact path to the value, and counting array indexes by eye is where mistakes happen. Select any node and the viewer shows its path in two common notations:",
      ],
      table: {
        caption: "Path notations shown for a selected node",
        head: ["Notation", "Example", "Used in"],
        rows: [
          [
            "JSONPath",
            "`$.data[0].customer.email`",
            "JSONPath queries, many API testing tools, JavaScript-style access",
          ],
          [
            "JSON Pointer",
            "`/data/0/customer/email`",
            "JSON Patch, JSON Schema `$ref`, OpenAPI",
          ],
        ],
      },
    },
    {
      heading: "Search and table view",
      paragraphs: [
        "Search looks through both keys and values, opens every branch that holds a match and highlights it. Use it to find where an email address, an order ID or a field name appears in a large payload. Match case narrows the search when the same word appears in different cases.",
        "Many JSON files are really a table in disguise: a list of objects that all have the same keys. When the selected node, or the whole document, is such a list, the Table view lays it out as rows and columns, with nested values shown as JSON in their cell. To turn it into a real CSV or spreadsheet, use [JSON to CSV](/tools/json-to-csv), which also flattens nested fields into columns.",
      ],
    },
    {
      heading: "When JSON won't open",
      paragraphs: [
        "If the text isn't valid JSON, the viewer shows the first error and its line and column. Trailing commas, single quotes and comments are the usual culprits in hand-edited files. The [JSON Formatter](/tools/json-formatter) can point to the error in context. Nothing you paste is uploaded, so it is safe to inspect responses that contain customer data or tokens.",
      ],
    },
  ],
  useCases: [
    "Developers exploring an unfamiliar API response and copying paths into code.",
    "Testers checking what a webhook or mobile app actually sent.",
    "Analysts looking at a JSON export before converting it to a spreadsheet.",
    "Finding every place an ID or email address appears in a large configuration file.",
  ],
  faq: [
    {
      question: "How do I open a JSON file in a readable way?",
      answer:
        "Drop the file here. It is shown as a tree you can open and close, with values coloured by type, a search box and a table view for lists of records. Nothing is uploaded.",
    },
    {
      question: "How do I find the path of a value in JSON?",
      answer:
        "Search for the value or click through the tree, then select it. The Selected panel shows its JSONPath, such as $.data[0].customer.email, and its JSON Pointer, each with a copy button.",
    },
    {
      question: "Can it handle large JSON files?",
      answer:
        "Yes. Only open branches are drawn and long lists are shown 100 items at a time, so files of many megabytes stay responsive. The limit is your device's memory.",
    },
    {
      question:
        "What is the difference between a JSON viewer and a JSON formatter?",
      answer:
        "A formatter rewrites the text with indentation so you can read or save it. A viewer shows the structure as a tree you can collapse, search and copy paths from, without changing the text.",
    },
  ],
});
