import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Choose Random string for text with your own rules, or Secret key for a fixed number of random bytes.",
    "For a string, set the length and tick the characters to use. Add any others in Extra characters.",
    "For a key, choose the size and whether you want hex, Base64 or Base64URL.",
    "Set how many you need and press Generate for a new batch.",
    "Copy or download the result. Nothing is saved, so store it before you leave.",
  ],
  sections: [
    {
      heading: "How long should it be?",
      paragraphs: [
        "Strength is measured in bits: each extra bit doubles the number of guesses an attacker needs. It depends on two things, the length and how many different characters are allowed. Below the result you see the number of bits for your settings and what that is good for.",
        "As a rule, use at least 128 bits for API keys, session tokens and signing secrets. A six-digit code has only about 19 bits, which is why login codes also need to expire quickly and allow few attempts.",
      ],
      table: {
        caption: "Strength of common choices",
        head: ["Value", "Bits", "Good for"],
        rows: [
          ["6 digits", "19", "One-time codes with a limit on attempts"],
          ["16 letters and digits", "95", "Passwords"],
          ["32 hex characters", "128", "Tokens and keys"],
          ["22 letters and digits", "130", "Tokens and keys"],
          ["32 letters and digits", "190", "Long-lived API keys"],
        ],
      },
    },
    {
      heading: "Secret keys for encryption, JWTs and frameworks",
      paragraphs: [
        "Settings such as `SECRET_KEY`, `APP_KEY` or `JWT_SECRET` expect random bytes rather than a phrase. 256 bits, or 32 bytes, is the right size for AES-256 and for signing tokens with HS256. HS512 calls for 64 bytes. In hex, 32 bytes are 64 characters; in Base64 they are 44.",
        "This gives the same kind of result as running `openssl rand -hex 32` or `openssl rand -base64 32`. Check which format your software expects: some decode the value first, while others use the characters as they are. To try a secret in a token, use the [JWT Generator](/tools/jwt-generator).",
      ],
    },
    {
      heading: "What makes it random",
      paragraphs: [
        "Values come from `crypto.getRandomValues`, the browser's cryptographic generator, which draws on your operating system. The common shortcut `Math.random` isn't suitable for secrets, because its output can be predicted after seeing enough of it.",
        "There is a second, quieter mistake that many scripts make: taking a random byte and using the remainder to pick a character, which makes some characters more likely than others. This tool throws away the values that would cause that, so each character has the same chance.",
      ],
    },
    {
      heading: "Characters that cause trouble",
      paragraphs: [
        "Symbols add strength, but they can break things. A `$` is expanded inside double quotes in a shell, a `#` can start a comment in an `.env` file, and `&` or `/` need encoding in a web address. If a value has to go through config files, letters and digits with a few more characters are easier and just as strong.",
        "If someone will type the value by hand, skip look-alikes. That leaves out 0, O, o, 1, l, I and the vertical bar.",
      ],
    },
  ],
  useCases: [
    "Developers creating a secret for an environment file or a CI variable.",
    "Teams issuing API keys or webhook signing secrets to a partner.",
    "Making a batch of unique voucher or invite codes.",
    "Testers filling a field to its maximum length to see what happens.",
  ],
  faq: [
    {
      question: "How do I generate a 256-bit key?",
      answer:
        "Choose Secret key and 256 bits (32 bytes). Pick hex for a 64-character key or Base64 for a 44-character one. Both hold the same amount of randomness.",
    },
    {
      question: "Is it safe to generate API keys in a browser?",
      answer:
        "The values are made on your device and never sent, so nobody sees them in transit. The remaining risk is your own computer, such as browser extensions that can read pages. For critical systems, create secrets inside your secret manager.",
    },
    {
      question: "Are the strings guaranteed to be unique?",
      answer:
        "Not strictly, since they are random. With long strings a repeat is so unlikely that it can be ignored. For short codes, such as 6 characters, check for duplicates before you use them.",
    },
    {
      question: "Can I use this for passwords?",
      answer:
        "Yes. 16 or more letters and digits make a strong password. Keep it in a password manager, since it isn't meant to be memorised.",
    },
  ],
});
