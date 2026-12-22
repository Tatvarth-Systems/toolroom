import { BadgeCheck } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "certificate-decoder",
  name: "Certificate Decoder",
  seoTitle: "SSL Certificate Decoder: Check Expiry, Names and Chain",
  description:
    "Paste a PEM certificate or CSR to see its names, expiry date, issuer, key and fingerprints. Checks the order of a chain. Decoded in your browser.",
  tagline: "Read a certificate and find out why a browser rejects it.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "ssl certificate decoder",
    "certificate decoder",
    "pem decoder",
    "csr decoder",
    "x509 decoder",
    "certificate expiry check",
    "certificate chain checker",
    "ssl certificate viewer",
    "certificate fingerprint",
  ],
  icon: BadgeCheck,
  related: ["key-pair-generator", "jwt-decoder", "csp-generator"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
