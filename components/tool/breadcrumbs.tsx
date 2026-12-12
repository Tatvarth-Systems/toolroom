import Link from "next/link";
import { ChevronRight } from "lucide-react";

import type { Crumb } from "@/lib/seo";

/** Renders the breadcrumb trail; the last crumb is the current page and isn't a link. */
export const Breadcrumbs = ({ crumbs }: { crumbs: readonly Crumb[] }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
      {crumbs.map((crumb, index) => {
        const last = index === crumbs.length - 1;
        return (
          <li key={crumb.path} className="flex items-center gap-1">
            {last ? (
              <span aria-current="page" className="text-foreground">
                {crumb.name}
              </span>
            ) : (
              <>
                <Link
                  href={crumb.path}
                  className="underline-offset-4 hover:text-foreground hover:underline"
                >
                  {crumb.name}
                </Link>
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
