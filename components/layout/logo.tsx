import Link from "next/link";

import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

// app/icon.svg and app/apple-icon.png show the same drawing; change all three together.
/** Renders the ToolRoom mark: a toolbox drawn on a safety-orange tile. */
export const LogoMark = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 32 32"
    aria-hidden="true"
    className={cn("size-7 shrink-0 text-white", className)}
  >
    <rect width="32" height="32" rx="8" fill="#ea580c" />
    <g fill="none" stroke="currentColor" strokeWidth="2">
      <path
        d="M12 11V9.5A1.5 1.5 0 0 1 13.5 8h5A1.5 1.5 0 0 1 20 9.5V11"
        strokeLinecap="round"
      />
      <rect x="7" y="11" width="18" height="13" rx="2.5" />
      <path d="M7 16.5h18M14 16.5v2h4v-2" strokeLinejoin="round" />
    </g>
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
