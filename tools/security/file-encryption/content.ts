import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more files on the page. Any type works.",
    "Choose a password, type it again, and press Encrypt.",
    "Save the new files, which end in .encrypted.",
    "Decrypt one of them once before you delete any original.",
    "To open an encrypted file later, drop it here and enter the password.",
  ],
  sections: [
    {
      heading: "One password for any kind of file",
      paragraphs: [
        "PDF and Office files can have their own passwords, but photos, videos, text files and most others can't. This tool puts a lock around the whole file, so the type doesn't matter. What comes out is unreadable data until it is decrypted, and then you have the original back, byte for byte, with its name.",
        "The other person needs this page to open the file, or software written for the format described below. If that is too much to ask and the file is a PDF, a PDF password is simpler for them.",
      ],
    },
    {
      heading: "What it protects, and what it doesn't",
      paragraphs: [
        "Encryption helps when a file ends up somewhere you don't control: cloud storage, an email attachment, a USB stick you might lose, a laptop sent for repair. Whoever finds the encrypted file learns only its size and, unless you tick Hide the file names too, its name.",
        "It doesn't touch the original. That stays on your disk, and so do copies in the recycle bin, in backups and in the gallery of your phone. Delete those yourself if they matter, after you have made sure that the encrypted copy opens.",
      ],
    },
    {
      heading: "Large files",
      paragraphs: [
        "Files are read and encrypted in pieces of 1 MiB, so a video doesn't have to fit in memory all at once. The result is kept by your browser until you save it, which needs about as much free disk space as the file itself. Keep the tab open until the file is saved. On phones, stay with smaller files, since mobile browsers close tabs that use too much.",
      ],
    },
    {
      heading: "The file format, for programmers",
      paragraphs: [
        "You shouldn't depend on one website to open your own files, so here is the complete layout. Numbers are big-endian. The key comes from the password in Unicode form NFC and UTF-8, through PBKDF2 with SHA-256. Each piece is encrypted with AES-256-GCM, with the first 32 bytes of the file as additional data and the 16-byte tag at the end of the piece.",
        "The nonce of a piece has 12 bytes: the 7 bytes from the header, the number of the piece from 0 in 4 bytes, and a last byte that is 1 for the final piece and 0 otherwise. This is how a file that was cut short or rearranged is noticed. The decrypted data starts with the length of the file name in 2 bytes, then the name in UTF-8, then the file.",
      ],
      table: {
        caption: "Layout of an .encrypted file",
        head: ["Bytes", "Content"],
        rows: [
          ["0 to 3", "`TRE1`"],
          ["4", "2 for a file, 1 for a message"],
          ["5 to 8", "PBKDF2 rounds, now 600,000"],
          ["9 to 24", "Salt"],
          ["25 to 31", "Start of every nonce"],
          [
            "From 32",
            "Pieces of 1,048,576 bytes plus 16 bytes of tag; the last may be shorter",
          ],
        ],
      },
    },
  ],
  useCases: [
    "Locking scans of Aadhaar, PAN or a passport before they go to cloud storage.",
    "Sending salary sheets, contracts or medical reports by email.",
    "Carrying backups on a USB stick or an external disk.",
    "Handing a computer in for repair with private files on it.",
  ],
  faq: [
    {
      question: "Are my files uploaded?",
      answer:
        "No. Your browser reads, encrypts and saves them on your device. Load the page, disconnect from the internet and try it: it still works.",
    },
    {
      question: "Can I open the file if I forget the password?",
      answer:
        "No, and neither can we. There is no reset. Store the password in a password manager before you delete the original.",
    },
    {
      question: "Is there a size limit?",
      answer:
        "The tool sets none. Your browser and free disk space do. Computers handle large files well, while phones may run out of memory with long videos.",
    },
    {
      question: "How is this different from a ZIP with a password?",
      answer:
        "Old ZIP encryption is weak, and even good ZIP tools leave the names of the files inside readable. Here everything is encrypted with AES-256, and the name can be hidden too. A ZIP is easier to open for the other person, though.",
    },
    {
      question: "Can I encrypt a whole folder?",
      answer:
        "Compress the folder to a ZIP file first, which Windows, macOS and phones can do without extra software. Then encrypt the ZIP. This also hides the names of everything in it.",
    },
  ],
});
