import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste the hash. For several, put one on each line.",
    "Read the first result, which is the best guess, and how sure it is.",
    "If more than one is possible, think of where the hash came from. That often settles it.",
  ],
  sections: [
    {
      heading: "How a hash gives itself away",
      paragraphs: [
        "Modern password hashes name their method at the start. `$2b$` is bcrypt, `$argon2id$` is Argon2id and `$6$` is the SHA-512 format of Linux. These are marked as certain, since nothing else begins like that.",
        "Older and general hashes are only a row of hexadecimal digits. There the length is the clue: 32 digits point to MD5, 40 to SHA-1 and 64 to SHA-256. Several functions share each length, and their output looks equally random, so no tool can be sure. That is why you see Most likely and Possible instead of a single answer.",
      ],
      table: {
        caption: "Common hashes by length",
        head: ["Hexadecimal digits", "Most likely", "Also possible"],
        rows: [
          ["8", "CRC-32", "Adler-32"],
          ["32", "MD5", "NTLM, MD4"],
          ["40", "SHA-1", "RIPEMD-160"],
          ["64", "SHA-256", "SHA3-256, BLAKE3, HMAC"],
          ["96", "SHA-384", "SHA3-384"],
          ["128", "SHA-512", "SHA3-512, BLAKE2b"],
        ],
      },
    },
    {
      heading: "Let the source decide",
      paragraphs: [
        "When the length leaves two candidates, look at where you found the hash. 32 digits from a Windows system are probably NTLM, and the same length on a download page is MD5. In a Git history, 40 digits are a commit. A star followed by 40 digits comes from MySQL.",
        "You can also test a guess. If you know the original text, hash it with the [hash generator](/tools/hash-generator) and compare. For a file, use the [file checksum calculator](/tools/file-checksum), and for a password hash the [password hash checker](/tools/password-hash-generator).",
      ],
    },
    {
      heading: "What to do with weak hashes you find",
      paragraphs: [
        "If your own user table holds 32 or 40 plain hexadecimal digits, the passwords are stored with MD5 or SHA-1 and would be guessed soon after a leak. You can't convert them, but you can hash the old hash again with bcrypt or Argon2id today, and replace it properly when each user next logs in.",
        "This tool only names the type. It doesn't look for the original text, and pages that promise to decrypt a hash just search lists of known passwords.",
      ],
    },
    {
      heading: "Things that look like hashes but aren't",
      paragraphs: [
        "Tokens, UUIDs, keys and certificates are often mistaken for hashes, so the common ones are pointed out. A text starting with `eyJ` is a JSON Web Token, and you can read it with the [JWT decoder](/tools/jwt-decoder). Base64 text may be a hash in another spelling, but may just as well be random data of the same length.",
      ],
    },
  ],
  useCases: [
    "Finding out how an old application stores its passwords before you migrate it.",
    "Choosing the right checksum type for a value on a download page.",
    "Students working through a security course or a capture-the-flag exercise.",
    "Reading a configuration file or database export that somebody else left behind.",
  ],
  faq: [
    {
      question: "Can this tool decrypt a hash?",
      answer:
        "No, and nothing can in the strict sense, because a hash doesn't contain the original. This tool tells you the type. It doesn't guess the text behind it.",
    },
    {
      question: "How do I tell MD5 and NTLM apart?",
      answer:
        "You can't by looking, as both have 32 hexadecimal digits. Go by the source: NTLM comes from Windows accounts and Active Directory, MD5 from almost everywhere else.",
    },
    {
      question: "Why does it say no common hash has that length?",
      answer:
        "Usually because part of the text is missing. A column that is too short, a line break or a careless selection cuts hashes off. Copy it again from the source and count the characters.",
    },
    {
      question: "Is it safe to paste hashes from my database?",
      answer:
        "They are examined in your browser and aren't sent anywhere. Still treat password hashes as confidential, since weak passwords can be guessed from them.",
    },
  ],
});
