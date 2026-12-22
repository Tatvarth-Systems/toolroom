import { Smartphone } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "totp-generator",
  name: "2FA Code Generator",
  seoTitle: "2FA Code Generator: TOTP Codes from a Key or QR Code",
  description:
    "Get 2FA codes from a setup key, an otpauth link or a picture of the QR code, even a Google Authenticator export. The key never leaves your browser.",
  tagline: "Get your login code on a computer when the phone isn't at hand.",
  category: "security",
  group: "passwords",
  audiences: ["developers", "small-business"],
  keywords: [
    "2fa code generator",
    "totp generator",
    "authenticator online",
    "2fa authenticator",
    "otp generator from secret key",
    "google authenticator export decoder",
    "totp qr code generator",
    "otpauth",
    "two factor code",
  ],
  icon: Smartphone,
  related: [
    "password-generator",
    "password-checkup",
    "qr-code-scanner",
    "jwt-decoder",
  ],
  addedAt: "2026-12-23",
  updatedAt: "2026-12-23",
  status: "stable",
});
