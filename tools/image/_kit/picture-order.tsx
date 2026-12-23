"use client";

import { useState } from "react";
import { ArrowDownAZ, MoveLeft, MoveRight, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageGrid } from "@/tools/pdf/_kit/page-grid";
import { moveSheets } from "@/tools/pdf/reorder-pdf-pages/logic";

import {
  isOpen,
  titleOf,
  type Entry,
  type PicturesState,
} from "./use-pictures";

/** Shows pictures in their order, to be moved by mouse, buttons or keyboard. */
export const PictureOrder = ({ pictures }: { pictures: PicturesState }) => {
  const [chosen, setChosen] = useState<ReadonlySet<string>>(new Set());
  const { entries, arrange } = pictures;
  const shown = entries.filter(({ error }) => !error);
  const selected = new Set(
    shown.flatMap(({ id }) => (chosen.has(String(id)) ? String(id) : [])),
  );

  /** Moves pictures in front of the one now at a place. */
  const move = (keys: ReadonlySet<string>, before: number) =>
    arrange((all) => {
      const keyed = all
        .filter(({ error }) => !error)
        .map((entry) => ({ key: String(entry.id), entry }));
      return [
        ...moveSheets(keyed, keys, before).map(({ entry }) => entry),
        ...all.filter(({ error }) => error),
      ];
    });
  /** Moves the chosen pictures one place on, as a block. */
  const shift = (by: -1 | 1) => {
    const places = shown.flatMap(({ id }, index) =>
      selected.has(String(id)) ? index : [],
    );
    move(
      selected,
      by < 0
        ? Math.max(0, places[0] - 1)
        : Math.min(shown.length, places[places.length - 1] + 2),
    );
  };
  /** Compares the names of two pictures, with 2 before 10. */
  const byName = (a: Entry, b: Entry) =>
    a.file.name.localeCompare(b.file.name, undefined, { numeric: true }) ||
    a.page - b.page;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(-1)}
        >
          <MoveLeft aria-hidden="true" />
          Earlier
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() => shift(1)}
        >
          <MoveRight aria-hidden="true" />
          Later
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={!selected.size}
          onClick={() =>
            arrange((all) => all.filter(({ id }) => !selected.has(String(id))))
          }
        >
          <Trash2 aria-hidden="true" />
          Remove
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={shown.length < 2}
          onClick={() => arrange((all) => all.toSorted(byName))}
        >
          <ArrowDownAZ aria-hidden="true" />
          Sort by name
        </Button>
      </div>
      <PageGrid
        items={shown.map((entry) => ({
          key: String(entry.id),
          picture: isOpen(entry) ? entry.look.thumb : "",
          label: titleOf(entry),
        }))}
        selected={selected}
        onSelect={setChosen}
        onMove={move}
        label="Pictures in their order"
      />
      <p className="text-sm text-muted">
        Drag pictures into order, or click them and use the buttons.
      </p>
      {entries.map(
        (entry) =>
          entry.error && (
            <p
              key={entry.id}
              className="flex items-center gap-2 text-sm text-danger"
            >
              <span className="min-w-0">
                {titleOf(entry)}: {entry.error}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove ${titleOf(entry)}`}
                onClick={() => pictures.remove(entry.id)}
              >
                <X aria-hidden="true" />
              </Button>
            </p>
          ),
      )}
    </div>
  );
};
