import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop files or a whole folder on the page.",
    "Type the new name and add parts such as the number, the date or the old name.",
    "Or leave it as it is and only find and replace a word.",
    "Check old and new names side by side in the table.",
    "Save the renamed copy as a ZIP, or as a folder in Chrome and Edge.",
  ],
  sections: [
    {
      heading: "Build names from parts",
      paragraphs: [
        "Cameras, scanners and phones name files for themselves: `IMG_4032.JPG`, `Scan0007.pdf`. A name such as `Goa 012.jpg` tells people what they get. Type the words you want and add parts in curly brackets, which are filled in for each file.",
        "The number follows the order you choose. Sorted by old name, `2` comes before `10`, as you would expect.",
      ],
      table: {
        caption: "Patterns for a photo IMG_4032.JPG from the folder Beach",
        head: ["Pattern", "New name"],
        rows: [
          ["Goa {n}", "Goa 01.JPG"],
          ["{date} {name}", "2026-11-14 IMG_4032.JPG"],
          ["{folder}-{n}", "Beach-01.JPG"],
          ["{year}-{month} trip {n}", "2026-11 trip 01.JPG"],
        ],
      },
    },
    {
      heading: "Dates from the photo itself",
      paragraphs: [
        "The date that a folder shows is often wrong for photos, because copying or editing can change it. Most cameras and phones also write the moment a photo was taken into the file. Press Use the date taken, and the tool reads it from JPG, HEIC, PNG, WebP and AVIF files. Photos without it fall back to the date of their last change.",
        "Names that start with year, month and day sort by time on their own, on every device.",
      ],
    },
    {
      heading: "Clashes are solved before you save",
      paragraphs: [
        "If two files in a folder would get the same name, the second gets a number behind it. Characters that Windows refuses are replaced. Both are marked in the table, so nothing changes behind your back. To check a folder for such names only, use the [File Name Checker](/tools/file-name-checker).",
      ],
    },
    {
      heading: "Why you get a copy",
      paragraphs: [
        "A wrong pattern can turn five hundred good names into five hundred bad ones, and undoing that by hand is no fun. So your originals keep their names, and the renamed files are saved next to them. Look through the copy, then delete the old files yourself. The list of old and new names is there as CSV, in case you need to find something later.",
      ],
    },
  ],
  useCases: [
    "Numbering photos of an event before sharing them.",
    "Putting the date in front of scanned bills and letters.",
    "Removing a word or a prefix from hundreds of downloads.",
    "Giving product pictures names that a shop system accepts.",
  ],
  faq: [
    {
      question: "Are my files uploaded to be renamed?",
      answer:
        "No. The names are worked out in your browser, and the copy is made on your device.",
    },
    {
      question: "Does renaming change the content or the quality?",
      answer:
        "No. Each file is copied byte for byte. Only its name is different.",
    },
    {
      question: "Can I change the file type, such as HEIC to JPG?",
      answer:
        "Not by renaming, since only the letters would change and not the picture. Use a converter such as [HEIC to JPG](/tools/heic-to-jpg) for that.",
    },
    {
      question: "Can I use regular expressions?",
      answer:
        "Yes. Tick Regular expression, and refer to groups with `$1` and `$2`. For example, `(\\w+), (\\w+)` with `$2 $1` turns “Rao, Asha” into “Asha Rao”.",
    },
    {
      question: "Are folders renamed too?",
      answer:
        "No. Files stay in their folders, and the folders keep their names.",
    },
  ],
});
