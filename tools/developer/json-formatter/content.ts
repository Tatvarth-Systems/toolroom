import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your JSON into the Input box, or press Sample to try it with example data.",
    "Choose Format for readable, indented output or Minify for the smallest possible version.",
    "Pick 2 spaces, 4 spaces or tabs, and turn on Sort keys if you want properties in alphabetical order.",
    "If the JSON is invalid, read the error and press Go to error to jump straight to the problem.",
    "Copy the result or download it as a `.json` file.",
  ],
  sections: [
    {
      heading: "What a JSON formatter does",
      paragraphs: [
        "JSON (JavaScript Object Notation) is the format most web APIs, configuration files and databases use to exchange data. To save space it is often sent as a single long line, which is hard for people to read. A formatter, also called a beautifier or pretty printer, adds line breaks and indentation so the structure of objects and arrays is easy to follow.",
        "Minifying does the opposite. It strips every space and line break that JSON doesn't need, leaving the data itself as it was, down to the last digit of a long number. That is useful when you paste JSON into an environment variable, a URL or a request body, or when you want to compare payload sizes.",
      ],
    },
    {
      heading: "Validation with errors you can act on",
      paragraphs: [
        "Every time you edit the input, the formatter checks it against the JSON specification. Valid JSON is formatted instantly. Invalid JSON gets a plain-English message with the line and column of the first problem, plus a button that moves your cursor to it.",
        "The most common mistakes are trailing commas after the last item, single quotes instead of double quotes, property names without quotes, comments, and unescaped line breaks inside strings. JavaScript allows most of these, which is why they slip into JSON so often, but strict JSON parsers reject every one of them. The error messages name each of these cases directly.",
      ],
    },
    {
      heading: "Sorting keys and choosing indentation",
      paragraphs: [
        "Sort keys reorders the properties of every object alphabetically, at every level of nesting, while leaving the order of array items untouched. Sorted output makes two versions of the same data much easier to compare in a diff, and it makes it quicker to find a property in a large object.",
        "Two-space indentation is the most common convention for JSON in web projects. Four spaces suit deeply nested data you want to scan quickly, and tabs let each reader choose their own indent width in their editor.",
      ],
    },
    {
      heading: "Private by design",
      paragraphs: [
        "API responses often contain tokens, personal details and internal identifiers. This formatter runs entirely in your browser using its built-in JSON parser, so nothing you paste is uploaded, logged or stored. Once the page has loaded it keeps working offline.",
      ],
    },
  ],
  useCases: [
    "Developers reading API responses and webhook payloads.",
    "Debugging config files that fail to load because of a stray comma.",
    "Minifying JSON before putting it in an environment variable or request.",
    "Sorting keys so two JSON files can be compared in a diff.",
    "QA engineers checking test fixtures and mock data.",
    "Students learning how JSON objects and arrays nest.",
  ],
  faq: [
    {
      question: "Is my JSON sent to a server?",
      answer:
        "No. Formatting and validation happen in your browser. Your data never leaves your device, so it is safe to paste API responses that contain tokens or personal data.",
    },
    {
      question: "Why does it say trailing commas aren't allowed?",
      answer:
        "The JSON standard doesn't allow a comma after the last item in an object or array, even though JavaScript does. Remove the final comma and the JSON will be valid.",
    },
    {
      question: "Can it handle large files?",
      answer:
        "Yes. Files of a few megabytes format quickly on a typical laptop. The real limit is your browser's memory, so very large files may take a moment.",
    },
    {
      question: "Does sorting keys change my data?",
      answer:
        "No. Object properties have no meaningful order in JSON, so sorting only changes how the data is displayed. Array items always keep their original order.",
    },
    {
      question: "Does it support JSON5 or comments?",
      answer:
        "No. The formatter follows standard JSON, which most APIs and tools expect. If your input has comments or unquoted keys, the error message points them out so you can fix them.",
    },
  ],
});
