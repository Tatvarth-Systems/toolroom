import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Pick an algorithm. Use the same one your service expects.",
    "Edit the claims in the payload, which must be a JSON object.",
    "Press one of the expiry buttons to set `iat` and `exp`, or Already expired to test how your service handles old tokens.",
    "Enter a secret or private key, or make a test one with a click.",
    "Copy the token, or copy it as a ready-made `Authorization` header.",
  ],
  sections: [
    {
      heading: "When you need a hand-made token",
      paragraphs: [
        "To test an API that requires sign-in, you need tokens for situations that are hard to produce through a real login: a user with an unusual role, a token that expired an hour ago, a missing claim or a wrong audience. Writing a script for each is slow. Here you change a line of JSON and the signed token updates at once.",
        "Everything is signed by your browser's own cryptography, so the key you enter isn't sent to a server. Even so, treat this as a testing tool. The key that signs tokens for your live service can create a login for any user, and it should stay in the place where it is stored.",
      ],
    },
    {
      heading: "Choosing an algorithm",
      paragraphs: [
        "With a shared secret, the same value signs and checks the token. That is simple, and fine when one application does both. With a key pair, only the issuer holds the private key and any number of services can check tokens with the public one, which suits several services or an outside sign-in provider.",
        "Make a test key pair creates both halves and shows the public key below the token, ready to paste into the service you are testing. ES256 and EdDSA give much shorter signatures than RS256 at a similar or better level of security.",
      ],
      table: {
        caption: "The algorithms and the key each one needs",
        head: ["Algorithm", "Signs with", "Checked with"],
        rows: [
          ["HS256, HS384, HS512", "Shared secret", "The same secret"],
          ["RS256, RS384, RS512", "RSA private key", "RSA public key"],
          ["PS256, PS384, PS512", "RSA private key", "RSA public key"],
          ["ES256", "P-256 private key", "P-256 public key"],
          ["ES384, ES512", "P-384 or P-521 private key", "Matching public key"],
          ["EdDSA", "Ed25519 private key", "Ed25519 public key"],
        ],
      },
    },
    {
      heading: "How long should the secret be?",
      paragraphs: [
        "The standard (RFC 7518) asks for a secret at least as long as the hash: 32 bytes for HS256, 48 for HS384 and 64 for HS512. Short or guessable secrets can be found by trying millions of candidates against a single captured token, without contacting your server at all. Some libraries refuse short secrets outright, which shows up as a confusing error when a tutorial's secret is `secret`.",
        "The tool tells you when a secret is too short, and Make a test secret creates a random one of the right length. For other sizes and formats, use the [Random String and Key Generator](/tools/random-string-generator).",
      ],
    },
    {
      heading: "Claims worth setting",
      paragraphs: [
        "Most services check `iss`, `aud` and `exp`, and read the user from `sub`. If your API rejects a token that looks right, compare these with its configuration character by character. Times are whole seconds since 1 January 1970, not milliseconds. If you use several keys, set the key ID so the service knows which public key to use.",
        "To see a token the way your service does, with its claims explained and its signature checked, paste it into the [JWT Decoder](/tools/jwt-decoder).",
      ],
    },
  ],
  useCases: [
    "Backend developers testing how an API treats expired tokens, wrong roles and missing claims.",
    "Frontend developers working before the sign-in service is ready.",
    "Testers preparing tokens for Postman, Insomnia or automated API tests.",
    "Students learning how signing with a secret differs from signing with a key pair.",
  ],
  faq: [
    {
      question: "How do I create a JWT for testing?",
      answer:
        "Edit the example payload, press an expiry button, then press Make a test secret. The signed token appears below, ready to copy. Give your service the same secret so it accepts the token.",
    },
    {
      question: "Can I generate an expired JWT?",
      answer:
        "Yes. Press Already expired and the token gets an expiry time one hour in the past, with an issue time before that. It is still signed correctly, so you test expiry and nothing else.",
    },
    {
      question: "Which key formats can I use?",
      answer:
        "PEM private keys in PKCS#8, PKCS#1 (RSA PRIVATE KEY) or SEC1 (EC PRIVATE KEY) form, and private keys as a JWK. Keys protected with a passphrase need it removed first.",
    },
    {
      question: "Should I paste my production signing key?",
      answer:
        "Better not. The page doesn't send or store it, but a production key is best kept only in your secret store. Make a test key here and use it in a development environment.",
    },
  ],
});
