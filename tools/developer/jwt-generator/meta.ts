import { FileKey } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "jwt-generator",
  name: "JWT Generator",
  seoTitle: "JWT Generator: Create and Sign Test Tokens (HS, RS, ES)",
  description:
    "Create signed JWTs for testing with HS256, RS256, ES256, EdDSA and more. Set claims and expiry, make test keys, and sign it all in your browser.",
  tagline:
    "Build and sign JSON Web Tokens for testing, including ones that have expired.",
  category: "developer",
  group: "encoders",
  audiences: ["developers"],
  keywords: [
    "jwt generator",
    "jwt encoder",
    "create jwt token",
    "sign jwt online",
    "jwt token generator",
    "hs256 generator",
    "rs256 jwt",
    "test jwt",
  ],
  icon: FileKey,
  related: ["jwt-decoder", "base64-encoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
