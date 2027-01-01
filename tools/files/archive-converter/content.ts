import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop your archives. Different kinds can be mixed.",
    "Choose ZIP, 7z or TAR.GZ.",
    "Enter the password of locked archives, and set a new one if you want.",
    "Press Convert and save the new files.",
  ],
  sections: [
    {
      heading: "Which format to choose",
      paragraphs: [
        "Choose ZIP if you don't know who will open the file. Every common computer and phone can. Choose 7z if size matters most and the other person has 7-Zip, a current Mac or Windows 11, which opens 7z files without a password since version 24H2. Choose TAR.GZ for Linux servers and developer tools that ask for it.",
        "The gain depends on what is inside. Text, logs, databases and program code shrink a lot in a 7z, sometimes to half of the ZIP. Photos, music and videos hardly change in any format, because they were compressed when they were made.",
      ],
    },
    {
      heading: "What happens during a conversion",
      paragraphs: [
        "Each archive is unpacked in your browser and packed again. Where the format stores checksums, as ZIP, 7z and RAR do, every file is checked against its own on the way. A file that is damaged isn't put into the new archive quietly: it is listed by name, and the others are converted.",
        "Names, folders and dates are kept. Linux archives can also store who owns a file and whether it may run as a program. Those details, and links between files, are not carried over, so don't use this for system backups.",
      ],
    },
    {
      heading: "Passwords on both sides",
      paragraphs: [
        "One field opens the locked archives you add, another sets a password for the new ones. For a ZIP the names of the files stay readable, while a 7z hides them too. TAR.GZ has no passwords at all. If a file must stay private in that format, lock it with [File Encryption](/tools/file-encryption) afterwards.",
      ],
    },
    {
      heading: "Many archives at once",
      paragraphs: [
        "Every archive becomes a new one with the same name. Those in several parts are put together first, so ten slices of a download end up as one file. If two archives have the same name, the second gets a number.",
      ],
    },
  ],
  useCases: [
    "Turning a .tar.gz from a developer into a ZIP for a client.",
    "Shrinking old project folders by turning ZIPs into 7z files.",
    "Making a TAR.GZ on Windows for a Linux server.",
    "Converting an ISO into a ZIP to get at its files on any device.",
  ],
  faq: [
    {
      question: "Which archives can I convert?",
      answer:
        "7z, RAR, ZIP, TAR and its compressed forms, ISO, CAB, DEB, RPM and several older kinds. The result can be ZIP, 7z or TAR.GZ.",
    },
    {
      question: "Why can't I choose RAR as the result?",
      answer:
        "The makers of RAR don't allow other programs to create it. A 7z usually comes out just as small.",
    },
    {
      question: "Is there a limit on size?",
      answer:
        "None is set by the site. You need free space on your device for the unpacked files and the new archive together.",
    },
    {
      question: "Do my files leave my computer?",
      answer:
        "No. They are converted where they are. You can watch it in the network tab of your browser: no file is sent.",
    },
    {
      question: "Is a 7z always smaller than a ZIP?",
      answer:
        "No, but often. With files that are compressed already, the two are about the same size, and then ZIP is the more practical choice.",
    },
  ],
});
