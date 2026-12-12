import Link from "next/link";

import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** The four tiles of the mark, as [x, y]; the second one is the accent tile. */
export const MARK_TILES = [
  [8, 8],
  [17, 8],
  [8, 17],
  [17, 17],
] as const;

/** Renders the ToolRoom mark: a 2×2 grid of tool tiles, one lit in safety orange. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className={cn("size-7 shrink-0", className)}
  >
    <rect width="32" height="32" rx="8" className="fill-foreground" />
    {MARK_TILES.map(([x, y], index) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width="7"
        height="7"
        rx="1.75"
        className={index === 1 ? "fill-accent-bright" : "fill-background"}
      />
    ))}
  </svg>
);

/** Renders the mark and wordmark as a link back to the home page. */
export const Logo = ({ className }: { className?: string }) => (
  <Link
    href="/"
    className={cn("flex items-center gap-2.5 rounded-md", className)}
    aria-label={`${siteConfig.name} home`}
  >
    <LogoMark />
    <span className="font-display text-base font-bold tracking-tight">
      {siteConfig.name}
    </span>
  </Link>
);
