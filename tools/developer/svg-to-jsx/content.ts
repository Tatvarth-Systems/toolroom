import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste SVG code or drop an `.svg` file. The file name becomes the component name.",
    "Choose a full component, with or without TypeScript, or only the JSX.",
    "For icons, tick Use text colour and Remove width and height, so CSS can control both.",
    "Read any notes under the result, then copy it or download the file.",
  ],
  sections: [
    {
      heading: "Why SVG doesn't work in React as it is",
      paragraphs: [
        "JSX looks like SVG but follows JavaScript's rules. Attribute names with a dash have to be written in camelCase, `class` is a reserved word, and a style must be an object rather than text. Paste an exported icon into a component and you get warnings in the console, or an error if the file starts with an XML line or has a comment in it.",
      ],
      table: {
        caption: "What has to change",
        head: ["SVG", "JSX"],
        rows: [
          ['`stroke-width="2"`', '`strokeWidth="2"`'],
          ['`class="icon"`', '`className="icon"`'],
          ['`style="fill: red"`', '`style={{ fill: "red" }}`'],
          ['`xlink:href="#a"`', '`href="#a"`'],
          ["`<!-- comment -->`", "Removed"],
        ],
      },
    },
    {
      heading: "Icons that follow your text",
      paragraphs: [
        "With `currentColor`, an icon takes the colour of the text around it, including on hover and in dark mode. The option replaces every fill and stroke colour, but leaves `none` and gradients alone. That suits icons in one colour. For a logo or an illustration with several colours, leave it off.",
        "Removing the width and height lets you set the size in CSS or with a prop. If the file has no `viewBox`, one is made from the old size first, as the drawing couldn't scale without it.",
      ],
    },
    {
      heading: "What is cleaned up",
      paragraphs: [
        "Drawing programs such as Inkscape and Illustrator leave their own data in a file. Comments, metadata, private attributes and the XML header are removed, while paths and shapes stay exactly as they are. To make the paths themselves shorter, run the file through SVGO first.",
        "Scripts, event handlers and `javascript:` links are taken out too, and a note tells you when that happened. An SVG is a document that can hold code, so be careful with files from unknown sources.",
      ],
    },
    {
      heading: "Using the component",
      paragraphs: [
        'The component passes its props to the `<svg>` element, so `<ArrowLeft className="size-4" aria-hidden="true" />` works. Use `aria-hidden` when the icon is decoration beside a label, and `role="img"` with an `aria-label` when it stands alone.',
        "Watch out for IDs. Gradients and clip paths are found by ID, and two SVGs on one page with the same ID can end up with the wrong gradient. You get a note when a file contains IDs. To use an image in CSS instead, turn it into a data address with the [Base64 Encoder](/tools/base64-encoder).",
      ],
    },
  ],
  useCases: [
    "React and Next.js developers adding a few icons without another package.",
    "Turning a logo exported from Figma into a component.",
    "Designers handing over icons in a form developers can paste.",
    "Fixing invalid DOM property warnings from an SVG that was pasted in.",
  ],
  faq: [
    {
      question: "How do I use an SVG in React?",
      answer:
        "Paste it here, copy the component into a file such as ArrowLeft.tsx, and import it like any other. If you don't need to style it, an <img> tag with the SVG file works too and keeps your JavaScript smaller.",
    },
    {
      question: "Why has the xmlns attribute gone?",
      answer:
        "An SVG inside a page doesn't need it. It only matters in a separate .svg file, so add it back if you save the markup as one.",
    },
    {
      question: "Does it work with React Native?",
      answer:
        "Not directly. React Native needs the components of react-native-svg, such as Path with a capital letter, instead of the lowercase tags used here.",
    },
    {
      question: "Why does my icon turn into a solid shape with currentColor?",
      answer:
        "Shapes that had different colours now all have the same one, so they merge. Turn the option off, or set the background shape to none by hand.",
    },
    {
      question: "Is my SVG uploaded?",
      answer:
        "No. The conversion and the preview both happen in your browser, so unreleased artwork stays with you.",
    },
  ],
});
