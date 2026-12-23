"use client";

import { useState } from "react";
import { Lock, LockOpen, Shuffle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ColorField } from "@/components/ui/color-field";
import { CopyButton } from "@/components/ui/copy-button";
import { SelectField } from "@/components/ui/select-field";
import { parseColor, readableOn } from "@/lib/color";
import { useHydrated } from "@/lib/use-hydrated";
import { useHash } from "@/tools/time/_kit/use-hash";

import { ColorExport } from "../_kit/color-export";
import {
  baseFrom,
  buildPalette,
  HARMONY_OPTIONS,
  keepLocked,
  PREFIX,
  readPalette,
  writePalette,
  type Harmony,
} from "./logic";

const START = "#0f766e";

/** Builds a palette of five colors from a base color, with locks, export and a link to share. */
const PaletteGenerator = () => {
  const hash = useHash(PREFIX);
  const hydrated = useHydrated();
  const [picked, setBase] = useState<string>();
  const [harmony, setHarmony] = useState<Harmony>("complementary");
  const [edited, setEdited] = useState<string[]>();
  const [locked, setLocked] = useState<ReadonlySet<number>>(new Set());
  const shared = readPalette(hash);
  // A shared link holds only the five colors, so the second one, usually the strongest, stands in for the base.
  const base = picked ?? shared?.[1] ?? START;
  const colors = edited ?? shared ?? buildPalette(base, harmony);
  const link = hydrated
    ? `${location.origin}${location.pathname}#${writePalette(colors)}`
    : "";

  /** Shows a palette and keeps it in the page address, so reloading or bookmarking doesn't lose it. */
  const show = (next: string[]) => {
    setEdited(next);
    window.history.replaceState(null, "", `#${writePalette(next)}`);
  };

  /** Builds the palette again, leaving locked colors alone. */
  const rebuild = (nextBase: string, nextHarmony: Harmony) => {
    setBase(nextBase);
    setHarmony(nextHarmony);
    show(keepLocked(colors, buildPalette(nextBase, nextHarmony), locked));
  };

  /** Locks or unlocks one color. */
  const toggleLock = (index: number) => {
    const next = new Set(locked);
    if (!next.delete(index)) next.add(index);
    setLocked(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <ColorField
          label="Base color"
          value={base}
          onChange={(next) => rebuild(next, harmony)}
          className="w-full sm:w-44"
        />
        <SelectField
          label="Harmony"
          options={HARMONY_OPTIONS}
          value={harmony}
          onChange={(next) => rebuild(base, next as Harmony)}
          className="w-full sm:w-80"
        />
        <Button
          className="h-10"
          onClick={() =>
            rebuild(
              baseFrom(Math.random(), Math.random(), Math.random()),
              harmony,
            )
          }
        >
          <Shuffle aria-hidden="true" />
          Surprise me
        </Button>
      </div>

      <ol className="grid gap-2 sm:grid-cols-5 sm:gap-0">
        {colors.map((hex, index) => {
          const isLocked = locked.has(index);
          const LockIcon = isLocked ? Lock : LockOpen;
          return (
            <li
              key={index}
              className="flex items-center justify-between gap-2 p-3 max-sm:rounded-lg sm:min-h-52 sm:flex-col sm:items-stretch sm:first:rounded-l-card sm:last:rounded-r-card"
              style={{
                backgroundColor: hex,
                color: readableOn(parseColor(hex)!),
              }}
            >
              <button
                type="button"
                aria-pressed={isLocked}
                aria-label={`Lock color ${index + 1}, ${hex}`}
                onClick={() => toggleLock(index)}
                className="grid size-9 cursor-pointer place-items-center rounded-md hover:bg-current/15"
              >
                <LockIcon className="size-4" aria-hidden="true" />
              </button>
              <CopyButton
                value={hex}
                label={hex}
                variant="ghost"
                className="font-mono text-current hover:bg-current/15 hover:text-current"
              />
            </li>
          );
        })}
      </ol>

      <details className="rounded-lg border border-border px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium">
          Fine-tune each color
        </summary>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {colors.map((hex, index) => (
            <ColorField
              key={index}
              label={`Color ${index + 1}`}
              value={hex}
              onChange={(next) =>
                show(colors.map((color, i) => (i === index ? next : color)))
              }
            />
          ))}
        </div>
      </details>

      <ColorExport
        family="palette"
        colors={colors.map((hex, index) => ({ name: String(index + 1), hex }))}
      />
      <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
        <CopyButton value={link} label="Copy link to this palette" />
        The colors are part of the link itself. Nothing is stored online.
      </div>
    </div>
  );
};

export default PaletteGenerator;
