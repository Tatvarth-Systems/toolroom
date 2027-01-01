import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop an archive on the page or choose one. Add all parts if there are several.",
    "If the archive is locked, enter its password.",
    "Look through the folders and click a name to preview pictures and text.",
    "Untick what you don't need.",
    "Unpack into a folder, save the files one by one, or save them as a ZIP.",
  ],
  sections: [
    {
      heading: "For the file that nothing wants to open",
      paragraphs: [
        "Somebody sends you a file that ends in .7z, .tar.xz or .cab, and your phone or older computer asks which program to use. You don't need to install one for a single file. This page recognises the kind of archive by its content, not by its name, so it also opens archives with a wrong or missing ending.",
        "It runs 7-Zip, the well-known free archive program, inside your browser. The engine is loaded once, about 1.6 MB, and then does all the work on your device.",
      ],
    },
    {
      heading: "What it opens",
      paragraphs: [
        "The common kinds are 7z, RAR, ZIP, TAR and compressed TARs such as .tar.gz, .tgz, .tar.bz2, .tar.xz and .tar.zst. It also reads single files packed as .gz, .bz2, .xz or .zst, disc images (.iso), Windows cabinets (.cab), Linux packages (.deb and .rpm) and older kinds such as .arj, .lzh and .cpio.",
        "A .tar.gz is really two things: a TAR that holds the files, and a compressed wrapper around it. Many programs show you the TAR first and make you open it again. Here you see the files straight away.",
      ],
    },
    {
      heading: "Archives in several parts",
      paragraphs: [
        "Large archives are often cut into parts, such as `video.7z.001` and `video.7z.002` or `backup.part1.rar` and `backup.part2.rar`. Select all of them together. They are sorted for you, and if a number is missing, the page says which one before you wait for nothing.",
      ],
    },
    {
      heading: "Before you open what you unpacked",
      paragraphs: [
        "An archive hides its content from a quick look, which is why harmful programs like to travel in them. Files that can run as a program are pointed out in a note above the buttons. Links to other places on a disk are left out or arrive as tiny harmless files, and names that try to leave the folder you chose are cleaned.",
        "None of this is a virus check. If you didn't expect the archive, ask the sender first.",
      ],
    },
  ],
  useCases: [
    "Opening a .tar.gz with source code on Windows.",
    "Taking one driver out of a .cab or .iso file.",
    "Looking into a .deb package without Linux, or an .rpm in two steps: save the archive inside it and open that here too.",
    "Unpacking a 7z on a work computer where you can't install software.",
  ],
  faq: [
    {
      question: "Are my archives uploaded?",
      answer:
        "No. The engine comes to your browser and works there. Neither the archive nor its password is sent anywhere.",
    },
    {
      question: "How large can an archive be?",
      answer:
        "There is no fixed limit. The archive is read in pieces, so even several gigabytes can work on a computer. Phones have less memory and free space, so take out single files there.",
    },
    {
      question: "Why does a .tar.gz take longer to open than a ZIP?",
      answer:
        "A ZIP has a table of contents, so it opens at once. A .tar.gz has none and has to be unpacked from start to end to see its files. After that, saving them is quick.",
    },
    {
      question: "Can I put the files back into another kind of archive?",
      answer:
        "Yes, with the [Archive Converter](/tools/archive-converter), which makes ZIP, 7z and TAR.GZ files.",
    },
    {
      question: "It says that this isn't an archive. What now?",
      answer:
        "The download may have been cut off, or the file is something else. The [File Type Checker](/tools/file-type-checker) shows what it really is. For a broken ZIP, try [Repair ZIP](/tools/repair-zip).",
    },
  ],
});
