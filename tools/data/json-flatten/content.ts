import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste nested JSON or drop a `.json` file. Press Sample to try an API response.",
    "Choose the separator that joins the keys, such as a dot for `customer.address.city`.",
    "Choose how list positions are written: `items.0.name` or `items[0].name`.",
    "Copy or download the flat JSON. To go the other way, choose Unflatten, or press Unflatten this to turn the result back.",
  ],
  sections: [
    {
      heading: "What flattening does",
      paragraphs: [
        'Flattening turns a nested structure into a single level of keys, where each key is the full path to a value. `{"customer": {"address": {"city": "Pune"}}}` becomes `{"customer.address.city": "Pune"}`. Values inside lists get their position in the key, such as `items.0.sku` for the first item\'s SKU.',
        "Flat keys are easier to search, compare and store. Many systems expect them: environment variables and config loaders, translation files, analytics event properties, search indexes and key-value stores. They also make two documents easy to compare line by line.",
      ],
    },
    {
      heading: "Options",
      paragraphs: [
        "Pick the separator your target system expects. Dots are the most common; double underscores suit environment variables, such as `DATABASE__HOST`, and slashes match JSON Pointer style paths.",
      ],
      table: {
        caption: "Flatten and unflatten options",
        head: ["Option", "What it does"],
        rows: [
          [
            "Separator",
            "Joins the parts of each key: `.`, `_`, `__`, `/` or `:`",
          ],
          ["List positions", "`items.0.name` or `items[0].name`"],
          [
            "Keep empty {} and []",
            "Keeps empty objects and lists, so unflattening gives back the same structure",
          ],
          [
            "Flatten each list item",
            "For a top-level list of records, flattens each record separately instead of numbering them",
          ],
          [
            "Numbers make lists",
            'When unflattening, turns `items.0` and `items[0]` into list positions rather than keys named "0"',
          ],
        ],
      },
    },
    {
      heading: "Unflattening and clashes",
      paragraphs: [
        "Unflatten reads keys in either style, so `items.0.name` and `items[0].name` both rebuild a list. Missing positions are filled with `null` so the list stays in order. If two keys contradict each other, such as `price` set to a number and `price.amount` set as well, the tool names the key that clashes instead of guessing.",
        'A key that already contains the separator, such as `"a.b"` in the original JSON, can\'t be told apart from a nested path after flattening. You\'ll see a warning when that happens; choosing a different separator usually solves it. Keys that are numbers, such as the years in `{"2024": 1}`, get a warning too, because unflattening reads them as list positions unless you untick Numbers make lists.',
      ],
    },
    {
      heading: "From flat JSON to a spreadsheet",
      paragraphs: [
        "A list of flattened records is one step from a table: each flat key becomes a column. To get a CSV or Excel-ready file directly, use [JSON to CSV](/tools/json-to-csv), which names nested fields the same way and can put each list item in its own column. Everything here runs in your browser and nothing is uploaded, so internal configs and customer records stay on your device.",
      ],
    },
  ],
  useCases: [
    "Turning a nested config file into environment variables or key-value pairs.",
    "Preparing translation or settings files whose tools expect dot-notation keys.",
    "Flattening event data before loading it into an analytics or search tool.",
    "Rebuilding nested JSON from a flat export or a spreadsheet of path and value columns.",
  ],
  faq: [
    {
      question: "How do I flatten nested JSON?",
      answer:
        "Paste it here and choose a separator. Every value gets one key holding its full path, such as customer.address.city, and list items get their position, such as items.0.sku.",
    },
    {
      question: "How do I convert dot notation back to nested JSON?",
      answer:
        "Choose Unflatten and paste the flat JSON. Keys are split on the separator, numeric parts become list positions, and the nested structure is rebuilt. Clashing keys are reported by name.",
    },
    {
      question: "Can I use underscores instead of dots?",
      answer:
        "Yes. Choose underscore, double underscore, slash or colon as the separator. Double underscores are common for environment variables, where dots are not allowed.",
    },
    {
      question: "What happens to empty objects and lists?",
      answer:
        "By default they are kept as {} and [] so unflattening returns the same structure. Untick Keep empty {} and [] to leave them out of the flat result.",
    },
  ],
});
