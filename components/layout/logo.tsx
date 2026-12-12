import Link from "next/link";

import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** Renders the ToolRoom mark: a toolbox drawn on an accent tile. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className={cn("size-8 shrink-0", className)}
  >
    <rect width="32" height="32" rx="8" className="fill-accent" />
    <path
      d="M12 11V9.5A1.5 1.5 0 0 1 13.5 8h5A1.5 1.5 0 0 1 20 9.5V11"
      className="stroke-accent-foreground"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
    <rect
      x="7"
      y="11"
      width="18"
      height="13"
      rx="2.5"
      className="stroke-accent-foreground"
      strokeWidth="2"
      fill="none"
    />
    <path
      d="M7 16.5h18M14 16.5v2h4v-2"
      className="stroke-accent-foreground"
      strokeWidth="2"
      fill="none"
      strokeLinejoin="round"
    />
  </svg>
);

/** Renders the mark and wordmark as a link back to the home page. */
export const Logo = ({ className }: { className?: string }) => (
  <Link
    href="/"
    className={cn("flex items-center gap-2.5 rounded-lg", className)}
    aria-label={`${siteConfig.name} home`}
  >
    <LogoMark />
    <span className="font-display text-lg font-bold tracking-tight">
      Tool<span className="text-accent">Room</span>
    </span>
  </Link>
);
