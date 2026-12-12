import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { toneDotClasses, type Tone } from "@/catalog/tones";
import { Breadcrumbs } from "@/components/tool/breadcrumbs";
import type { Crumb } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { IconChip } from "./icon-chip";

/**
 * Renders the top of a category, group or role page: breadcrumbs, then a
 * banner with the collection's tone on its top edge, its icon, H1, SEO intro
 * and counts, over a faint pegboard.
 */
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
  <header className="space-y-5">
    <Breadcrumbs crumbs={crumbs} />
    <div className="relative overflow-hidden rounded-card border border-border bg-surface">
      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-1", toneDotClasses[tone])}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-pegboard [mask-image:radial-gradient(ellipse_60%_100%_at_100%_0%,black,transparent_70%)]"
      />
      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-start sm:p-8">
        <IconChip icon={icon} tone={tone} size="lg" />
        <div className="max-w-3xl space-y-3">
          {eyebrow && (
            <p className="text-sm font-medium text-muted">{eyebrow}</p>
          )}
          <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
          {intro.map((paragraph) => (
            <p key={paragraph} className="leading-relaxed text-muted">
              {paragraph}
            </p>
          ))}
          <p className="inline-flex rounded-full border border-border-strong bg-surface px-2.5 py-0.5 font-mono text-xs text-muted">
            {meta}
          </p>
          {children}
        </div>
      </div>
    </div>
  </header>
);
