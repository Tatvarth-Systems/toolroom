import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the direction: YAML → JSON or JSON → YAML.",
    "Paste your YAML or JSON, or drop a `.yaml`, `.yml` or `.json` file onto the input.",
    "Pick the indentation for the output.",
    "If there is an error, read the line and column in the message and fix the input.",
    "Copy or download the result, or press Swap to send it back the other way.",
  ],
  sections: [
    {
      heading: "YAML and JSON describe the same data",
      paragraphs: [
        "YAML and JSON hold the same kinds of things: objects (mappings), lists (sequences), text, numbers, true and false, and null. YAML is written for people, with indentation instead of brackets and room for comments, which is why Kubernetes, Docker Compose, GitHub Actions, OpenAPI and most CI systems use it for configuration. JSON is stricter and easier for programs to read, which is why APIs and many libraries want it.",
        "Converting between them lets you validate a config with a JSON tool, feed YAML into code that only reads JSON, or turn a JSON response into a readable YAML file you can annotate. Every conversion here runs on your device with a full YAML 1.2 parser. The few things only YAML has, such as `.inf` and tags like `!Ref`, are named in a note when they are lost.",
      ],
    },
    {
      heading: "Anchors, merge keys and several documents",
      paragraphs: [
        "YAML can reuse a block of settings: mark it with an anchor such as `&defaults` and repeat it with an alias such as `*defaults`. JSON has no such feature, so the converter copies the anchored value into every place it is used. Merge keys (`<<: *defaults`), common in Docker Compose and CI files, are applied as well, so the resulting JSON shows the settings each section really ends up with.",
        "A YAML file can contain several documents separated by `---`, as Kubernetes manifests often do. When the input has more than one, the JSON output is an array with one item per document, in order. Comments are dropped, because JSON has nowhere to keep them.",
      ],
    },
    {
      heading: "Values that change type",
      paragraphs: [
        "In YAML, unquoted values are interpreted: `true` is a boolean, `8080` is a number and `null` or `~` is null. The parser follows YAML 1.2, where `yes`, `no`, `on` and `off` are plain text rather than booleans, which avoids the well-known problem of the country code `NO` turning into `false`. Dates such as `2026-01-01` are kept as text in the JSON.",
        'Going from JSON to YAML, strings that YAML would otherwise read differently are quoted automatically, including words such as `NO` and `12:30` that only programs with the older YAML 1.1 misread. The string `"123"` is written as `"123"` so it stays a string, and text containing `: ` or a leading `#` is quoted so it doesn\'t break the file.',
      ],
      table: {
        caption: "How some YAML values come out in JSON",
        head: ["YAML", "JSON"],
        rows: [
          ["`port: 8080`", '`"port": 8080`'],
          ['`pin: "011234"`', '`"pin": "011234"`'],
          ["`enabled: yes`", '`"enabled": "yes"`'],
          ["`value: ~`", '`"value": null`'],
        ],
      },
    },
    {
      heading: "Errors you can find",
      paragraphs: [
        "Most YAML mistakes are about indentation: a list item one space out of line, a tab instead of spaces, or a value that starts a new mapping by accident. When the input can't be read, the message says what went wrong and gives the line and column. JSON errors work the same way. For a closer look at JSON, use the [JSON Formatter](/tools/json-formatter), and for XML feeds there is the [XML to JSON](/tools/xml-to-json) converter.",
      ],
    },
  ],
  useCases: [
    "DevOps engineers checking what a Kubernetes or Docker Compose file really contains after anchors and merges.",
    "Developers turning an OpenAPI spec written in YAML into JSON for a code generator.",
    "Converting a JSON settings file into YAML so it can carry comments.",
    "Validating YAML before committing it, to catch indentation mistakes early.",
    "Students comparing the two formats side by side.",
  ],
  faq: [
    {
      question: "How do I convert YAML to JSON?",
      answer:
        "Leave the direction on YAML → JSON, paste the YAML or open the file, and the JSON appears straight away. Copy it or download it as a .json file.",
    },
    {
      question: "Can it convert JSON back to YAML?",
      answer:
        "Yes. Choose JSON → YAML, or press Swap after converting to send the result back the other way. You can choose two or four spaces of indentation.",
    },
    {
      question: "What happens to comments in my YAML?",
      answer:
        "They are left out of the JSON, because JSON has no comments. If you convert back to YAML, the comments won't return, so keep your original file.",
    },
    {
      question: "Why did my YAML file become an array?",
      answer:
        "It contains more than one document, separated by ---. Each document becomes one item in the array, in the order they appear.",
    },
    {
      question: "Is it safe to paste config files with secrets?",
      answer:
        "The conversion runs only in your browser and nothing is uploaded. Still follow your team's rules on handling secrets, and remove passwords and keys when you don't need them.",
    },
  ],
});
