"use client";

import { useMemo } from "react";
import { Eraser, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { pluralize } from "@/lib/utils";
import { formatBytes } from "@/tools/data/_table/format";

import { FileTree } from "./file-tree";
import type { FilesState } from "./use-files";

/** Shows gathered files in their folders, with a way to take some out again. */
export const GatheredFiles = ({ state }: { state: FilesState }) => {
  const { files, systemCount, withSystem, setWithSystem, remove, clear } =
    state;
  const items = useMemo(
    () =>
      files.map(({ path, file }, id) => ({
        id,
        path,
        size: file.size,
        modified: file.lastModified,
      })),
    [files],
  );
  const size = items.reduce((sum, item) => sum + item.size, 0);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-sm">
          <span className="font-medium">{pluralize(files.length, "file")}</span>
          <span className="text-muted"> · {formatBytes(size)}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={clear}>
          <Eraser aria-hidden="true" />
          Clear
        </Button>
      </div>
      <FileTree
        items={items}
        label="Your files"
        height={324}
        actions={(row) => (
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            aria-label={`Remove ${row.name}`}
            onClick={() => remove(row.ids)}
          >
            <X aria-hidden="true" />
          </Button>
        )}
      />
      {systemCount > 0 && (
        <Checkbox
          label={`Include ${pluralize(systemCount, "hidden system file")}, such as .DS_Store or Thumbs.db`}
          checked={withSystem}
          onChange={() => setWithSystem(!withSystem)}
        />
      )}
    </div>
  );
};
