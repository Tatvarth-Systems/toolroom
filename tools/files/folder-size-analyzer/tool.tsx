"use client";

import { Fragment, useMemo, useState } from "react";
import {
  ChevronRight,
  Eraser,
  File as FileIcon,
  FileSpreadsheet,
  Folder,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Stat } from "@/components/ui/stat";
import { downloadText } from "@/lib/download";
import { pluralize } from "@/lib/utils";
import { writeCsv } from "@/tools/data/_table/csv";
import { formatBytes, formatCount } from "@/tools/data/_table/format";

import { FolderDrop } from "../_kit/folder-drop";
import { SampleButton } from "../_kit/sample-button";
import { buildTree, type TreeItem } from "../_kit/tree";
import type { PlacedFile } from "../_kit/types";
import { useFiles } from "../_kit/use-files";
import {
  endingShares,
  findFolder,
  folderShares,
  kindShares,
  largestFiles,
  percent,
  yearShares,
  type Share,
} from "./logic";

/** Rows shown at first, and added with every press of the button. */
const PAGE = 50;
const MOST_FILES = 500;

type View = "folders" | "files" | "kinds" | "endings" | "years";

const VIEWS: readonly { value: View; label: string }[] = [
  { value: "folders", label: "Folders" },
  { value: "files", label: "Largest files" },
  { value: "kinds", label: "Kinds" },
  { value: "endings", label: "Endings" },
  { value: "years", label: "Years" },
];

const SAMPLE: readonly (readonly [
  path: string,
  kilobytes: number,
  year: number,
])[] = [
  ["Laptop/Videos/Wedding/Ceremony.mp4", 5200, 2023],
  ["Laptop/Videos/Wedding/Party.mp4", 3100, 2023],
  ["Laptop/Videos/Screen recording.mov", 1900, 2026],
  ["Laptop/Photos/2025/Goa/IMG_0101.jpg", 420, 2025],
  ["Laptop/Photos/2025/Goa/IMG_0102.jpg", 390, 2025],
  ["Laptop/Photos/Scan.png", 260, 2021],
  ["Laptop/Documents/Thesis.docx", 180, 2022],
  ["Laptop/Documents/Bills/Electricity.pdf", 90, 2026],
  ["Laptop/Downloads/setup.exe", 2400, 2020],
  ["Laptop/Downloads/archive.zip", 1300, 2021],
];

/** Makes a folder with a few large files, whose content is only zeros. */
const sampleFolder = (): PlacedFile[] =>
  SAMPLE.map(([path, kilobytes, year]) => ({
    path,
    file: new File([new Uint8Array(kilobytes * 1024)], path.split("/").pop()!, {
      lastModified: new Date(year, 5, 10).getTime(),
    }),
  }));

/** One row: a name with a bar for its part of the whole. */
const ShareRow = ({
  share: { name, size, count, folder, path },
  total,
  largest,
  view,
  onOpen,
}: {
  share: Share;
  total: number;
  /** The size that fills the whole bar. */
  largest: number;
  view: View;
  onOpen?: () => void;
}) => (
  <li className="px-3 py-2 text-sm">
    <div className="flex items-center gap-2">
      {folder ? (
        <Folder
          className="size-4 shrink-0 text-cyan-600 dark:text-cyan-400"
          aria-hidden="true"
        />
      ) : (
        path && (
          <FileIcon className="size-4 shrink-0 text-muted" aria-hidden="true" />
        )
      )}
      <span className="min-w-0 flex-1">
        {onOpen ? (
          <button
            type="button"
            onClick={onOpen}
            className="flex max-w-full cursor-pointer items-center gap-1 font-medium underline-offset-2 hover:underline"
          >
            <span className="truncate">{name}</span>
            <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <span className="block truncate" title={path ?? name}>
            {name}
          </span>
        )}
        {view === "files" && path && path !== name && (
          <span className="block truncate text-xs text-muted" title={path}>
            {path.slice(0, -name.length - 1)}
          </span>
        )}
      </span>
      {!path && (
        <span className="hidden shrink-0 text-xs text-muted tabular-nums sm:inline">
          {formatCount(count)} {count === 1 ? "file" : "files"}
        </span>
      )}
      <span className="w-20 shrink-0 text-right tabular-nums">
        {formatBytes(size)}
      </span>
      <span className="w-12 shrink-0 text-right text-xs text-muted tabular-nums">
        {percent(size, total)}
      </span>
    </div>
    <div
      aria-hidden="true"
      className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted"
    >
      <div
        className="h-full rounded-full bg-cyan-600 dark:bg-cyan-500"
        style={{ width: `${largest ? (size / largest) * 100 : 0}%` }}
      />
    </div>
  </li>
);

/** Folder Size Analyzer: shows which folders, files and kinds of files take up the space. */
const FolderSizeAnalyzer = () => {
  const state = useFiles();
  const { files } = state;
  const [view, setView] = useState<View>("folders");
  const [place, setPlace] = useState("");
  const [shown, setShown] = useState(PAGE);

  const items = useMemo<TreeItem[]>(
    () =>
      files.map(({ path, file }, id) => ({
        id,
        path,
        size: file.size,
        modified: file.lastModified,
      })),
    [files],
  );
  const tree = useMemo(() => buildTree(items), [items]);
  const node = findFolder(tree, place);
  const shares = useMemo(() => {
    if (view === "folders") return folderShares(node);
    const inside = node.ids.map((id) => items[id]);
    if (view === "files") return largestFiles(inside, MOST_FILES);
    if (view === "kinds") return kindShares(inside);
    if (view === "endings") return endingShares(inside);
    return yearShares(inside);
  }, [view, node, items]);
  const largest = shares.reduce((most, { size }) => Math.max(most, size), 0);
  const parts = node.key.split("/").filter(Boolean);

  /** Goes into a folder. */
  const open = (key: string) => {
    setPlace(key);
    setShown(PAGE);
  };

  /** Shows the first folder that has more than one thing in it. */
  const add = (added: PlacedFile[]) => {
    state.add(added);
    if (state.empty) {
      const [top] = added[0].path.split("/");
      open(
        added.every(({ path }) => path.startsWith(`${top}/`)) ? `${top}/` : "",
      );
    }
  };

  /** Saves what is shown as a table. */
  const saveList = () =>
    downloadText(
      writeCsv(
        [
          ["Name", "Folder", "Files", "Bytes", "Share"],
          ...shares.map(({ name, path, count, size }) => [
            name,
            path
              ? path.slice(0, Math.max(0, path.length - name.length - 1))
              : parts.join("/"),
            String(count),
            String(size),
            percent(size, node.size),
          ]),
        ],
        { bom: true, guardFormulas: true },
      ),
      "folder-sizes.csv",
      "text/csv",
    );

  return (
    <div className="space-y-5">
      <FolderDrop
        onFiles={add}
        title={state.empty ? "Drop a folder to measure" : "Drop more to add it"}
        hint="Your browser may call this an upload. Only names and sizes are read, and nothing leaves your device."
        className={state.empty ? "py-12" : "py-5"}
      >
        {state.empty && <SampleButton onClick={() => add(sampleFolder())} />}
      </FolderDrop>
      {!state.empty && (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Stat label="Size" value={formatBytes(node.size)} />
            <Stat label="Files" value={formatCount(node.count)} />
            <Stat
              label="Average file"
              value={formatBytes(Math.round(node.size / (node.count || 1)))}
              className="max-sm:col-span-2"
            />
          </dl>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <nav
              aria-label="Folder"
              className="flex flex-wrap items-center gap-1 text-sm"
            >
              <Button variant="ghost" size="sm" onClick={() => open("")}>
                Everything
              </Button>
              {parts.map((part, index) => (
                <Fragment key={index}>
                  <ChevronRight
                    className="size-4 text-muted"
                    aria-hidden="true"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="max-w-48"
                    aria-current={
                      index === parts.length - 1 ? "location" : undefined
                    }
                    onClick={() =>
                      open(`${parts.slice(0, index + 1).join("/")}/`)
                    }
                  >
                    <span className="truncate">{part}</span>
                  </Button>
                </Fragment>
              ))}
            </nav>
            <Button variant="ghost" size="sm" onClick={state.clear}>
              <Eraser aria-hidden="true" />
              Clear
            </Button>
          </div>
          <SegmentedControl
            label="What to show"
            options={VIEWS}
            value={view}
            className="flex-wrap"
            onChange={(next) => {
              setView(next);
              setShown(PAGE);
            }}
          />
          <ul className="divide-y divide-border rounded-md border border-border bg-surface">
            {shares.slice(0, shown).map((share) => (
              <ShareRow
                key={share.key}
                share={share}
                total={node.size}
                largest={largest}
                view={view}
                onOpen={share.folder ? () => open(share.key) : undefined}
              />
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            {shares.length > shown && (
              <Button
                variant="secondary"
                onClick={() => setShown(shown + PAGE)}
              >
                Show more ({formatCount(shares.length - shown)} left)
              </Button>
            )}
            <Button variant="secondary" onClick={saveList}>
              <FileSpreadsheet aria-hidden="true" />
              Save this view as CSV
            </Button>
          </div>
          {state.systemCount > 0 && (
            <p className="text-xs text-muted">
              {pluralize(state.systemCount, "hidden system file")}, such as
              .DS_Store or Thumbs.db, not counted.
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default FolderSizeAnalyzer;
