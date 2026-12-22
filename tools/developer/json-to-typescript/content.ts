import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a JSON sample, such as the response of an API, or drop a file.",
    "Choose TypeScript interfaces or types, a Zod schema or Go structs.",
    "Give the main type a name. The others are named after their keys.",
    "Read through the result, correct what the sample couldn't show, and copy it.",
  ],
  sections: [
    {
      heading: "How the types are worked out",
      paragraphs: [
        "Every object in the JSON becomes a named type. When a list holds several objects, all of them are compared: a key that is missing from some becomes optional, one that is sometimes null gets `| null`, and one with different kinds of values becomes a union. So a longer sample gives better types than a single record.",
        'Objects with the same fields share one type instead of being repeated. If the keys of an object are IDs or dates, as in `{"101": …, "102": …}`, you get a `Record<string, …>` rather than a type with a field for every ID.',
      ],
      table: {
        caption: "The same data in each output",
        head: ["In the JSON", "TypeScript", "Zod", "Go"],
        rows: [
          ["`7`", "`number`", "`z.number().int()`", "`int64`"],
          ["`249.5`", "`number`", "`z.number()`", "`float64`"],
          [
            "Missing in some items",
            "`note?: string`",
            "`.optional()`",
            "`*string`, `omitempty`",
          ],
          ["Sometimes null", "`string | null`", "`.nullable()`", "`*string`"],
          ["Text or number", "`string | number`", "`z.union([…])`", "`any`"],
        ],
      },
    },
    {
      heading: "What a sample can't tell you",
      paragraphs: [
        "Types made from an example describe that example, not the promise of the API. A field that is always null in your sample is typed as `null`, because nothing shows what it holds otherwise. An empty list becomes `unknown[]`. A price that happens to be `99` looks like a whole number, although `99.50` is possible.",
        "Compare the result with the documentation, or paste several records with different contents as one list. If the API has an OpenAPI document, generating types from that is more reliable still.",
      ],
    },
    {
      heading: "Interfaces, Zod or Go?",
      paragraphs: [
        "TypeScript types help while you write code, but they disappear when it runs. If the server sends something else, nothing complains until the value is used. A Zod schema checks the data at the moment it arrives, and gives you the TypeScript type from the same definition. That makes it a good choice for data from outside your own code.",
        "For Go you get structs with `json` tags, field names in the usual style, such as `UserID`, and columns lined up as gofmt does. A pointer marks a value that can be missing or null, so you can tell it from zero or an empty string.",
      ],
    },
    {
      heading: "Before you paste a response",
      paragraphs: [
        "The JSON is read by your browser and isn't sent anywhere. Still, a good habit is to leave out real customer data, as samples tend to end up in tests and tickets. The [Mock Data Generator](/tools/mock-data-generator) can make records that look real.",
        "If the JSON has an error, open it in the [JSON Formatter](/tools/json-formatter) to see it in context. For a schema that works in any language, use the [JSON Schema Generator](/tools/json-schema-generator).",
      ],
    },
  ],
  useCases: [
    "Frontend developers adding types for an API that has none.",
    "Checking webhook data with Zod before it goes into the database.",
    "Go developers writing a client for a JSON API.",
    "Typing a settings or translation file that already exists.",
  ],
  faq: [
    {
      question: "How do I convert JSON to a TypeScript interface?",
      answer:
        "Paste the JSON on the left and keep TypeScript interfaces selected. Each object becomes an exported interface that you can copy into your project.",
    },
    {
      question: "Why is a field typed as null?",
      answer:
        "It was null everywhere in your sample, so its real type is unknown. Add a record where it has a value, or change it by hand, for example to string | null.",
    },
    {
      question: "Should I choose interface or type?",
      answer:
        "For plain data they work the same. Interfaces can be extended and added to later; types can also describe unions. Follow what your project already does.",
    },
    {
      question: "Are dates turned into Date?",
      answer:
        "No, they are typed as string, because JSON has no dates and JSON.parse gives you text. Convert them in your code when you need to calculate with them.",
    },
    {
      question: "Which version of Zod does it work with?",
      answer:
        "The code uses only basic parts that are the same in versions 3 and 4, such as z.object, z.array and z.union.",
    },
  ],
});
