import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose the RAR file. If it comes in parts, choose all of them together.",
    "Enter the password if the page asks for one.",
    "Tick the files you want.",
    "Unpack them into a folder or save them as a ZIP.",
  ],
  sections: [
    {
      heading: "Archives named part1, part2, part3",
      paragraphs: [
        "RAR is popular for large downloads because it can be cut into parts. The parts belong together: a video may start in `part1` and end in `part4`, and no part can replace another. Put them into one folder, select them all and drop them here at once. The order doesn't matter.",
        "Older archives count differently: `film.rar` is the first part, followed by `film.r00`, `film.r01` and so on. Those work too. If a part is missing in the middle, you see its number. If the last one is missing, the files that continue in it are listed as incomplete and the others are still saved.",
      ],
    },
    {
      heading: "RAR files with a password",
      paragraphs: [
        "There are two ways to lock a RAR. Usually the names can be seen and only the content is locked. The other way hides the names as well, and then the page asks for the password before it can show anything.",
        "A RAR can even hold files with different passwords. The files that fit the password you typed are saved, and the rest is listed, so you can go on with the next password. Passwords that nobody remembers can't be found out here.",
      ],
    },
    {
      heading: "On a Mac or phone",
      paragraphs: [
        "Most of these devices open ZIP files on their own but have nothing for RAR, while Chromebooks open both. This page fills the gap without an app. On a phone, save the files you need one by one, or as a ZIP that the phone's own file app opens.",
        "Recent versions of Windows 11 can open plain RAR files in File Explorer. Microsoft says that this doesn't include locked archives, so for those you still need a program or this page.",
      ],
    },
    {
      heading: "If a file is reported as damaged",
      paragraphs: [
        "Every file in a RAR carries a checksum, and it is compared while unpacking. If it doesn't match, the file isn't saved, since a silently broken document is worse than none. Download the part again; it was most likely cut off. Some RARs contain a recovery record for such cases. WinRAR can use it to repair the archive, but this page can't.",
      ],
    },
  ],
  useCases: [
    "Opening a RAR from a teacher or client on a Mac.",
    "Joining and unpacking a download in ten parts.",
    "Taking a single photo out of a RAR on a phone.",
    "Opening a locked RAR that Windows refuses.",
  ],
  faq: [
    {
      question: "Do I need WinRAR?",
      answer:
        "Not to open a RAR. You need it only to make one, because only the makers of WinRAR may offer that. To send files yourself, a ZIP from the [ZIP Creator](/tools/zip-creator) opens everywhere.",
    },
    {
      question: "Is the RAR sent to a server?",
      answer:
        "No, it is opened by your own browser. Close the tab and nothing remains.",
    },
    {
      question: "Which versions of RAR work?",
      answer:
        "RAR 4, which most older files use, and RAR 5, which came out in 2013. Solid archives work as well.",
    },
    {
      question: "I only have part 2. Can I open it?",
      answer:
        "Only files that are completely inside that part could be read, and for that the first part is needed to begin. Get all parts first.",
    },
    {
      question: "Why does unpacking one small file take a while?",
      answer:
        "In a solid RAR all files are packed as one long piece. To reach a file at the end, everything in front of it has to be unpacked first.",
    },
  ],
});
