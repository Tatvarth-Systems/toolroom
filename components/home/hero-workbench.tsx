import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { getCategory, type ToolMeta } from "@/catalog";
import { IconChip } from "@/components/catalog/icon-chip";

import { WordCountDemo } from "./word-count-demo";

/** The hero's workbench: a live Word Counter on a card, proving "runs on your device" by doing it. */
export const HeroWorkbench = ({ tool }: { tool: ToolMeta }) => (
  <div className="relative">
    {/* A second sheet peeking out behind the card, like work stacked on a bench. */}
    <div
      aria-hidden="true"
      className="absolute inset-0 translate-x-2 translate-y-2 rotate-[1.5deg] rounded-2xl border border-border bg-surface-muted"
    />
    <section
      aria-label={`${tool.name} demo`}
      className="relative rounded-2xl border border-border-strong bg-surface shadow-[0_24px_48px_-28px_rgb(28_25_23/0.35)]"
    >
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <IconChip
          icon={tool.icon}
          tone={getCategory(tool.category)?.tone ?? "stone"}
          size="sm"
        />
        <p className="text-sm font-semibold">{tool.name}</p>
        <p className="ml-auto flex items-center gap-1.5 text-xs text-success">
          <span className="relative flex size-2" aria-hidden="true">
            <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60" />
            <span className="relative size-2 rounded-full bg-success" />
          </span>
          On this device
        </p>
      </div>
      <WordCountDemo />
      <div className="flex items-center justify-between gap-3 border-t border-dashed border-border px-4 py-3 text-xs text-muted">
        <span>Nothing you type here leaves this tab.</span>
        <Link
          href={`/tools/${tool.slug}`}
          className="inline-flex shrink-0 items-center gap-1 font-medium text-accent underline-offset-4 hover:underline"
        >
          Open full tool
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  </div>
);
