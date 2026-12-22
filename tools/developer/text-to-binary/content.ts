import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Text → bytes or Bytes → text.",
    "Pick a format: binary, hex, decimal, octal or Base32.",
    "Type or paste. Bytes can be separated by spaces, commas or new lines, or run together.",
    "Read the table below the result to see which bytes belong to which character.",
    "Copy the result, or press Swap to convert it back.",
  ],
  sections: [
    {
      heading: "How text becomes ones and zeros",
      paragraphs: [
        "Computers store text as numbers. Each character has a number, called a code point, and an encoding turns that number into bytes of eight bits. The letter A is number 65, which is `01000001` in binary, `41` in hex and `101` in octal. They are the same value written in different bases. To convert a number rather than text, use the [Number Base Converter](/tools/number-base-converter).",
        "This tool uses UTF-8, the encoding used by almost every web page and modern file. For English letters, digits and common punctuation, UTF-8 is identical to ASCII: one character, one byte. That is why an ASCII to binary table and this converter agree for plain English text.",
      ],
      table: {
        caption: "Characters and their UTF-8 bytes",
        head: ["Character", "Hex", "Number of bytes"],
        rows: [
          ["A", "`41`", "1"],
          ["é", "`c3 a9`", "2"],
          ["₹", "`e2 82 b9`", "3"],
          ["👋", "`f0 9f 91 8b`", "4"],
        ],
      },
    },
    {
      heading: "Why one character can take four bytes",
      paragraphs: [
        "A byte can hold 256 values, and Unicode has well over a hundred thousand characters. UTF-8 solves this by using one byte for ASCII and two to four bytes for everything else. Accented letters take two, most Indian scripts and the rupee sign take three, and emoji take four.",
        "This matters in practice. A database column limited to 20 bytes holds 20 English letters but only 6 letters of Hindi, and cutting text in the middle of a character leaves the broken symbol `�` behind. The table under the result shows the bytes of each character, so you can see where the space goes.",
      ],
    },
    {
      heading: "Binary, hex, decimal, octal and Base32",
      paragraphs: [
        "Binary shows the actual bits and is mostly used for learning. Hex is the everyday choice for developers, because each byte is exactly two digits; you meet it in colour codes, hashes and network dumps. Decimal byte values appear in older documentation and programming exercises. Octal survives mainly in Unix file permissions and C strings.",
        "Base32 is different: it writes 5 bits per character using only A–Z and 2–7, so it survives being read aloud or typed by hand. Two-factor authentication secrets use it. To pack data more tightly for JSON or email, use [Base64](/tools/base64-encoder).",
      ],
    },
    {
      heading: "Reading bytes from other programs",
      paragraphs: [
        "Paste bytes in whatever form you have them. Prefixes such as `0x48`, `\\x48` and `0b01001000` are accepted, and so are colons between hex pairs. Binary without spaces is split every eight digits. If a digit is missing, the message says how many digits were found, which usually shows that something was lost when copying.",
        "If the bytes aren't valid UTF-8, for example because they came from an old Windows file, each byte is shown as one character and the tool tells you.",
      ],
    },
  ],
  useCases: [
    "Students learning how binary, hex and character codes relate.",
    "Developers finding out why a string is longer in bytes than in characters.",
    "Decoding a hex dump from a log, a packet capture or a device.",
    "Solving puzzles and capture-the-flag tasks that hide a message in binary.",
  ],
  faq: [
    {
      question: "How do I convert binary to text?",
      answer:
        "Choose Bytes → text and Binary, then paste the ones and zeros. Groups of eight digits become characters. Spaces are optional.",
    },
    {
      question: "What is Hi in binary?",
      answer:
        "01001000 01101001. H is character 72 and i is character 105, each written as eight bits.",
    },
    {
      question: "Is this ASCII or Unicode?",
      answer:
        "Both. It uses UTF-8, which gives the same bytes as ASCII for basic English characters and also covers every other script and emoji.",
    },
    {
      question: "Why do I get strange characters when I convert hex to text?",
      answer:
        "The data probably isn't text, or uses another encoding. Hex from an image, a compressed file or an encrypted value has no readable form. The tool says when the bytes aren't valid UTF-8.",
    },
  ],
});
