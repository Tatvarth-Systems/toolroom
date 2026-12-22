import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Type or paste your text. Every hash is calculated as you type.",
    "If your input is hex or Base64 data rather than text, say so in Input is.",
    "For an HMAC, tick the box and enter the secret key.",
    "Choose lowercase hex, capitals or Base64 for the result, and copy the one you need.",
    "To check a hash you were given, paste it at the bottom. The one it matches is highlighted.",
  ],
  sections: [
    {
      heading: "What a hash is",
      paragraphs: [
        "A hash function turns any input into a short value of fixed length. The same input always gives the same hash, and the smallest change gives a completely different one, as the table shows. It only works one way: there is no calculation that turns a hash back into the text.",
        "That makes hashes useful for checking that data hasn't changed, for finding duplicates, and as short names for larger things, the way Git names every commit.",
      ],
      table: {
        caption: "Three similar inputs and the start of their SHA-256 hashes",
        head: ["Input", "SHA-256"],
        rows: [
          ["`hello`", "`2cf24dba5fb0a30e…`"],
          ["`Hello`", "`185f8db32271fe25…`"],
          ["`hello` and a line break", "`5891b5b522d5df08…`"],
        ],
      },
    },
    {
      heading: "Which algorithm to choose",
      paragraphs: [
        "SHA-256 is the safe default and what most systems expect. SHA-512 is just as sound with a longer result. SHA-3 is a newer design that works differently inside, used where a standard asks for it.",
        "MD5 and SHA-1 are broken for security: people have made different files with the same hash on purpose. They still turn up as checksums and in older systems, and they are fine for spotting accidental damage, but don't use them for signatures or certificates.",
      ],
    },
    {
      heading: "Why your hash doesn't match",
      paragraphs: [
        "The usual reason is an invisible difference. In a terminal, `echo hello | sha256sum` hashes the word and a line break, so the result differs from hashing `hello` alone; use `printf hello` or `echo -n hello`. A space at the end, Windows line endings or a different text encoding have the same effect. This tool uses UTF-8, as nearly all modern software does.",
        "If you don't know which algorithm produced a hash, paste it into the comparison box along with the original text, and any match is shown. To hash a file exactly as it is on disk, use the [File Checksum Calculator](/tools/file-checksum), because opening it as text can change its bytes.",
      ],
    },
    {
      heading: "HMAC: a hash with a key",
      paragraphs: [
        "Anyone can calculate a plain hash, so it proves nothing about who sent a message. An HMAC mixes in a secret key that only the sender and receiver know. Payment providers, GitHub and many other services sign their webhooks this way: they send the body and its HMAC, and your server calculates the same value to be sure that the message is genuine.",
        "When checking a webhook, hash the raw body exactly as it arrived. Parsing the JSON and writing it out again changes the spacing, and then the HMAC no longer matches.",
      ],
    },
  ],
  useCases: [
    "Developers debugging a webhook signature that doesn't match.",
    "Comparing the output of their own code with a known correct hash.",
    "Finding out which algorithm an old system used for its hashes.",
    "Students seeing how one changed letter alters the whole result.",
  ],
  faq: [
    {
      question: "Can I decrypt or reverse a hash?",
      answer:
        "No, a hash isn't encrypted text. Sites that seem to reverse one look it up in a huge list of common words that were hashed in advance. That is why short, common passwords are unsafe even when hashed.",
    },
    {
      question: "Should I hash passwords with SHA-256?",
      answer:
        "Not on its own. SHA-256 is designed to be fast, which helps someone guessing passwords. Use Argon2, scrypt or bcrypt, which are slow on purpose and add a random salt, through your framework's password functions.",
    },
    {
      question: "How do I generate an HMAC-SHA256 signature?",
      answer:
        "Tick HMAC, enter the secret key and paste the message. Read the HMAC-SHA-256 line. If the service gives its key or signature in Base64 or hex, choose that in the menus.",
    },
    {
      question: "Why do capitals not matter in a hash?",
      answer:
        "Hex digits mean the same in either case, so abcd and ABCD are the same hash. The comparison box ignores the difference. In Base64, capitals do matter.",
    },
    {
      question: "Is my text sent anywhere?",
      answer:
        "No. The hashes are calculated in your browser, so neither the text nor the key leaves your device.",
    },
  ],
});
