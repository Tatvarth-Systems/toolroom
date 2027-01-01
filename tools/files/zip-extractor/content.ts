import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop a ZIP on the page or choose one.",
    "Look through the folders. Click a file name to preview pictures and text.",
    "Untick what you don't need. Everything is ticked at first.",
    "If the ZIP is locked, enter its password.",
    "Unpack into a folder, or download files one by one.",
  ],
  sections: [
    {
      heading: "Take out one file instead of everything",
      paragraphs: [
        "A ZIP keeps its table of contents at the end. That is why this page can show every file, with its folder and size, right after you open even a large archive. Nothing is unpacked until you ask for it. If you need one invoice out of a year of paperwork, press the arrow behind its name and only that file is read.",
        "The preview shows pictures and text on the page, so you can check whether it is the right file before you save it. Files are never run or opened as a web page here, which makes this a calm way to look into an archive from someone you don't know.",
      ],
    },
    {
      heading: "Where the files go",
      paragraphs: [
        "In Chrome and Edge on a computer you can choose a folder. The files are written straight into a new folder there, with all subfolders, and nothing that exists is overwritten. This also suits archives of several gigabytes, because they don't have to fit in memory.",
        "Safari and Firefox don't let websites write into folders, and on phones few browsers do. Where the button is missing, the chosen files are saved as separate downloads. If there are many, choose them and save them as a new, smaller ZIP, which your phone or Mac then opens itself.",
      ],
    },
    {
      heading: "When file names look like nonsense",
      paragraphs: [
        "Old ZIPs don't say in which alphabet their file names were written. A ZIP from a Japanese or Russian computer can then show names full of odd signs. Pick the language under File names and the list is read again. The content of the files isn't affected.",
        "Some names are changed on purpose. A ZIP can contain a path such as `../../file`, which tries to put a file outside the folder you chose, or invisible marks that make a program look like a picture. These are taken out.",
      ],
    },
    {
      heading: "What it opens, and what it doesn't",
      paragraphs: [
        "It opens ZIP files of any size that your device can handle, with either kind of password. Word, Excel and PowerPoint files, EPUB books and Android apps are ZIPs inside too, so you can look into them. If an archive was damaged on its way, you get a message instead of a broken file, because every file is checked against the checksum stored with it. [Repair ZIP](/tools/repair-zip) can then rescue what is still readable.",
      ],
    },
  ],
  useCases: [
    "Opening a ZIP on a phone, tablet or work computer where you can't install anything.",
    "Taking one document out of a large archive.",
    "Checking what a ZIP from an email contains before you unpack it.",
    "Opening a locked ZIP with bank statements or salary slips.",
  ],
  faq: [
    {
      question: "Is my ZIP uploaded?",
      answer:
        "No. Your browser opens it on your device, and the password isn't sent either. The page works without an internet connection once it has loaded.",
    },
    {
      question: "Can I open a ZIP without knowing its password?",
      answer:
        "You can see the file names, because ZIP doesn't hide them, but not open the files. This tool doesn't guess passwords.",
    },
    {
      question: "Why does Windows say my ZIP has an unsupported encryption?",
      answer:
        "The ZIP is locked with AES, which File Explorer doesn't open. It works here: enter the password and unpack the files, or save an unlocked ZIP.",
    },
    {
      question: "Does it open RAR or 7z files?",
      answer:
        "Not this one. It reads ZIP files and formats that are built on ZIP. For the others, use the [RAR Extractor](/tools/rar-extractor), the [7z Extractor](/tools/7z-extractor) or the [Archive Extractor](/tools/archive-extractor).",
    },
    {
      question: "Why does it say that a file can run as a program?",
      answer:
        "Files such as .exe, .apk or .bat start a program when they are opened. That can be fine, but it is also how harmful software is sent around. Open them only if you expected them.",
    },
  ],
});
