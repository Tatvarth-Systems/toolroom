import { Stat } from "@/components/ui/stat";
import { cn } from "@/lib/utils";

export type StatTile = { label: string; value: string };

/** A grid of labelled figures, such as the totals of a counter. */
export const StatGrid = ({
  tiles,
  className,
}: {
  tiles: readonly StatTile[];
  className?: string;
}) => (
  <dl className={cn("grid grid-cols-2 gap-2", className)}>
    {tiles.map((tile) => (
      <Stat key={tile.label} label={tile.label} value={tile.value} />
    ))}
  </dl>
);
