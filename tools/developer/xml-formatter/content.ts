import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your XML, or drop a file such as `.xml`, `.xsd`, `.wsdl`, `.rss` or `.plist`.",
    "If something is wrong, the message under the boxes names the line and how to fix it.",
    "Choose the indentation, and one attribute per line if your tags are long.",
    "Switch to Minify to remove the layout again, then copy or download.",
  ],
  sections: [
    {
      heading: "Formatting that doesn't change your data",
      paragraphs: [
        "In XML, spaces between tags are usually only layout, but spaces next to text can be part of the content. This formatter adds line breaks only between elements that hold other elements. An element with text in it stays exactly as it was, so `<name> Asha </name>` keeps its spaces and a sentence with a bold word isn't split over three lines.",
        'Comments, CDATA sections, the DOCTYPE and references such as `&#8377;` are copied as they are. Where an element says `xml:space="preserve"`, nothing inside it is moved.',
      ],
    },
    {
      heading: "Well formed or valid?",
      paragraphs: [
        "Well-formed XML follows the rules of the language: one root element, every tag closed, attributes in quotes. That is what is checked here, and it is where most errors are. Valid XML also matches a schema or DTD that says which elements are allowed, and for that you need the schema and a tool that reads it.",
      ],
      table: {
        caption: "Common errors and how to fix them",
        head: ["Problem", "Wrong", "Right"],
        rows: [
          ["Plain ampersand", "`<co>A & B</co>`", "`<co>A &amp; B</co>`"],
          ["Tags in the wrong order", "`<b><i>x</b></i>`", "`<b><i>x</i></b>`"],
          ["Attribute without quotes", "`<item id=7/>`", '`<item id="7"/>`'],
          ["HTML space", "`&nbsp;`", "`&#160;`"],
          ["Different capitals", "`<Name>x</name>`", "`<Name>x</Name>`"],
        ],
      },
    },
    {
      heading: "The declaration must come first",
      paragraphs: [
        'A frequent and puzzling error is about the `<?xml version="1.0"?>` line. Nothing may stand before it, not even an empty line or a space. It often happens when a script prints a blank line before the document, or when text is copied with a line break in front. Delete what comes before it and the document is fine.',
      ],
    },
    {
      heading: "Minifying XML",
      paragraphs: [
        "Minify removes line breaks and indentation between elements, which can save a lot in a deeply nested file, and comments too if you tick that box. The size before and after is shown. If the file is sent over the web with gzip the gain is smaller, since repeated spaces compress very well.",
        "To use the data in code rather than read it, convert it with [XML to JSON](/tools/xml-to-json). For web pages, use the [HTML Formatter](/tools/html-formatter), because HTML allows things that XML doesn't.",
      ],
    },
  ],
  useCases: [
    "Developers reading a SOAP response or a payment gateway message.",
    "Finding the one unescaped ampersand that stops a product feed from importing.",
    "Checking a sitemap, RSS feed or Android layout file after editing it by hand.",
    "Comparing two config files once both have the same layout.",
  ],
  faq: [
    {
      question: "How do I format XML online?",
      answer:
        "Paste the XML on the left. The indented version appears on the right, and you can choose two spaces, four spaces or tabs.",
    },
    {
      question: "How do I find the error in my XML?",
      answer:
        "The message gives the line and column of the first error and says what was expected. Fix that one first, as one unclosed tag often causes several more.",
    },
    {
      question: "Can it validate against an XSD?",
      answer:
        "No. It checks that the XML is well formed, not that it follows a schema. You can format the XSD file itself, since it is XML too.",
    },
    {
      question: "Why does some text stay on one line?",
      answer:
        "Because it contains text next to tags, where a new line would add a space that wasn't there. Leaving it alone keeps the content the same.",
    },
    {
      question: "Is my XML uploaded?",
      answer:
        "No. It is read and formatted by your browser, so messages with customer or payment data stay on your device.",
    },
  ],
});
