import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste a sample of your JSON, such as an API response or a few records, or drop a `.json` file.",
    "If the JSON is a list of records, tick Each list item is a sample to get a schema for one record.",
    "Choose the draft and the options: required fields, formats, whether extra keys are allowed, and examples.",
    "Copy or download the schema, then add descriptions and tighten any rules your data needs.",
  ],
  sections: [
    {
      heading: "A schema from real data, in seconds",
      paragraphs: [
        "JSON Schema describes what valid JSON looks like: which keys an object has, their types, which are required and what format strings follow. It powers request validation in APIs, form generation, editor autocompletion for config files, OpenAPI documentation and contract tests. Writing one by hand for a large payload is slow and easy to get wrong, so the usual approach is to generate a first draft from real examples and refine it.",
        "Paste a response and the generator walks every value. Nested objects get their own `properties`, lists get an `items` schema built from every item in them, and whole numbers are typed as `integer` while decimals become `number`.",
      ],
    },
    {
      heading: "More samples give a better schema",
      paragraphs: [
        'One example can\'t show which fields are optional. Give the generator several records, as a list, and it merges them: a key is only listed in `required` when every record has it, and a field that is sometimes a string and sometimes `null` gets `"type": ["string", "null"]`. If any record has a decimal, the field becomes `number`.',
        "Formats are only added when every string seen at that place matches, so one free-text value in a date column means no `date` format. The formats detected are `date-time`, `date`, `email`, `uri`, `uuid` and `ipv4`.",
      ],
      table: {
        caption: "Generator options",
        head: ["Option", "Effect on the schema"],
        rows: [
          [
            "Draft",
            "Sets `$schema` to draft 2020-12 or draft-07; pick what your validator supports",
          ],
          [
            "Required fields",
            "Lists keys present in every sample under `required`",
          ],
          [
            "Detect formats",
            "Adds `format` for dates, emails, URLs, UUIDs and IP addresses",
          ],
          [
            "No extra keys",
            "Adds `additionalProperties: false` so unknown keys fail validation",
          ],
          [
            "Add examples",
            "Adds the first value seen under `examples`, useful for documentation",
          ],
        ],
      },
    },
    {
      heading: "Review before you rely on it",
      paragraphs: [
        "A generated schema describes your samples, not your intentions. Before using it to reject requests, check the parts samples can't reveal: allowed values (`enum`), number ranges, string lengths and patterns, and which optional fields are truly optional. Adding a `description` to each property turns the schema into documentation too.",
        "To find your way around a large sample first, open it in the [JSON Tree Viewer](/tools/json-tree-viewer). Your JSON is processed in your browser and never uploaded, so it is safe to use real production payloads.",
      ],
    },
  ],
  useCases: [
    "Creating request and response schemas for an API or OpenAPI document.",
    "Adding validation to a config file format so editors can autocomplete it.",
    "Writing contract tests that fail when a partner's API changes shape.",
    "Documenting the structure of a JSON export for another team.",
  ],
  faq: [
    {
      question: "How do I generate a JSON Schema from JSON?",
      answer:
        "Paste sample JSON here. The schema appears straight away with types, nested properties, required fields and string formats, ready to copy or download as a .schema.json file.",
    },
    {
      question: "Which JSON Schema draft should I use?",
      answer:
        "Use 2020-12 if your validator supports it, as it is the current version. Choose draft-07 for older tools; many validators and editors still default to it.",
    },
    {
      question: "How are required fields decided?",
      answer:
        "A key is required when every object at that place in your samples has it. With a single sample every key is required, so paste several records to find the optional ones.",
    },
    {
      question: "Can it validate JSON against a schema?",
      answer:
        "No. This tool creates schemas from examples. Validate with your project's validator, such as Ajv in JavaScript or jsonschema in Python, which support both drafts.",
    },
  ],
});
