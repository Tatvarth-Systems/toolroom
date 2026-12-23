import Link from "next/link";
import { TriangleAlert } from "lucide-react";

/** Warns that new text would lie on top of something, and says what helps. */
export const ClashNote = ({ pages }: { pages: string }) =>
  pages && (
    <p className="flex items-start gap-1.5 text-sm text-warning">
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      <span>
        Something is already printed there on{" "}
        {/^\d+$/.test(pages) ? "page" : "pages"} {pages}. Choose another place
        or distance, or make room with{" "}
        <Link
          href="/tools/resize-pdf-pages"
          className="font-medium underline underline-offset-2"
        >
          Resize PDF Pages
        </Link>{" "}
        first.
      </span>
    </p>
  );
