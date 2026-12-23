import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more PDFs onto the box.",
    "Choose whether people need a password to open them, or only get limits on printing, copying and changing.",
    "Type the password twice, or let the tool suggest one.",
    "Press Protect PDF. Each new file is opened once as a test before it is saved.",
    "Send the file and the password by different ways, for example by email and by phone.",
  ],
  sections: [
    {
      heading: "A password to open, or only limits?",
      paragraphs: [
        "These are two very different things, and many people mix them up. A password to open encrypts the whole content. Without it, the file is unreadable data, whichever program someone tries.",
        "Limits work differently. The file opens for everyone, and it carries a note that asks programs not to print, copy or change it. Acrobat and most common viewers follow that note. Other programs ignore it, and a screenshot is always possible. Use limits to prevent accidents, not to keep a secret.",
      ],
      table: {
        caption: "What each kind of protection does",
        head: ["", "Password to open", "Only limits"],
        rows: [
          ["Reading without the password", "Not possible", "Possible"],
          [
            "Printing and copying",
            "Possible after opening",
            "Up to the program",
          ],
          ["Good for", "Payslips, IDs, contracts", "Price lists, handouts"],
        ],
      },
    },
    {
      heading: "Choosing a password that holds",
      paragraphs: [
        "The files are encrypted with AES and a key of 256 bits, the strongest kind that PDF knows. The weak spot is the password. Whoever has the file can try millions of passwords without anyone noticing, so a birthday or a phone number is found quickly.",
        "Take at least four random words or the suggested password. Letters outside plain English work, but they are hard to type on some phones, and a few programs don't take them. The tool tells you when your password has some.",
      ],
    },
    {
      heading: "Good to know before you send",
      paragraphs: [
        "Any current viewer opens these files, including Acrobat Reader, Chrome, Edge, Preview on the Mac and the viewers of phones. Programs from before about 2010 may not know this encryption.",
        "To change a password, add the protected file, open it with the old password and set a new one. To send a file of another kind, such as a spreadsheet or a video, use [File Encryption](/tools/file-encryption). If only a few lines are private, it may be better to take them out with [Redact PDF](/tools/redact-pdf).",
      ],
    },
  ],
  useCases: [
    "Employers who send payslips by email.",
    "Accountants who send statements and tax papers to clients.",
    "Teachers who share an exam with a colleague before the date.",
    "Anyone who keeps scans of IDs in cloud storage.",
  ],
  faq: [
    {
      question: "What if I forget the password?",
      answer:
        "Then the file can't be opened, by you or by us. There is no back door. Keep the password in a password manager, or keep the original file in a place only you can reach.",
    },
    {
      question: "Is my password sent anywhere?",
      answer:
        "No. The file is encrypted by your browser. Neither the document nor the password leaves your device, and the page stores neither.",
    },
    {
      question: "Can I protect several PDFs at once?",
      answer:
        "Yes. Add them all and they get the same password. They are saved together in a ZIP file, which itself has no password.",
    },
    {
      question: "Why is there a second password for the limits?",
      answer:
        "PDF has two: one opens the file, the other lifts the limits. If both were the same, everyone who may read the file could also remove the limits. Leave the second one empty and a random one is used.",
    },
    {
      question: "Can someone still make a screenshot?",
      answer:
        "Yes. Whoever can see a page can photograph it. No PDF tool can prevent that.",
    },
  ],
});
