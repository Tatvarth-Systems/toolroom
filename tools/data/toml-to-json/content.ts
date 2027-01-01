import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the direction: TOML → JSON or JSON → TOML.",
    "Paste the file or drop it onto the input.",
    "If there is an error, go to the line and column in the message.",
    "Copy or download the result, or press Swap to convert it back.",
  ],
  sections: [
    {
      heading: "Where TOML is used",
      paragraphs: [
        "TOML is a format for settings that people edit by hand. Rust projects have a `Cargo.toml`, Python projects a `pyproject.toml`, and tools such as Netlify, Hugo and Cloudflare's Wrangler read it as well. It looks like an old INI file, but has clear rules for text, numbers, dates and lists.",
        "Programs and scripts often prefer JSON. Converting shows you exactly how a file is understood, which is also the quickest way to find a setting that ended up in the wrong section.",
      ],
      table: {
        caption: "How TOML is written in JSON",
        head: ["TOML", "JSON"],
        rows: [
          ["`port = 8080`", '`"port": 8080`'],
          ["`[server]`", '`"server": { … }`'],
          ["`[[user]]`, used twice", '`"user": [{ … }, { … }]`'],
          ["`a.b = 1`", '`"a": { "b": 1 }`'],
          ["`day = 2026-01-31`", '`"day": "2026-01-31"`'],
        ],
      },
    },
    {
      heading: "The mistake behind most surprises",
      paragraphs: [
        "In TOML, everything after a `[section]` line belongs to that section until the next one starts. A setting added at the end of the file therefore lands in the last section, however far away its heading is. Settings for the top level have to stand before the first heading.",
        "Double brackets are different from single ones. `[user]` is one table and may appear only once, while each `[[user]]` adds another item to a list. The JSON makes the difference easy to see.",
      ],
    },
    {
      heading: "What can't be carried over",
      paragraphs: [
        "Comments are lost in both directions, as JSON has no place for them. JSON has no dates either, so they become text, and `inf` and `nan` become null with a note. Large whole numbers keep all their digits in the JSON text, but a JavaScript program that reads them may still round them.",
        "In the other direction, TOML has no null. A key with null is left out and named in a note, while a null inside a list is reported as an error. The top level must be an object, because TOML is made of names and values.",
      ],
    },
    {
      heading: "TOML, YAML or JSON?",
      paragraphs: [
        "TOML is easiest to read when settings are fairly flat. With deep nesting, its headings get long and YAML is more comfortable. JSON is the best choice when only programs read the file. Usually the tool you use decides for you.",
        "For the other formats, see [YAML to JSON](/tools/yaml-to-json) and [XML to JSON](/tools/xml-to-json), or tidy the result with the [JSON Formatter](/tools/json-formatter).",
      ],
    },
  ],
  useCases: [
    "Checking that a setting in `pyproject.toml` is in the section you meant.",
    "Reading a `Cargo.toml` from a script that only understands JSON.",
    "Moving the settings of a tool from JSON to TOML so they can have comments.",
    "Finding the line that makes a build tool refuse a config file.",
  ],
  faq: [
    {
      question: "How do I convert TOML to JSON?",
      answer:
        "Paste the TOML on the left. If it is valid, the JSON appears on the right with the indentation you choose, or minified.",
    },
    {
      question: "How do I check whether a TOML file is valid?",
      answer:
        "Paste it in. You see Valid TOML when it can be read, or the first error with its line and column. The check follows TOML 1.1 of December 2025, so a program that only knows 1.0 may still refuse line breaks inside `{ }`, `\\e` or a time without seconds. It can't tell whether a tool knows the setting names you used.",
    },
    {
      question:
        "Why do I get an error about a key or table that already exists?",
      answer:
        "TOML allows each key and each [table] heading only once. Merge the two sections, or use double brackets if you wanted a list.",
    },
    {
      question: "Why did 1.0 become 1?",
      answer:
        "JSON doesn't separate whole numbers from decimals, so both mean the same. If the file goes back to TOML for a strict program, check such values and add the .0 again.",
    },
    {
      question: "Do my settings leave my computer?",
      answer:
        "No, the conversion runs in your browser. Config files often hold passwords or tokens, so that matters here.",
    },
  ],
});
