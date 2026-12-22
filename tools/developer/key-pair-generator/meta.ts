import { KeySquare } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "key-pair-generator",
  name: "SSH and RSA Key Generator",
  seoTitle: "SSH Key Generator Online: Ed25519, RSA and ECDSA Keys",
  description:
    "Create SSH, RSA, ECDSA and Ed25519 key pairs in OpenSSH, PEM or JWK format. Keys are made by your browser and never leave your device.",
  tagline: "Create SSH, RSA and ECDSA key pairs without typing a command.",
  category: "developer",
  group: "generators",
  audiences: ["developers"],
  keywords: [
    "ssh key generator",
    "rsa key generator",
    "ed25519 key generator",
    "generate ssh key online",
    "public private key generator",
    "pem key generator",
    "ecdsa key generator",
    "jwk generator",
  ],
  icon: KeySquare,
  related: ["jwt-generator", "random-string-generator", "certificate-decoder"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
