import { defineContent } from "@/catalog/types";

export const content = defineContent({
  howTo: [
    "Paste your token. A `Bearer` prefix, quotes and line breaks are removed for you.",
    "Read the status line to see whether it has expired and which algorithm it uses.",
    "Check the claims table, which explains the common claims and shows times in your own time zone.",
    "To check the signature, enter the shared secret, or paste the issuer's public key, certificate or JWKS.",
  ],
  sections: [
    {
      heading: "What is inside a JWT",
      paragraphs: [
        "A JSON Web Token is three pieces of Base64URL text joined by dots. The header names the signing algorithm and often the key. The payload holds the claims: who the user is, who issued the token and when it expires. The signature proves that the first two parts haven't been changed since the issuer signed them.",
        "The header and payload are only encoded, not encrypted. Anyone holding the token can read them, which is why this page can show them without any key, and why passwords and other secrets should never go in a payload.",
      ],
      table: {
        caption: "Claims defined by the JWT standard (RFC 7519)",
        head: ["Claim", "Meaning"],
        rows: [
          ["`iss`", "Who issued the token"],
          ["`sub`", "The user or account it is about"],
          ["`aud`", "The service that should accept it"],
          ["`exp`", "When it stops being valid"],
          ["`nbf`", "When it starts being valid"],
          ["`iat`", "When it was issued"],
          ["`jti`", "A unique ID for the token"],
        ],
      },
    },
    {
      heading: "Decoding is not verifying",
      paragraphs: [
        "Reading a token tells you what it says, not whether it is true. Anyone can write a token that claims to be an administrator. Only the signature check shows that it came from someone holding the right key, so a server must verify every token before trusting it.",
        "Algorithms starting with HS use one shared secret for signing and checking. RS, PS, ES and EdDSA use a key pair: the issuer signs with a private key and everyone else checks with the public one. Sign-in providers publish their public keys as a JWKS, a JSON document whose address is listed as `jwks_uri` in their configuration. Paste the whole document and the key that matches the token's `kid` is picked automatically.",
      ],
    },
    {
      heading: "Why was my token rejected?",
      paragraphs: [
        "Expiry is the most common reason. The status line counts down to `exp`, or says how long ago it passed. The next most common is a wrong audience: the token is valid, but `aud` names a different service. After that come a wrong issuer address, often just a missing trailing slash, and clocks that disagree by a few seconds.",
        "Times in a JWT are in seconds. Code that uses `Date.now()` without dividing by 1000 writes milliseconds, and the token then appears to be valid for tens of thousands of years. The tool warns about this, about unsigned tokens with the algorithm `none`, and about tokens with no expiry.",
      ],
    },
    {
      heading: "Is it safe to paste a token here?",
      paragraphs: [
        "A live access token works like a password until it expires, so it matters where you paste it. This page decodes and verifies with your browser's own cryptography, and neither the token nor the key is sent or stored. You can confirm that in the Network tab of your browser's developer tools. If your team has rules about production tokens, use one from a test environment, or make one with the [JWT Generator](/tools/jwt-generator).",
      ],
    },
  ],
  useCases: [
    "Backend developers finding out why an API answers 401 to a token that looks fine.",
    "Frontend developers checking which roles and scopes a signed-in user received.",
    "Teams setting up single sign-on and comparing the issuer and audience with their configuration.",
    "Testers confirming that a token expires when it should.",
  ],
  faq: [
    {
      question: "Can I decode a JWT without the secret?",
      answer:
        "Yes. The header and payload are only Base64URL encoded, so they can be read by anyone. The secret or public key is needed only to check the signature.",
    },
    {
      question: "How do I check if a JWT has expired?",
      answer:
        "Paste it and read the status line, which compares the exp claim with your device's clock and updates every second. If your clock is wrong, the result will be too.",
    },
    {
      question: "Which algorithms can it verify?",
      answer:
        "HS256, HS384, HS512, RS256, RS384, RS512, PS256, PS384, PS512, ES256, ES384, ES512 and EdDSA with Ed25519 keys. Ed25519 needs a recent browser version.",
    },
    {
      question: "Why does the signature not match when the secret is right?",
      answer:
        "The secret may be stored as Base64, in which case tick The secret is Base64 encoded. Otherwise look for a stray space or line break at the end, or a token that was cut when it was copied.",
    },
    {
      question: "Can it open encrypted tokens?",
      answer:
        "No. A token with five parts is a JWE, and its contents can only be read with the recipient's private key. The tool tells you when you have pasted one.",
    },
  ],
});
