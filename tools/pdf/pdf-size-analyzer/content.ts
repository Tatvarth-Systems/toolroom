import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop the PDF that seems too large onto the box. Measuring starts by itself.",
    "Read the bar at the top to see what the space goes to.",
    "Look at What would help for the step that saves the most.",
    "Check the heaviest pages and the list of pictures to find single culprits.",
  ],
  sections: [
    {
      heading: "Three pages, thirty megabytes",
      paragraphs: [
        "The number of pages says little about the size of a PDF. A novel fits into one megabyte, and a flyer with a single photo can take thirty. What counts is what lies inside, and most programs don't show you that.",
        "This tool opens the file and weighs its parts. You see how much goes to pictures, fonts, text, attached files and things that nobody needs, and which pages are the heavy ones.",
      ],
      table: {
        caption: "Usual causes and what to do",
        head: ["What is large", "Usual reason", "What helps"],
        rows: [
          [
            "Pictures",
            "Phone photos or scans with too many dots",
            "Compressing the file",
          ],
          ["Fonts", "Many fonts, or whole ones", "Exporting with fewer fonts"],
          [
            "Text and drawings",
            "Detailed maps and technical drawings",
            "Turning such pages into pictures",
          ],
          [
            "Program data",
            "A design program saved its own copy",
            "Tidying up without quality loss",
          ],
          [
            "Leftovers",
            "Earlier versions stayed inside",
            "Tidying up without quality loss",
          ],
        ],
      },
    },
    {
      heading: "What dots per inch tell you",
      paragraphs: [
        "For every picture you see how many dots it has for each inch it takes up on the page. About 150 look fine on a screen, and 200 to 300 are what good printing uses. A small logo that is stored with 1200 dots per inch carries far more detail than anyone will ever see.",
        "The table marks pictures above 200 dots per inch. If they make up much of the file, [Compress PDF](/tools/compress-pdf) will shrink it without a visible difference in most cases. If all of them are below that, only lower quality or fewer pages will help.",
      ],
    },
    {
      heading: "How the weights are worked out",
      paragraphs: [
        "Sizes are those of the packed data as it lies in the file, so the parts add up to the size you see in your folder. A logo or font that several pages share is split evenly between them, which is why a page can weigh less than the pictures on it.",
        "Leftovers are parts that no page and no setting refers to any more. They can hold content that somebody believed was deleted, so a file with many leftovers deserves a clean-up before you pass it on.",
      ],
    },
  ],
  useCases: [
    "Finding the one page that makes a presentation too large to send.",
    "Checking whether pictures were exported with sensible sharpness.",
    "Deciding between compressing a file and exporting it again.",
    "Spotting attached files or old content before a document is shared.",
  ],
  faq: [
    {
      question: "Why is my PDF so large when it only has text?",
      answer:
        "Look at the fonts. A program may store whole fonts with thousands of letters, sometimes several megabytes each. It can also be a scan, where every page is a photo even though it looks like text.",
    },
    {
      question: "Does this tool change my file?",
      answer:
        "No, it only reads it. The suggestions lead to other tools here that make a new, smaller file and leave the original alone.",
    },
    {
      question: "What is in the part called page list, links and the rest?",
      answer:
        "It is the frame that holds a PDF together: the list of pages, links, bookmarks, form fields and the index that says where each part starts. In small text files this can be the largest share, and that is normal.",
    },
    {
      question: "Can I use it for confidential documents?",
      answer:
        "Yes. The file is read by your browser on your own device and isn't sent anywhere.",
    },
  ],
});
