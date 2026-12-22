import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the base your number is written in, or type a prefix such as `0x`, `0b` or `0o`.",
    "Enter the number. Decimal, hex, binary and octal appear together.",
    "Pick another base from 2 to 36 under Also show if you need one.",
    "Look at In memory to see the stored bits, and click a bit to flip it.",
    "Copy any result. Untick Group digits if you want it without spaces.",
  ],
  sections: [
    {
      heading: "What a number base is",
      paragraphs: [
        "The base is how many digits a system has before it needs another place. In decimal there are ten, so after 9 comes 10. In binary there are two, so after 1 comes 10. The amount doesn't change, only the way it is written: twelve eggs are `12` in decimal, `1100` in binary and `C` in hex.",
        "Hex uses 0–9 and then A–F for ten to fifteen. Bases go up to 36 because that uses up the ten digits and the 26 letters.",
      ],
      table: {
        caption: "The number one thousand in four bases",
        head: ["Base", "Written as", "Common prefix"],
        rows: [
          ["Binary", "`1111101000`", "`0b`"],
          ["Octal", "`1750`", "`0o`"],
          ["Decimal", "`1000`", "none"],
          ["Hex", "`3E8`", "`0x`"],
        ],
      },
    },
    {
      heading: "Converting by hand",
      paragraphs: [
        "To turn a number into decimal, multiply each digit by the value of its place and add up. In hex the places are worth 1, 16, 256 and so on, so `3E8` is 3 × 256 + 14 × 16 + 8 = 1000.",
        "To go from decimal to another base, divide by the base again and again and read the remainders from last to first. Between binary and hex there is a shortcut: each hex digit is exactly four bits, so split the binary number into fours from the right. `11 1110 1000` becomes `3`, `E` and `8`. Group digits shows this split for you.",
      ],
      formula: ["3E8 (hex) = 3 × 16² + 14 × 16¹ + 8 × 16⁰ = 1000"],
    },
    {
      heading: "Negative numbers and two's complement",
      paragraphs: [
        "Memory has no minus sign. Processors store negative whole numbers as two's complement: write the positive number in bits, flip every bit and add one. In 8 bits, 42 is `00101010` and −42 is `11010110`. The first bit is 1 for every negative number.",
        "The same bits can therefore mean two things. `11010110` is 214 if the program treats it as unsigned and −42 if it treats it as signed. The In memory section shows both, which helps when a value in a debugger, a sensor reading or a packet looks far too large.",
      ],
    },
    {
      heading: "Large numbers stay exact",
      paragraphs: [
        "Ordinary JavaScript numbers lose accuracy above 9,007,199,254,740,991, so many online converters give a wrong last few digits for 64-bit IDs and hashes. This one uses whole numbers of any size, so `FFFFFFFFFFFFFFFF` converts to exactly 18,446,744,073,709,551,615.",
        "It works with whole numbers only. To see text as binary, use [Text to Binary](/tools/text-to-binary) instead, because letters go through a character encoding first.",
      ],
    },
  ],
  useCases: [
    "Computer science students checking homework on bases and two's complement.",
    "Developers reading hex values in a debugger, a colour or a memory address.",
    "Embedded engineers working out which bits of a register to set.",
    "Converting a long 64-bit ID between hex and decimal without rounding.",
  ],
  faq: [
    {
      question: "How do I convert binary to decimal?",
      answer:
        "Choose Binary under From and enter the ones and zeros. The decimal value is the first result. You can also leave the base alone and type 0b in front of the number.",
    },
    {
      question: "How do I convert decimal to hex?",
      answer:
        "Leave the base on Decimal and enter the number. The hex value appears below it, ready to copy.",
    },
    {
      question: "What does 0x mean in front of a number?",
      answer:
        "It marks the number as hex, so 0x10 is sixteen, not ten. In the same way 0b marks binary and 0o marks octal. The prefix isn't part of the value.",
    },
    {
      question: "Can it convert fractions such as 0.1?",
      answer:
        "No, it handles whole numbers, both positive and negative. Many decimal fractions, 0.1 included, have no exact form in binary.",
    },
    {
      question: "Why does the same binary number show two decimal values?",
      answer:
        "Because it depends on whether the bits are read as signed or unsigned. Both readings are shown under In memory. They only differ when the first bit is 1.",
    },
  ],
});
