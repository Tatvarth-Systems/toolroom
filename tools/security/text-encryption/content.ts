import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type your message and choose a password, or let the page suggest one.",
    "Press Encrypt message, then copy the encrypted text into an email or chat.",
    "Or save it as a web page, which the other person opens on a computer with the password.",
    "Tell them the password in a different way, for example in a call.",
    "To read a message you received, switch to Decrypt and paste the whole text.",
  ],
  sections: [
    {
      heading: "When it is worth encrypting a message",
      paragraphs: [
        "Emails and chats stay around for years: in both mailboxes, in backups and on old phones. A bank account number, a Wi-Fi password or a medical detail sent today can be found by whoever gets into one of those accounts later. An encrypted message can stay there without harm, since it is useless without the password.",
        "It is also handy where you can't control who reads along, such as a shared office mailbox, a ticket system or a notes app that syncs to a cloud.",
      ],
    },
    {
      heading: "The page that opens itself",
      paragraphs: [
        "The usual trouble with encrypted text is the person at the other end, who has to find the right tool and settings. So you can save the message as a small web page instead. It contains the encrypted text and the code to open it. The other person double-clicks the file, types the password and reads the message. It needs no connection, and the page is forbidden from making one.",
        "It has a limit. Previews in mail and chat apps usually don't run such pages, and phones often show nothing but a preview. In that case, the encrypted text can be copied into this tool instead, and the saved page says so. Some mail services also block HTML attachments, so send the plain encrypted text if yours does.",
      ],
    },
    {
      heading: "Choosing and sharing the password",
      paragraphs: [
        "Somebody who has the encrypted text can try passwords for as long as they like, with no account that locks them out. Every guess is made slow on purpose, with 600,000 rounds of hashing, but that can't save `ravi1990`. Use the suggested password, or a few random words from the [passphrase generator](/tools/passphrase-generator).",
        "Never put the password in the same email or chat. A call works well. If you write to the same person often, agree on one long password when you meet.",
      ],
    },
    {
      heading: "How it is encrypted",
      paragraphs: [
        "The message is encrypted with AES-256-GCM, using the cryptography built into your browser. The key is made from your password with PBKDF2 and a new random salt each time, so the same message never looks the same twice. GCM also notices changes: if a single character is altered, the message doesn't open at all, rather than opening with something wrong in it.",
        "The result isn't compatible with other encryption tools, because each has its own layout. Ours is written down on the [File Encryption](/tools/file-encryption) page, so a programmer could open your messages without this site.",
      ],
    },
  ],
  useCases: [
    "Sending bank details, an address or an access code by email.",
    "Keeping private notes in an app that syncs to somebody else's cloud.",
    "Passing Wi-Fi or account passwords to a colleague through a ticket system.",
    "Leaving a message that somebody opens later, with a password you give them then.",
  ],
  faq: [
    {
      question: "Can you recover my message if I lose the password?",
      answer:
        "No. The password and the message never reach us, and there is no back door. Without the password the message can't be read by anybody.",
    },
    {
      question: "Does the other person need this website?",
      answer:
        "Not if you save the message as a web page. It opens in a browser on a computer, even offline. If you send the encrypted text instead, they paste it here and enter the password.",
    },
    {
      question: "Why is the encrypted text longer than my message?",
      answer:
        "It carries a random salt, a checksum and other details needed to open it, and is written in letters and digits that survive any email or chat. A short message becomes about 65 characters longer, plus a third of its length.",
    },
    {
      question: "Can I decrypt text from another AES tool here?",
      answer:
        "No. AES is only one part. Tools also differ in how they turn a password into a key and how they arrange the result, so text has to be opened with the tool that made it.",
    },
    {
      question: "Is it better than WhatsApp's encryption?",
      answer:
        "It does a different job. WhatsApp protects messages on their way, but anybody holding either phone can read them. A message encrypted here stays closed until somebody enters the password.",
    },
  ],
});
