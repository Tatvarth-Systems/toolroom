import type { LucideIcon } from "lucide-react";

import type { Tone } from "@/catalog/tones";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import type { Crumb } from "@/lib/seo";

import { IconChip } from "./icon-chip";

/** Renders the top of a category or audience page: breadcrumbs, icon, H1 and SEO intro. */
export const CollectionHeader = ({
  crumbs,
  icon,
  tone,
  title,
  intro,
  toolCount,
}: {
  crumbs: readonly Crumb[];
  icon: LucideIcon;
  tone: Tone;
  title: string;
  intro: readonly string[];
  toolCount: number;
}) => (
  <header className="space-y-6">
    <Breadcrumbs crumbs={crumbs} />
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <IconChip icon={icon} tone={tone} size="lg" />
      <div className="max-w-3xl space-y-3">
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {intro.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}
        <p className="font-mono text-sm text-muted">
          {toolCount} free {toolCount === 1 ? "tool" : "tools"}
        </p>
      </div>
    </div>
  </header>
);
