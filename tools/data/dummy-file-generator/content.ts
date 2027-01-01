import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the kind of file, such as PDF or JPG.",
    "Type the size, or press one of the common limits.",
    "Choose exactly this size, one byte less, one byte more, or all three.",
    "Press Make the file.",
  ],
  sections: [
    {
      heading: "Test the limit, not somewhere near it",
      paragraphs: [
        "A form says 5 MB at most. Does it accept a file of exactly 5 MB? Does it refuse one byte more, with a message that people understand? Or does the page hang after a long upload? Mistakes hide right at the edge, and a random photo from your disk never hits it. Choose All three, and you get a file just below the limit, one exactly at it and one just above.",
        "Try it with a slow connection as well: a good form checks the size before it sends anything.",
      ],
    },
    {
      heading: "Files that really open",
      paragraphs: [
        "Many upload forms look inside a file and refuse one that only has the right ending. That is why the PDF here is a real page that states its size, the pictures can be shown, and the ZIP can be unpacked. What fills them up sits in places that programs skip.",
      ],
      table: {
        caption: "Kinds of files",
        head: ["Kind", "What is in it", "Up to"],
        rows: [
          ["PDF", "One page with its size on it", "Just under 2 GB"],
          ["JPG, PNG", "A small plain picture", "Just under 2 GB"],
          ["ZIP", "One file of random bytes", "Just under 2 GB"],
          ["TXT", "Lines of 64 characters", "10 GB"],
          ["BIN", "Random bytes or zeros", "10 GB"],
        ],
      },
    },
    {
      heading: "1,000 or 1,024?",
      paragraphs: [
        "For some, a megabyte is 1,000,000 bytes, for others 1,048,576. Windows, PHP and most server settings count with 1,024, while macOS and makers of disks count with 1,000. At 5 MB the gap is already 242,880 bytes. If a limit behaves strangely, try the other way of counting. Often the website and its server don't agree.",
      ],
    },
    {
      heading: "Random bytes or zeros",
      paragraphs: [
        "Zeros shrink to almost nothing when they are compressed, so an upload of zeros can look faster than it would be with real files. Random bytes can't be shrunk by ZIP or by a web server. Use them to measure speed, and zeros when you only need a large file quickly.",
        "To see how a system recognises a file, open the result in the [File Type Checker](/tools/file-type-checker).",
      ],
    },
  ],
  useCases: [
    "Testing the size limit and the error message of an upload form.",
    "Measuring the speed of a network, a disk or a cloud service.",
    "Trying what an app does when storage runs full.",
    "Filling a demo with files that hold no real data.",
  ],
  faq: [
    {
      question: "Is the size exact?",
      answer:
        "Yes, to the byte. The page shows the number. File managers round it, and count in their own way.",
    },
    {
      question: "Why does a small picture take 5 MB?",
      answer:
        "The picture itself has 32 by 32 pixels. The rest is filling that programs ignore. A service that resizes or compresses pictures will therefore make it tiny.",
    },
    {
      question: "Can virus scanners complain about these files?",
      answer:
        "It would be unusual, since they contain no program. Random data in a file can look odd to strict filters, though. Try a text file then.",
    },
    {
      question: "How long does a file of 1 GB take?",
      answer:
        "Making it takes seconds. Saving depends on your disk. The file is made on your device and not downloaded from anywhere, so it uses none of your data allowance.",
    },
    {
      question: "May I use the files anywhere?",
      answer:
        "Yes. They contain nothing but filling, so there are no rights or personal data to worry about.",
    },
  ],
});
