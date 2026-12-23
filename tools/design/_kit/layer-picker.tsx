"use client";

import { ArrowUp, CopyPlus, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Chooses which layer of a list is being edited, and adds, copies, moves or removes layers. The first one lies on top. */
export const LayerPicker = <T,>({
  layers,
  selected,
  max,
  fresh,
  onSelect,
  onChange,
}: {
  layers: readonly T[];
  selected: number;
  max: number;
  /** The layer that Add puts in. */
  fresh: T;
  onSelect: (index: number) => void;
  onChange: (layers: T[]) => void;
}) => {
  /** Puts a layer in at a position and selects it. */
  const insert = (index: number, layer: T) => {
    onChange([...layers.slice(0, index), layer, ...layers.slice(index)]);
    onSelect(index);
  };

  /** Swaps the selected layer with the one above it. */
  const raise = () => {
    const next = [...layers];
    [next[selected - 1], next[selected]] = [next[selected], next[selected - 1]];
    onChange(next);
    onSelect(selected - 1);
  };

  /** Takes the selected layer out. */
  const remove = () => {
    onChange(layers.filter((_, index) => index !== selected));
    onSelect(Math.max(0, selected - 1));
  };

  return (
    <div className="space-y-3">
      <div role="group" aria-label="Layers" className="flex flex-wrap gap-2">
        {layers.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={index === selected}
            onClick={() => onSelect(index)}
            className={cn(
              "h-9 cursor-pointer rounded-md border px-3 text-sm font-medium",
              index === selected
                ? "border-ring bg-accent-soft"
                : "border-border text-muted hover:text-foreground",
            )}
          >
            Layer {index + 1}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={layers.length >= max}
          onClick={() => insert(layers.length, fresh)}
        >
          <Plus aria-hidden="true" />
          Add
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={layers.length >= max}
          onClick={() => insert(selected + 1, layers[selected])}
        >
          <CopyPlus aria-hidden="true" />
          Duplicate
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={selected === 0}
          onClick={raise}
        >
          <ArrowUp aria-hidden="true" />
          Move up
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={layers.length <= 1}
          onClick={remove}
        >
          <Trash2 aria-hidden="true" />
          Remove
        </Button>
      </div>
    </div>
  );
};
