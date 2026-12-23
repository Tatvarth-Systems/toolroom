import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop files, folders or a finished ZIP on the page.",
    "Choose a password and type it again, or let the page suggest one.",
    "Keep Strong (AES-256) unless the other person can't open it.",
    "Press Create locked ZIP and save the file.",
    "Open it once with the password. Then send the password another way, not in the same email.",
  ],
  sections: [
    {
      heading: "Strong or old: which lock to choose",
      paragraphs: [
        "ZIP files know two kinds of password. AES-256 is modern encryption, and with a good password nobody gets in. ZipCrypto is from the early nineties. Whoever has the ZIP and knows a small piece of any file in it can open the rest without the password, so it keeps out curious people but not determined ones.",
        "The catch is Windows. Microsoft says that File Explorer in Windows 11 doesn't handle encrypted archives and points to programs such as 7-Zip. So tell the other person beforehand that they need one, or that they can open the file in a browser with the [ZIP Extractor](/tools/zip-extractor). Choose the old lock only if neither is possible and the content isn't sensitive.",
      ],
      table: {
        caption: "The two kinds of ZIP password",
        head: ["", "Strong (AES-256)", "Old (ZipCrypto)"],
        rows: [
          ["Protection", "Good, with a good password", "Weak"],
          ["7-Zip, WinRAR, WinZip", "Opens", "Opens"],
          ["ZIP Extractor on this site", "Opens", "Opens"],
          ["Windows File Explorer", "Doesn't open", "Depends on the version"],
        ],
      },
    },
    {
      heading: "Names stay visible unless you hide them",
      paragraphs: [
        "A password locks the content of the files, not the list. Anyone can see that there is a `Resignation letter.docx` inside, how large it is and when it was changed. Tick Hide the file names too and your files go into an ordinary ZIP first, which then goes into the locked one. From outside, only `files.zip` can be seen.",
        "The other person has to unpack twice. Gmail doesn't accept locked archives that contain another archive, so share such a file by a cloud link.",
      ],
    },
    {
      heading: "The password is the weak point",
      paragraphs: [
        "Someone who has the ZIP can try passwords for as long as they like, and no website stops them after five attempts. A birthday or a name with a digit falls quickly. The suggested password has 20 random letters and digits in groups that can be read out on the phone.",
        "Send it by a different way than the file: the ZIP by email, the password by phone or message. If both are in the same mailbox, the lock is of little use.",
      ],
    },
    {
      heading: "Lock a ZIP you already have",
      paragraphs: [
        "Drop a single ZIP and the files in it get the password, without a second ZIP around them. They are not compressed again, so this is quick. If the ZIP already has a password, enter it as well, and the new one replaces it.",
      ],
    },
  ],
  useCases: [
    "Sending salary slips, tax papers or contracts by email.",
    "Putting private documents into cloud storage.",
    "Carrying client files on a USB stick.",
    "Changing the password of a ZIP before you pass it on.",
  ],
  faq: [
    {
      question: "Can I recover the password if I forget it?",
      answer:
        "No. It isn't stored anywhere, and nobody can reset it. Keep your original files until you have noted the password safely.",
    },
    {
      question: "Do you see my files or the password?",
      answer:
        "No. The ZIP is locked by your browser on your device. Neither the files nor the password are sent.",
    },
    {
      question: "Will Gmail deliver a locked ZIP?",
      answer:
        "Usually, but not if it contains another archive or a file type that Gmail blocks, such as .exe. Some companies refuse every locked attachment, so a cloud link is safer there.",
    },
    {
      question: "What is the difference to File Encryption?",
      answer:
        "File Encryption makes its own kind of file, which hides names too but opens only with that tool. A locked ZIP can be opened with common programs.",
    },
    {
      question: "Can I protect a folder?",
      answer:
        "Yes. Drop the folder, and all files in it go into the locked ZIP with their subfolders. The folder on your disk stays unlocked, so delete it yourself if that is what you want.",
    },
  ],
});
