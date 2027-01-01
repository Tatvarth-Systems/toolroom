import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your list with one item on each line, or open a text or CSV file.",
    "Pick what to sort by: alphabetical, the number in each line, line length, random order or simply reversed.",
    "Choose the direction and tick the extras you need, such as removing blank lines or duplicates.",
    "Copy the sorted list or download it. For a new random order, press Shuffle again.",
  ],
  sections: [
    {
      heading: "Alphabetical order that reads the way people expect",
      paragraphs: [
        "A plain computer sort compares character codes, which is why many tools put `Zebra` before `apple` and `item 10` before `item 2`. This tool sorts the way a dictionary or a file manager does. Capital and small letters sort together, accented letters sit next to their plain forms (`Émile` beside `Emma`, not after `Z`), and with Numbers in order on, the digits inside a line are read as whole numbers, so `Chapter 2` comes before `Chapter 10`.",
        "Untick Ignore case and lines that differ only by capitals are ordered with the capital first, as in `Apple, apple, Banana`, and Remove duplicates then keeps both. Hindi, Marathi, Tamil and other scripts sort in their own alphabetical order, and mixed lists keep each script together.",
        "Sort by last word compares the final word of each line first, which puts a list of full names in surname order without splitting them into columns: `Ravi Kumar`, `Arjun Mehta`, `Priya Sharma`.",
      ],
    },
    {
      heading: "Sorting by number, length or at random",
      paragraphs: [
        "Number in the line finds the first number in each line and sorts by its value, so a list of prices, scores or distances lands in true numeric order. Units are not read, so `900 KB` counts as more than `2 GB`. It understands thousands separators in Indian and international style (`1,25,000` and `125,000`), decimals and minus signs, so `-5 °C` sorts below `3 °C`. A hyphen joined to a word, as in `SKU-42`, isn't treated as a minus. Lines without any number go to the end in both directions, and the summary says how many there were.",
        "Line length sorts from shortest to longest, counting an emoji or an accented letter as one character, which helps when you need to find the longest product names or fit options into a narrow menu. Random order shuffles the lines using your browser's cryptographic random generator, with every order equally likely; press Shuffle again for a new one. Reverse current order flips the list exactly as it is, without sorting it first.",
      ],
      table: {
        caption: "The same list sorted three ways",
        head: ["Alphabetical", "Number in the line", "Line length"],
        rows: [
          ["`Bag ₹1,299`", "`Pen ₹20`", "`Pen ₹20`"],
          ["`Notebook ₹60`", "`Notebook ₹60`", "`Bag ₹1,299`"],
          ["`Pen ₹20`", "`Bag ₹1,299`", "`Notebook ₹60`"],
        ],
      },
    },
    {
      heading: "Tidying the list while you sort",
      paragraphs: [
        "Trim spaces removes spaces and tabs at the start and end of every line, so a stray indent doesn't send an item to the top. Remove blank lines drops empty lines, which would otherwise all gather at the start of an A to Z list. Remove duplicates keeps the first copy of each line and counts the rest, matching case only if Ignore case is off.",
        "The result keeps the line endings of your original text, so a list from Windows stays a Windows list. For more control over repeats, such as keeping the last copy or listing only the lines that repeat, use [Remove Duplicate Lines](/tools/remove-duplicate-lines). To see which items two lists share, use [Compare Two Lists](/tools/compare-two-lists). Sorting a table by one of its columns is easier in the [CSV Viewer](/tools/csv-viewer), which keeps each row together.",
      ],
    },
  ],
  useCases: [
    "Teachers putting a class list in alphabetical order by surname.",
    "Shop owners sorting a price list from cheapest to most expensive.",
    "Developers sorting lists of imports, keys or file names before a commit.",
    "Shuffling names for a fair speaking order, quiz questions or seating.",
  ],
  faq: [
    {
      question: "How do I sort a list alphabetically?",
      answer:
        "Paste the list with one item per line and keep Alphabetical and A to Z selected. The sorted list appears on the right, ready to copy or download.",
    },
    {
      question: "Why does item 10 come after item 2?",
      answer:
        "Numbers in order is on, so digits inside a line are read as whole numbers. Untick it to sort character by character, which puts item 10 before item 2.",
    },
    {
      question: "Can I sort lines by the number in them?",
      answer:
        "Yes. Choose Number in the line. The first number in each line is used, including amounts with commas such as 1,25,000, and lines without a number go last.",
    },
    {
      question: "Is the random shuffle fair?",
      answer:
        "Yes. It uses your browser's cryptographic random numbers and the Fisher–Yates method, so every possible order is equally likely.",
    },
    {
      question: "Is my list uploaded anywhere?",
      answer:
        "No. Sorting runs in your browser and nothing you paste or open is sent to a server or saved, so it is safe for customer and staff lists.",
    },
  ],
});
