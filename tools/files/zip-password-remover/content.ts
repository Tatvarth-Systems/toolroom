import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Drop one or more locked ZIP files on the page.",
    "Enter the password that opens them.",
    "Press Remove password.",
    "Save the unlocked copies. Your originals stay locked.",
  ],
  sections: [
    {
      heading: "For passwords you know and are tired of typing",
      paragraphs: [
        "Banks, employers and insurers often send papers as locked ZIPs. The password protects them on the way to you. Once they are on your own computer it is mostly in the way: search doesn't find what is inside, and in a few years nobody remembers whether it was the date of birth or the customer number.",
        "This tool saves a copy with the same files, folders and dates that opens without a password. If the same sender uses the same password every month, drop all of the ZIPs together and unlock them at once.",
      ],
    },
    {
      heading: "It doesn't crack anything",
      paragraphs: [
        "You need the right password. The tool doesn't guess, and it can't help with a ZIP whose password is lost. For ZIPs locked with AES-256 and a good password, no other website can either, whatever it promises. Be careful with pages that ask you to upload a locked file for that purpose: they get the file, and later perhaps your password.",
        "If you lost a password, ask the sender. Documents from a bank or an employer often name the pattern in the email, for example the first four letters of your name and your year of birth.",
      ],
    },
    {
      heading: "What happens to the files inside",
      paragraphs: [
        "They are decrypted and copied into a new ZIP as they are, without being compressed again. So the copy is about as large as the original, nothing loses quality, and large archives don't take long. The tool also checks that each file is complete, and tells you if one is damaged.",
        "Files inside may have passwords of their own. A locked PDF in a locked ZIP stays locked. For that, there is [Unlock PDF](/tools/unlock-pdf).",
      ],
    },
    {
      heading: "Think about where the copy goes",
      paragraphs: [
        "Anyone who gets the unlocked copy can read it. Keep it on a device that is itself protected, and don't put it into a shared folder. If you want to pass the files on, give them a new password with [Password Protect ZIP](/tools/password-protect-zip) instead.",
      ],
    },
  ],
  useCases: [
    "Filing a year of bank statements that came as locked ZIPs.",
    "Making locked archives searchable on your own computer.",
    "Opening an AES-locked ZIP that Windows refuses, with ordinary software.",
    "Unlocking many ZIPs that share one password.",
  ],
  faq: [
    {
      question: "Can it remove a password I don't know?",
      answer:
        "No. The password is needed to decrypt the files. There is no back door in a properly locked ZIP.",
    },
    {
      question: "Is it safe to enter my password here?",
      answer:
        "It is used only by your browser, on your device, and is gone when you close the tab. You can disconnect from the internet before you type it.",
    },
    {
      question: "Is my original file changed?",
      answer:
        "No. The tool saves a copy with “-unlocked” in its name. Delete the original yourself if you no longer need it.",
    },
    {
      question: "Which kinds of ZIP password does it handle?",
      answer:
        "AES with 128, 192 or 256 bits, and the older ZipCrypto. A few programs use other methods, and then you get a message that says so.",
    },
    {
      question: "Several files, different passwords: what then?",
      answer:
        "The files that the password opens are unlocked, and the others are listed with the reason. Enter the next password and run it again.",
    },
  ],
});
