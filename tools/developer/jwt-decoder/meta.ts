import { KeyRound } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "jwt-decoder",
  name: "JWT Decoder and Verifier",
  seoTitle: "JWT Decoder: Read Claims, Check Expiry, Verify Signature",
  description:
    "Decode a JWT to see its header, claims and expiry in plain words, and verify the signature with a secret, PEM key or JWKS. Tokens stay in your browser.",
  tagline:
    "Read what is inside a JSON Web Token, see if it expired and check its signature.",
  category: "developer",
  group: "encoders",
  audiences: ["developers"],
  keywords: [
    "jwt decoder",
    "jwt decode",
    "decode jwt token",
    "jwt verify",
    "jwt parser",
    "json web token",
    "jwt expiry check",
    "jwks verify",
  ],
  icon: KeyRound,
  related: ["jwt-generator", "base64-encoder", "json-formatter"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
  featured: true,
});
