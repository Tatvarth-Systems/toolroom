import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type the password and choose bcrypt, Argon2id or scrypt.",
    "Keep the suggested settings, or pick others to match your application.",
    "Press Create hash and copy the whole line, including the part with the dollar signs.",
    "To test an existing hash, switch to Check a password and paste both.",
  ],
  sections: [
    {
      heading: "Which one should you choose?",
      paragraphs: [
        "OWASP, whose advice most security reviews follow, puts Argon2id first, then scrypt, and keeps bcrypt for systems where neither is available. In practice bcrypt is still built into most frameworks and holds up well at a proper cost. If your framework gives you Argon2id, take it. If it gives you bcrypt, you don't need to rush.",
        "What you should never use for passwords is a plain MD5, SHA-1 or SHA-256, even with a salt. They were made to be fast, so graphics cards try billions of guesses a second. The three methods here are slow on purpose, and Argon2id and scrypt also need a lot of memory, which graphics cards are short of.",
      ],
      table: {
        caption: "Minimum settings from the OWASP Password Storage Cheat Sheet",
        head: ["Method", "Setting"],
        rows: [
          ["Argon2id", "19 MiB of memory, 2 passes, 1 lane"],
          ["Argon2id, more memory", "46 MiB of memory, 1 pass, 1 lane"],
          ["scrypt", "N=2^17, r=8, p=1"],
          ["bcrypt", "Cost 10 or more"],
        ],
      },
    },
    {
      heading: "How to read a hash",
      paragraphs: [
        "The result isn't only a hash. It also holds everything needed to check a password later. In `$2b$12$…`, `2b` stands for bcrypt, `12` is the cost, the next 22 characters are the salt and the remaining 31 are the hash. Argon2id writes `m` for memory in KiB, `t` for passes and `p` for lanes. That is why one text column is enough, and why you can raise the settings later without breaking old hashes.",
        "You get a different hash each time, even for the same password. The salt is random, so two users with the same password don't have the same hash. To compare, you always need the password and a check, never two hashes side by side.",
      ],
    },
    {
      heading: "Finding the right cost",
      paragraphs: [
        "Raising the bcrypt cost by one doubles the work, both for you and for an attacker. A common aim is a login check of a quarter to half a second on your own server. Measure it there. The time shown on this page comes from JavaScript in your browser and is only a rough guide.",
        "Think of busy times too. Every login takes this effort, and Argon2id at 46 MiB needs that much memory for each login that happens at the same moment.",
      ],
    },
    {
      heading: "Two traps with bcrypt",
      paragraphs: [
        "bcrypt reads only the first 72 bytes and ignores the rest without telling you. English letters take one byte each, but accented letters take two and Hindi letters three, so a Hindi passphrase can hit the limit after 24 characters. The page warns you when that happens.",
        "The other is the beginning. PHP and Apache write `$2y$`, and most other software writes `$2b$`. The calculation is the same. If a library refuses one of them, changing those characters is enough. If you aren't sure what kind of hash you have, paste it into the [hash identifier](/tools/hash-identifier).",
      ],
    },
  ],
  useCases: [
    "Setting a first administrator password directly in a database.",
    "Finding out why a login fails, by checking the password against the stored hash.",
    "Comparing how long different settings take before choosing one.",
    "Creating test users for a development database.",
  ],
  faq: [
    {
      question: "Can bcrypt be decrypted?",
      answer:
        "No. It is a one-way calculation, not encryption. The only way to find the password is to guess and compare, and the cost setting makes each guess slow.",
    },
    {
      question: "Is it safe to type a real password here?",
      answer:
        "The password is hashed by your browser and isn't sent or stored. For a password that protects something important, making the hash on your own server is still the better habit, since it involves one program fewer.",
    },
    {
      question: "What bcrypt cost should I use?",
      answer:
        "At least 10. A cost of 12 suits most servers today. Go higher if your server still answers a login in under half a second.",
    },
    {
      question: "Which hashes can I check here?",
      answer:
        "bcrypt, Argon2id, Argon2i, Argon2d, scrypt in the $scrypt$ form, SHA-256 and SHA-512 crypt from Linux, Apache MD5, and the {SHA} and {SSHA} entries of LDAP servers.",
    },
    {
      question: "Do I need to store the salt separately?",
      answer:
        "No. It is part of the text you copy, and it doesn't have to be secret. Store the whole line in one column of at least 100 characters. 255 leaves room for later changes.",
    },
  ],
});
