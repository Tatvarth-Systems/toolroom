import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the original JSON on the left and the changed JSON on the right, or drop a file on each. Press Sample on both sides to see an example.",
    "Choose how lists are compared. Matching by a key field such as `id` is usually right for API responses; the field is suggested for you.",
    "Read the list of differences. Each one shows whether a value was added, removed or changed, its path, and the old and new values.",
    "Filter by kind of change, copy a path, or download every change as a JSON report.",
  ],
  sections: [
    {
      heading: "Why a text diff isn't enough for JSON",
      paragraphs: [
        "Two JSON documents can mean exactly the same thing and still look very different as text. One API returns keys in a different order, a serializer adds spaces, or a list is re-sorted. A line-by-line diff flags every one of those lines, and the change you care about, a price that went from 2,450 to 2,600, is buried in noise.",
        "This tool parses both documents and compares the data. Key order and formatting never count as changes. What's left is a short list of real differences, each with the path to the value, so you can go straight to it in code or in the [JSON Tree Viewer](/tools/json-tree-viewer).",
      ],
    },
    {
      heading: "Three ways to compare lists",
      paragraphs: [
        "Lists are where JSON comparisons usually go wrong. If one order is removed from the start of a list, comparing by position reports every later order as changed. Pick the method that matches your data:",
      ],
      table: {
        caption: "List comparison methods",
        head: ["Method", "How items are paired", "Best for"],
        rows: [
          [
            "Match items by a key field",
            "Items with the same `id` (or the field you choose)",
            "Records from APIs and databases",
          ],
          [
            "Compare by position",
            "First with first, second with second",
            "Ordered data such as steps or coordinates",
          ],
          [
            "Ignore order",
            "Identical items, wherever they are, also in lists inside them",
            "Tags, permissions and other sets",
          ],
        ],
      },
    },
    {
      heading: "Reading the paths",
      paragraphs: [
        "Paths are written in JSONPath. `$.page.total` is the `total` key inside `page`, and `$.data[0]` is the first item of `data`. When list items are matched by a key field, the path uses a filter instead of a position, such as `$.data[?(@.id=='ord_1001')].total`, which stays correct even if the list is re-ordered. You can paste these paths into the [JSONPath Tester](/tools/jsonpath-tester) to pull out the same value.",
        "If the key field is missing from some items, or two items share the same value, that list is compared by position instead, so nothing is silently dropped. A value whose type changed, such as an object replaced by a list, is shown as one change rather than dozens.",
      ],
    },
    {
      heading: "Private by design",
      paragraphs: [
        "Comparing responses often means pasting production data, tokens or customer records. Both documents are parsed and compared in your browser and never uploaded, so it is safe to diff real payloads.",
      ],
    },
  ],
  useCases: [
    "Checking what changed in an API response after a deployment or a version upgrade.",
    "Comparing configuration files between staging and production.",
    "Reviewing changes to translation, feature-flag or settings files before merging.",
    "Testers confirming that a fix changed only the fields it was meant to.",
  ],
  faq: [
    {
      question: "How do I compare two JSON files?",
      answer:
        "Paste or drop one file on each side. The differences appear straight away as a list of added, removed and changed values, each with its JSONPath and the old and new values.",
    },
    {
      question: "Does key order matter?",
      answer:
        "No. Objects are compared key by key, so the same data with keys in a different order shows no differences. Formatting and spacing are ignored too.",
    },
    {
      question: "Can I compare arrays without caring about order?",
      answer:
        "Yes. Choose Ignore order to pair identical items wherever they are, or Match items by a key field to pair records by their ID and then compare their fields.",
    },
    {
      question: "Can I save the differences?",
      answer:
        "Yes. Download changes saves every difference as a JSON list with the kind of change, the path and the before and after values, ready to attach to a ticket or review.",
    },
  ],
});
