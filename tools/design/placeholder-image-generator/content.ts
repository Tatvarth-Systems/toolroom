import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick a common size or type your own.",
    "Choose a color and a style, and add a text if you like.",
    "Save the picture as PNG or SVG.",
    "Or copy the HTML or CSS, which needs no file at all.",
  ],
  sections: [
    {
      heading: "Why not simply use a link",
      paragraphs: [
        "There are websites that send you a gray box for any address you type. That is handy until the service is slow, shuts down or changes its rules. Then the boxes disappear from your demo, sometimes right in the middle of a meeting.",
        "The code from this page contains the whole picture. It works on a plane, in a test without network access and years from now. It is only a few hundred characters long, because the box is described as shapes and not stored as pixels.",
        "It also keeps your visitors to yourself. A picture from another website tells that site who opened your page, even if it is only a gray box.",
      ],
    },
    {
      heading: "Which format to use",
      paragraphs: [
        "In code, take the HTML or CSS version. In design programs, SVG stays sharp and its color can be changed. PNG is for everything else, such as a content system that only accepts pictures, or a test for uploads.",
      ],
      table: {
        caption: "Common sizes for websites",
        head: ["Used for", "Pixels", "Shape"],
        rows: [
          ["Link preview", "1200 × 630", "About 1.9:1"],
          ["Photo in an article", "1200 × 800", "3:2"],
          ["Card in a list", "600 × 400", "3:2"],
          ["Product picture", "600 × 600", "1:1"],
          ["Profile picture", "128 × 128", "1:1"],
          ["Story", "1080 × 1920", "9:16"],
        ],
      },
    },
    {
      heading: "Placeholders that help the design",
      paragraphs: [
        "Use the real size from the start. If a box has the wrong shape, the layout will jump when the final picture arrives. The [Aspect Ratio Calculator](/tools/aspect-ratio-calculator) helps you find a matching height.",
        "Write what belongs there instead of the size, for example “Team photo” or “Product from above”. Then everybody knows which pictures are still missing. Use a quiet color for drafts, so that nobody takes the box for a finished picture.",
        "Before you publish, search your code for `data:image/svg+xml` to find boxes you forgot. For text that isn't written yet, there is the [Lorem Ipsum Generator](/tools/lorem-ipsum-generator).",
      ],
    },
  ],
  useCases: [
    "Building a page before the photos are ready.",
    "Showing clients where pictures will go, and which ones.",
    "Testing how a gallery copes with different shapes.",
    "Creating files of an exact size to test an upload.",
  ],
  faq: [
    {
      question: "Can I use the pictures in commercial projects?",
      answer:
        "Yes. They consist of a color, simple shapes and your own text. You don't need to name a source.",
    },
    {
      question: "Why is the alt text empty?",
      answer:
        "A gray box tells a blind visitor nothing, so screen readers should skip it. Write a proper description when the real picture goes in.",
    },
    {
      question: "Does the HTML version work in emails?",
      answer:
        "Mostly not. Many email programs block pictures written directly into the code. Upload the PNG and link to it instead.",
    },
    {
      question: "Which font does the text use?",
      answer:
        "The standard font of the device. In the PNG it is fixed, while the SVG and the code may look slightly different on another system.",
    },
  ],
});
