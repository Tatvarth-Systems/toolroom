import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Tick the type of checksum the download page gives. SHA-256 is the most common.",
    "Paste the published checksum, or the whole checksum file, into the Published checksum box.",
    "Drop your file, or several files. Reading starts at once and shows its progress.",
    "Look for the green or red line that says whether the file matches.",
  ],
  sections: [
    {
      heading: "Why check a download?",
      paragraphs: [
        "A checksum is a fingerprint of a file. If even one byte differs, the whole value changes. Publishers of operating systems, installers and firmware list the checksum so that you can confirm two things: that the download is complete, and that it is the same file they released.",
        "It is worth doing before you install an operating system, flash a router or phone, or run an installer you got from a mirror. A damaged ISO often fails halfway through an installation, with an error that says nothing about the real cause.",
      ],
    },
    {
      heading: "What a match does and doesn't prove",
      paragraphs: [
        "A match means your file is identical to the one the checksum was made from. It doesn't say the file is safe. If someone replaced both the download and the checksum on the same page, they would still match. Take the checksum from the publisher's own site over HTTPS, not from the place that hosts the file, and check the digital signature too when there is one.",
        "Prefer SHA-256 or SHA-512 when you have the choice. MD5 and SHA-1 still catch a broken download, but it is possible to build a harmful file that has the same MD5 as a harmless one.",
      ],
    },
    {
      heading: "Large files and several files",
      paragraphs: [
        "The file is read in small pieces by a background task, so its size isn't limited by your memory, and the page stays usable. Speed depends on your device, and an ISO of several gigabytes takes a while. Ticking only the type you need makes it faster.",
        "You can drop many files at once and paste a whole `SHA256SUMS` file. Each file is compared with the line that has its name. A copy that your browser renamed, such as `app (1).iso`, is still recognised when its checksum is in the list. You can also save the results as a checksum file, to publish next to your own downloads.",
      ],
    },
    {
      heading: "The same check on the command line",
      paragraphs: [
        "Every system can calculate checksums without extra software. This is handy on a server or in a script, and the values are the same as the ones shown here.",
      ],
      table: {
        caption: "Commands that print the SHA-256 checksum of a file",
        head: ["System", "Command"],
        rows: [
          ["Windows PowerShell", "`Get-FileHash app.iso`"],
          ["Windows Command Prompt", "`certutil -hashfile app.iso SHA256`"],
          ["macOS", "`shasum -a 256 app.iso`"],
          ["Linux", "`sha256sum app.iso`"],
          ["Linux, check a list", "`sha256sum -c SHA256SUMS`"],
        ],
      },
    },
  ],
  useCases: [
    "Checking a Linux ISO before writing it to a USB drive.",
    "Confirming that a firmware file is intact before updating a router or phone.",
    "Comparing a backup with the original after copying it to another disk.",
    "Developers publishing checksums for the files of a release.",
  ],
  faq: [
    {
      question: "How do I check the SHA-256 of a file?",
      answer:
        "Drop the file on the page with SHA-256 ticked. The checksum appears when the file has been read. Paste the published value into the box to have the two compared for you.",
    },
    {
      question: "Is my file uploaded?",
      answer:
        "No. Your browser reads it from your disk and calculates the checksum on your device, so it works for confidential files too.",
    },
    {
      question: "Is there a size limit?",
      answer:
        "No fixed limit. The file is read piece by piece rather than loaded whole, so files of many gigabytes work. They simply take longer.",
    },
    {
      question: "The checksum doesn't match. What should I do?",
      answer:
        "Don't open the file. Make sure you compared the right version and type of checksum, then download it again from the official site. If it still differs, tell the publisher.",
    },
    {
      question: "Does renaming a file change its checksum?",
      answer:
        "No. Only the contents count. The name, folder and dates can change without affecting it.",
    },
  ],
});
