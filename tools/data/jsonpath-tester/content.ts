import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste JSON or drop a file. Press Sample, or pick an example query, to load an API response.",
    "Type a JSONPath expression starting with `$`. Results update as you type.",
    "Switch between Values, Paths and Pointers to see what matched and where.",
    "Copy or download the result, or copy a path into your code or API test.",
  ],
  sections: [
    {
      heading: "JSONPath in one minute",
      paragraphs: [
        "JSONPath is a query language for JSON, the way XPath is for XML. An expression starts at the root, `$`, and steps down through keys and list positions. It is used in API testing tools, monitoring and alerting rules, Kubernetes `kubectl` output, log pipelines and many low-code integrations, so being able to test an expression against real data saves a lot of trial and error.",
      ],
      table: {
        caption: "JSONPath syntax",
        head: ["Syntax", "Meaning", "Example"],
        rows: [
          ["`$`", "The whole document", "`$`"],
          [
            "`.key` or `['key']`",
            "A key; use brackets for spaces or symbols",
            "`$.page.total`, `$['first name']`",
          ],
          ["`[n]`", "A list position, counting from 0", "`$.data[0]`"],
          ["`[*]` or `.*`", "Every item or key", "`$.data[*].id`"],
          ["`..`", "Search at any depth", "`$..email`"],
          [
            "`[start:end]`",
            "A slice of a list; negative numbers count from the end",
            "`$.data[0:2]`, `$.data[-1:]` for the last item",
          ],
          ["`[a,b]`", "Several keys or positions", "`$.data[0,2]`"],
          [
            "`[?( )]`",
            "Keep items where the filter is true",
            "`$.data[?(@.total > 1000)]`",
          ],
        ],
      },
    },
    {
      heading: "Filters",
      paragraphs: [
        "Inside a filter, `@` is the item being tested. Compare fields with `==`, `!=`, `<`, `<=`, `>` and `>=`, combine conditions with `&&` and `||`, and name a field alone, as in `$.data[?(@.coupon)]`, to find items where it has a value other than null, 0, false or empty text. Strings go in single quotes: `$.data[?(@.customer.address.state == 'Goa')]`. String helpers such as `@.id.startsWith('ord_')` and lengths such as `@.items.length > 1` work too.",
        "An item without the field that `==`, `<` or `>` reads is skipped rather than stopping the whole query, while `@.coupon != 'X'` and `!@.coupon` also match items that have no coupon at all. Filters without parentheses, as the standard RFC 9535 writes them (`[?@.total > 1000]`), are accepted and shown as they were read. The standard's functions, such as `length()` and `match()`, aren't supported, and in longer filters the text `'5'` equals the number 5.",
      ],
    },
    {
      heading: "Safe by design",
      paragraphs: [
        "Many JSONPath tools run filter expressions as JavaScript, which means a pasted expression could run code on the page. Here filters are evaluated by a restricted engine that can compare and read values but can't reach anything outside your data. The JSON and the query stay in your browser and are never uploaded.",
        "Not sure of the path to start from? Open the document in the [JSON Tree Viewer](/tools/json-tree-viewer), select the value you want and copy its JSONPath, then generalise it here, for example by replacing `[0]` with `[*]`.",
      ],
    },
  ],
  useCases: [
    "Writing assertions for API tests and checking them against a real response.",
    "Building extraction rules for monitoring, alerting or integration tools.",
    "Pulling every email, ID or price out of a large JSON export.",
    "Learning JSONPath with live feedback and ready-made examples.",
  ],
  faq: [
    {
      question: "How do I test a JSONPath expression?",
      answer:
        "Paste your JSON, then type the expression. Matching values appear as you type, and you can switch to see their full paths or JSON Pointers instead.",
    },
    {
      question: "How do I filter an array with JSONPath?",
      answer:
        "Use a filter in square brackets with @ for the current item, such as $.data[?(@.total > 1000)]. Combine conditions with && and ||, and quote strings with single quotes.",
    },
    {
      question: "What does $.. mean in JSONPath?",
      answer:
        "Two dots search at every depth. $..email finds every email key anywhere in the document, however deeply it is nested, which is handy when you don't know the exact structure.",
    },
    {
      question: "Why does my expression return nothing?",
      answer:
        "Check that it starts with $ and that key names match exactly, including case. List positions start at 0. Selecting the value in the JSON Tree Viewer shows its exact path.",
    },
  ],
});
