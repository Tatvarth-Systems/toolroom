import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a photo, logo or screenshot on the page, or paste one.",
    "Read the main colors with their HEX codes, the most common first.",
    "Move the slider to get between 2 and 12 colors.",
    "Click a spot in the picture if you need the color of exactly that point.",
  ],
  sections: [
    {
      heading: "Two ways to get a color",
      paragraphs: [
        'The list answers the question "which colors make up this picture?". It looks at the whole image, groups similar shades and shows how much of the picture each group covers. The spot picker answers a different one: "what color is this button?". Click it, or move the marker with the arrow keys, and you get that one pixel.',
        "For a logo, use the picker. Its edges are blended with the background, so click in the middle of a flat area. For a mood board or a website theme, use the list.",
      ],
    },
    {
      heading: "How the main colors are found",
      paragraphs: [
        "Counting pixels alone gives poor palettes. In a holiday photo you would get six shades of sky and miss the red umbrella. This tool gives extra weight to colors that differ from the ones already found, so small accents have a chance too. Differences are measured in OKLab, a color space that follows human vision.",
        "Every color in the list comes from a narrow range of nearly equal pixels, so it matches your picture to within a step you can hardly see. Many tools show the average of a whole group instead, which often looks muddy. The result is also the same every time you open the same file.",
      ],
      table: {
        caption: "How many colors to ask for",
        head: ["Picture", "Colors", "Why"],
        rows: [
          ["Logo or icon", "2 to 4", "More only adds blended edges"],
          ["Product photo", "4 to 6", "Product, background, one accent"],
          ["Landscape or interior", "6 to 8", "Room for light and shade"],
          ["Artwork or pattern", "8 to 12", "Many separate colors"],
        ],
      },
    },
    {
      heading: "When a color looks wrong",
      paragraphs: [
        "A photo never shows the true color of a thing. Warm lamps turn white walls yellow, and shade makes them blue. If you want to match a wall paint or a fabric, take the picture in daylight and treat the result as a hint.",
        "JPG files also shift colors slightly, above all around sharp edges. If a brand has a style guide, take the HEX code from there. Once you have a color you like, the [Color Scale Generator](/tools/color-scale-generator) turns it into lighter and darker shades.",
      ],
    },
  ],
  useCases: [
    "Finding the HEX codes of a logo when the brand guide is missing.",
    "Building a website or presentation around a single strong photo.",
    "Matching the text color of a social post to the picture in it.",
    "Copying the color of a button from a screenshot.",
  ],
  faq: [
    {
      question: "Is my picture uploaded?",
      answer:
        "No. The picture is opened and measured by your browser. It never leaves your device, so you can use unpublished designs and client files.",
    },
    {
      question: "Which image formats work?",
      answer:
        "JPG, PNG, WebP, GIF, AVIF and HEIC, the format of iPhone photos. A HEIC photo takes a few seconds longer to open outside Safari, because the page has to unpack it itself.",
    },
    {
      question: "What do the percentages mean?",
      answer:
        "They show which part of the picture is closest to each color. Transparent areas don't count, so a logo without a background gives only the colors of the logo.",
    },
    {
      question: "Can I take colors from a website?",
      answer:
        "Yes. Take a screenshot and paste it here with Ctrl + V or ⌘ + V, then click the part you want.",
    },
  ],
});
