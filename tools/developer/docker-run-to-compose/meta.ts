import { Container } from "lucide-react";

import { defineTool } from "@/catalog/types";

export const meta = defineTool({
  slug: "docker-run-to-compose",
  name: "Docker Run to Compose",
  seoTitle: "Docker Run to Docker Compose Converter",
  description:
    "Paste a docker run command and get a Compose file with ports, volumes, networks and health checks. Says what can't be converted. Runs in your browser.",
  tagline: "Turn a long docker run command into a file you can keep.",
  category: "developer",
  group: "devops",
  audiences: ["developers"],
  keywords: [
    "docker run to compose",
    "docker run to docker compose",
    "docker compose generator",
    "composerize",
    "convert docker command",
    "docker compose yaml",
    "docker to compose converter",
    "compose file generator",
  ],
  icon: Container,
  related: ["env-file-compare", "secret-redactor", "yaml-to-json"],
  addedAt: "2026-12-22",
  updatedAt: "2026-12-22",
  status: "stable",
});
