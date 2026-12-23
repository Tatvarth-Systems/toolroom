"use client";

import type { PictureUrls } from "../_marks/marks-layer";
import { EditLayer } from "./edit-layer";
import { PageStack } from "./page-stack";
import { HistoryButtons, ItemButtons } from "./properties";
import type { Editor } from "./use-editor";

/** The pages of a file with everything the visitor put on them. */
export const EditorPages = ({
  editor,
  pictures,
  target,
}: {
  editor: Editor;
  pictures: PictureUrls;
  /** Page to scroll to. A new object scrolls there again. */
  target?: { page: number };
}) => (
  <PageStack
    pdf={editor.pdf}
    target={target}
    onPageChange={editor.setPage}
    bar={
      <div className="ml-auto flex flex-wrap items-center gap-x-3">
        <ItemButtons editor={editor} />
        <HistoryButtons editor={editor} />
      </div>
    }
  >
    {(page, scale) => (
      <EditLayer
        editor={editor}
        page={page}
        scale={scale}
        pictures={pictures}
      />
    )}
  </PageStack>
);
