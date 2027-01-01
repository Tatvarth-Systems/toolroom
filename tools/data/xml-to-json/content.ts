import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the direction: XML → JSON or JSON → XML.",
    "Paste the XML or JSON, or drop a file such as `.xml`, `.rss` or `.json` onto the input.",
    "Pick how attributes are named, and whether numbers and true or false should be typed.",
    "For JSON → XML, set the root element name and whether to include the XML declaration.",
    "Copy or download the result. Swap sends it back the other way.",
  ],
  sections: [
    {
      heading: "How XML maps onto JSON",
      paragraphs: [
        "XML and JSON both describe nested data, but XML has things JSON lacks: attributes, mixed text and elements, and repeated elements with the same name. A converter has to pick a convention for each. This one uses the widely used approach that most libraries and APIs follow, so the JSON will look familiar.",
        'Each element becomes a key. An element that appears more than once in the same parent becomes an array, so two `<order>` elements give `"order": [...]`. Attributes become keys with a prefix, `@id` by default, so they can\'t clash with child elements of the same name. When an element has both attributes and text, the text goes under `#text`.',
      ],
      table: {
        caption: "Examples of the conversion with the default settings",
        head: ["XML", "JSON"],
        rows: [
          ["`<name>Pens</name>`", '`"name": "Pens"`'],
          [
            '`<price currency="INR">25</price>`',
            '`"price": {"@currency": "INR", "#text": 25}`',
          ],
          ["`<tag>a</tag><tag>b</tag>`", '`"tag": ["a", "b"]`'],
          ["`<note/>`", '`"note": ""`'],
        ],
      },
    },
    {
      heading: "Options for XML → JSON",
      paragraphs: [
        "With Numbers and true / false ticked, plain numbers such as `120` become JSON numbers and the words `true` and `false` become booleans. Values with leading zeros, such as `011234`, codes like `12E5` and very long digit strings stay as text so nothing is lost. Untick it to keep every value as text. Spaces and line breaks at the ends of a value are removed either way.",
        "Leave out attributes gives simpler JSON when attributes only carry metadata you don't need. Drop namespace prefixes turns `soap:Body` into `Body`, which makes SOAP responses and Office or RSS files much easier to work with. Comments, processing instructions and the `<?xml ?>` declaration are left out of the JSON.",
        "Because one element and two elements of the same name convert differently (a value versus an array), code that reads the JSON should be ready for both, or check the feed you are working with first.",
      ],
    },
    {
      heading: "Building XML from JSON",
      paragraphs: [
        "Going the other way, keys that start with the attribute prefix are written as attributes and `#text` is written as the element's text, so data converted from XML to JSON comes back in the same shape. Running text with tags inside it does not: JSON keeps the text and the tags, but not where each tag stood. An array is written as the same element repeated. XML needs a single root element, so if the JSON has more than one top-level key, or is an array, it is wrapped in the root element you name.",
        "Keys that aren't valid element names, such as `unit price` or `2fa`, are adjusted to `unit_price` and `_2fa`. The characters `&`, `<` and `>` in values are escaped so the XML stays valid.",
      ],
    },
    {
      heading: "Validation and privacy",
      paragraphs: [
        "XML is checked before it is converted. A missing closing tag, a second root element, a stray `&` or an unquoted attribute is reported with its line and column instead of producing half a result. Everything runs in your browser and the parser never fetches external files, so feeds, invoices and SOAP payloads stay on your device. For flat records, [JSON to CSV](/tools/json-to-csv) can take the result into a spreadsheet, and [YAML to JSON](/tools/yaml-to-json) handles config files.",
      ],
    },
  ],
  useCases: [
    "Developers reading SOAP or legacy API responses in a modern JavaScript app.",
    "Analysts turning XML exports from accounting or ERP software into JSON, then into a spreadsheet.",
    "Converting RSS or Atom feeds into JSON to use in a website or script.",
    "Producing XML from JSON for a system that only accepts XML uploads.",
    "Checking whether an XML file is well formed before sending it to someone else.",
  ],
  faq: [
    {
      question: "How do I convert XML to JSON?",
      answer:
        "Leave the direction on XML → JSON and paste the XML or open the file. The JSON appears immediately, and you can copy it or download it as a .json file.",
    },
    {
      question: "What happens to XML attributes?",
      answer:
        "They become keys with a prefix, @id by default, next to the element's children. You can choose another prefix or leave attributes out completely.",
    },
    {
      question: "Why is one element an object and another an array?",
      answer:
        "An element that appears once becomes a single value, while one that repeats becomes an array. That is how most XML-to-JSON converters work, so check how many items a feed can have.",
    },
    {
      question: "Can I convert JSON back to XML?",
      answer:
        "Yes. Choose JSON → XML or press Swap. Keys with the attribute prefix become attributes, #text becomes element text, and arrays become repeated elements.",
    },
    {
      question: "Is my XML uploaded?",
      answer:
        "No. Validation and conversion happen in your browser, so invoices, feeds and API payloads never leave your device.",
    },
  ],
});
