import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more RAR files, with all their parts.",
    "Enter the password if they are locked.",
    "Tick the box for a new password if the ZIP should have one.",
    "Press Convert and save the ZIP.",
  ],
  sections: [
    {
      heading: "Why renaming doesn't work",
      paragraphs: [
        "Changing `.rar` to `.zip` in the file name changes only the label. The content is still packed in the RAR way, and the program that expects a ZIP reports a broken file. A real conversion unpacks everything and packs it again, which is what happens here.",
        "Your documents and photos don't lose anything on the way. Both formats give back every byte, and each file is compared with the checksum in the RAR before it goes into the ZIP.",
      ],
    },
    {
      heading: "What stays and what changes",
      paragraphs: [
        "Folders, including empty ones, file names in any alphabet and the dates of the files are kept. The size changes: RAR packs a bit tighter, so the ZIP is often somewhat larger. Photos, videos and other files that are compressed already stay about the same.",
        "A few extras of RAR have no place in a ZIP. Comments, recovery records and links to other files are left out.",
      ],
    },
    {
      heading: "Several archives, or one in several parts",
      paragraphs: [
        "Drop as many RAR files as you like. Each becomes a ZIP with the same name. If you add `trip.part1.rar`, `trip.part2.rar` and `trip.part3.rar`, they are recognised as one archive and give a single `trip.zip`.",
        "If that ZIP is too large to send, cut it into smaller complete ZIPs with the [ZIP Splitter](/tools/zip-splitter).",
      ],
    },
    {
      heading: "Passwords don't carry over",
      paragraphs: [
        "A locked RAR is opened with its password, but the new ZIP is open to everyone unless you set a password for it. The page reminds you of that. The new password uses AES-256, which Windows File Explorer can't open by itself, so tell the other person to use 7-Zip or a similar program.",
      ],
    },
  ],
  useCases: [
    "Sending files to someone who has no program for RAR.",
    "Uploading to a form or learning platform that accepts only ZIP.",
    "Turning a RAR in many parts into a single file.",
    "Bringing an old RAR collection into a format that will last.",
  ],
  faq: [
    {
      question: "Are the files compressed again with a loss of quality?",
      answer:
        "No. An archive keeps files exactly as they are. Only the wrapping changes.",
    },
    {
      question: "How many files can I convert at once?",
      answer:
        "There is no set number. They are converted one after another, so the limit is the free space on your device.",
    },
    {
      question: "Is anything uploaded?",
      answer:
        "No. The conversion runs in your browser, and the RAR files on your disk stay as they are.",
    },
    {
      question: "Can I convert ZIP to RAR here?",
      answer:
        "No. Only WinRAR and its sister programs may create RAR files. If you want something smaller than ZIP, make a 7z with the [Archive Converter](/tools/archive-converter).",
    },
    {
      question: "One archive failed. Are the others lost?",
      answer:
        "No. Each archive is handled by itself. The ones that work are saved, and the failed one is listed with the reason.",
    },
  ],
});
