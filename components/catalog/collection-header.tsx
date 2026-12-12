import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import type { Tone } from "@/catalog/tones";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import type { Crumb } from "@/lib/seo";

import { IconChip } from "./icon-chip";

/** Renders the top of a category, group or role page: breadcrumbs, icon, H1, SEO intro and counts. */
export const CollectionHeader = ({
  crumbs,
  icon,
  tone,
  eyebrow,
  title,
  intro,
  meta,
  children,
}: {
  crumbs: readonly Crumb[];
  icon: LucideIcon;
  tone: Tone;
  /** Small label above the H1, e.g. the parent category. */
  eyebrow?: string;
  title: string;
  intro: readonly string[];
  /** One-line summary under the intro, e.g. "2 tools · 5 coming soon". */
  meta: string;
  children?: ReactNode;
}) => (
  <header className="space-y-6">
    <Breadcrumbs crumbs={crumbs} />
    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
      <IconChip icon={icon} tone={tone} size="lg" />
      <div className="max-w-3xl space-y-3">
        {eyebrow && <p className="text-sm font-medium text-muted">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {intro.map((paragraph) => (
          <p key={paragraph} className="leading-relaxed text-muted">
            {paragraph}
          </p>
        ))}
        <p className="font-mono text-xs text-muted">{meta}</p>
        {children}
      </div>
    </div>
  </header>
);
