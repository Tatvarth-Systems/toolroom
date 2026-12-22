import { defineContent } from "@/catalog/types";

import { conversionRows, unitById } from "../_kit/units";
import { DATA_UNITS, transferSeconds, waitingTime } from "./logic";

export const content = defineContent({
  howTo: [
    "Enter a size, such as 700 MB or 1.5 TB.",
    "Choose the units. Decimal units step by 1,000 and binary units by 1,024.",
    "Read the answer, and the size Windows would show for it.",
    "Type your connection speed in Mbps to see how long the download should take.",
  ],
  sections: [
    {
      heading: "Why a 1 TB drive shows 931 GB",
      paragraphs: [
        "Nothing is missing. Drive makers count in thousands, so 1 TB is 1,000,000,000,000 bytes. Windows divides the same bytes by 1,024 three times and still writes GB beside the answer, which gives about 931.",
        "The proper name for the unit Windows uses is the gibibyte, or GiB. macOS counts in thousands, so the same drive shows as 1 TB on a Mac. The gap grows with size: about 2% at a kilobyte, 7% at a gigabyte and 10% at a terabyte.",
      ],
      formula: ["1 GB = 1,000,000,000 bytes", "1 GiB = 1,073,741,824 bytes"],
      table: {
        caption: "What a drive's label becomes in Windows",
        head: ["On the box", "In GiB (Windows says GB)"],
        rows: [128, 256, 512, 1000, 2000, 4000].map((size) => [
          size >= 1000 ? `${size / 1000} TB` : `${size} GB`,
          conversionRows(DATA_UNITS, "gb", ["gib"], [size], 0)[0][1],
        ]),
      },
    },
    {
      heading: "Mbps is not MB per second",
      paragraphs: [
        "Internet plans are sold in megabits per second. Files are measured in megabytes, and a byte is 8 bits. So a 100 Mbps line moves at most 12.5 MB each second, and your browser will show a figure near that, not 100.",
        "A small b means bits and a capital B means bytes. To avoid the mix-up, this page writes bits out as Mbit and Gbit.",
      ],
      formula: ["Seconds = Megabytes × 8 ÷ Mbps"],
      table: {
        caption: "Best-case download times",
        head: ["File", "50 Mbps", "100 Mbps", "300 Mbps"],
        rows: (
          [
            ["Photo, 5 MB", 5, "mb"],
            ["Album, 100 MB", 100, "mb"],
            ["HD film, 5 GB", 5, "gb"],
            ["Large game, 100 GB", 100, "gb"],
          ] as const
        ).map(([label, size, id]) => [
          label,
          ...[50, 100, 300].map((speed) =>
            waitingTime(
              transferSeconds(size * unitById(DATA_UNITS, id).factor, speed),
            ),
          ),
        ]),
      },
    },
    {
      heading: "Why the real download is slower",
      paragraphs: [
        "The time shown is the best case. Some of every connection goes on addressing and error checks. Wi-Fi, a busy evening, and the speed of the server at the other end all cut into the rest. If a download takes a quarter longer than the figure here, that is ordinary.",
      ],
    },
    {
      heading: "Choosing between 1,000 and 1,024",
      paragraphs: [
        "Use decimal units for storage on a box, network speeds and most cloud plans. Use binary units for RAM and for sizes shown by Windows. In code, write KiB, MiB and GiB when you mean powers of two, so nobody has to guess. For powers of two themselves, see the [number base converter](/tools/number-base-converter).",
      ],
    },
  ],
  useCases: [
    "Checking whether a folder fits on a drive or in a cloud plan.",
    "Estimating how long a backup or game download will take.",
    "Explaining why a new disk looks smaller than its label.",
    "Turning an upload limit in MB into bytes for a config file.",
  ],
  faq: [
    {
      question: "How many MB are in 1 GB?",
      answer:
        "1,000 MB. In binary units, 1 GiB is 1,024 MiB. Many people say 1 GB is 1,024 MB, which is the binary count under the decimal name.",
    },
    {
      question: "How long does 10 GB take at 100 Mbps?",
      answer:
        "At least 800 seconds, which is 13 minutes 20 seconds. Allow a few minutes more in practice.",
    },
    {
      question: "Is 512 GB enough if I have 500 GB of files?",
      answer:
        "Only just, and not in comfort. Windows will show a 512 GB drive as about 477 GB, and the system itself takes a share of that.",
    },
    {
      question: "What is the difference between Mb and MB?",
      answer: "Mb is megabits and MB is megabytes. One megabyte is 8 megabits.",
    },
    {
      question: "How many KB is 1 MB?",
      answer: "1,000 KB in decimal units. In binary units, 1 MiB is 1,024 KiB.",
    },
  ],
});
