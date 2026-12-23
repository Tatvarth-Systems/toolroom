"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { StatusLine } from "@/tools/data/_table/controls";

import { amountOf } from "../_kit/amount";
import { FileTree } from "../_kit/file-tree";
import { NameField } from "../_kit/name-field";
import { safeName } from "../_kit/safe-path";
import { SaveCopy } from "../_kit/save-copy";
import type { PlacedFile } from "../_kit/types";
import { planFolders } from "./logic";

const EXAMPLES: readonly { label: string; list: string; inside: string }[] = [
  {
    label: "Clients",
    list: "Mehta & Sons\nBlue Lotus Studio\nRao Traders",
    inside: "01 Offers\n02 Invoices\n03 Contracts",
  },
  { label: "Months of a year", list: "2026/{months}", inside: "" },
  { label: "Weeks", list: "Week {01-52}", inside: "" },
  {
    label: "Project",
    list: "New website\n  Design\n    Drafts\n    Final\n  Texts\n  Photos",
    inside: "",
  },
];

const NO_FILES: readonly PlacedFile[] = [];
/** Corrected names shown at once. */
const SHOWN = 5;

/** Bulk Folder Creator: turns a list of names into real folders. */
const BulkFolderCreator = () => {
  const [list, setList] = useState("");
  const [inside, setInside] = useState("");
  const [name, setName] = useState("");
  const [slowList, slowInside] = [
    useDeferredValue(list),
    useDeferredValue(inside),
  ];
  const { folders, changed, tooMany } = useMemo(
    () => planFolders(slowList, slowInside),
    [slowList, slowInside],
  );
  const items = useMemo(
    () => folders.map((path, id) => ({ id, path, size: 0, folder: true })),
    [folders],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Examples:</span>
        {EXAMPLES.map((example) => (
          <Button
            key={example.label}
            variant="secondary"
            size="sm"
            onClick={() => {
              setList(example.list);
              setInside(example.inside);
            }}
          >
            {example.label}
          </Button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          label="Folders, one per line"
          rows={10}
          value={list}
          onChange={setList}
          spellCheck={false}
          placeholder={"Clients/Mehta\nClients/Rao\nWeek {1-12}"}
          hint="Paste names from Excel or type them. A / or a deeper indent makes a subfolder. {1-12} counts, {months} gives all months."
        />
        <TextField
          label="Subfolders for each of them (optional)"
          rows={10}
          value={inside}
          onChange={setInside}
          spellCheck={false}
          placeholder={"Offers\nInvoices\nPhotos"}
          hint="They go into every folder that has no subfolders in the list."
        />
      </div>
      {tooMany && (
        <StatusLine error="These would be more than 20,000 folders. Use smaller numbers or shorter lists." />
      )}
      {folders.length > 0 && (
        <>
          <p role="status" className="text-sm font-medium">
            {amountOf(folders.length, "folder")} will be made.
          </p>
          {changed.length > 0 && (
            <p className="text-sm text-warning">
              Corrected, since not every system allows these names:{" "}
              {changed
                .slice(0, SHOWN)
                .map(({ from, to }) => `“${from}” to “${to}”`)
                .join(", ")}
              {changed.length > SHOWN && ` and ${changed.length - SHOWN} more`}.
            </p>
          )}
          <FileTree items={items} label="New folders" folders />
          <NameField
            label="Name of the ZIP or the folder around them"
            ending=""
            value={name}
            placeholder="New folders"
            onChange={setName}
          />
          <SaveCopy
            files={NO_FILES}
            folders={folders}
            name={safeName(name.trim()) || "New folders"}
          />
        </>
      )}
    </div>
  );
};

export default BulkFolderCreator;
