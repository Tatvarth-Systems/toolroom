import { Network } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "subnet-calculator",
  name: "Subnet Calculator",
  seoTitle: "Subnet Calculator for IPv4 and IPv6 (CIDR)",
  description:
    "Work out network, mask, broadcast and usable addresses for any CIDR block. Split subnets, turn an IP range into CIDR and check if an address is inside.",
  tagline: "Plan networks without counting bits by hand.",
  category: "developer",
  group: "devops",
  audiences: ["developers", "students"],
  keywords: [
    "subnet calculator",
    "cidr calculator",
    "ip subnet calculator",
    "ipv6 subnet calculator",
    "ip range to cidr",
    "subnet mask calculator",
    "cidr to ip range",
    "is ip in subnet",
    "wildcard mask",
  ],
  icon: Network,
  related: [
    "number-base-converter",
    "certificate-decoder",
    "docker-run-to-compose",
  ],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
