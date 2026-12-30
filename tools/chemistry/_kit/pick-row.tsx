import { Button } from "@/components/ui/button";

/** A row of examples that fill a field with one tap. */
export const PickRow = ({
  label,
  picks,
  onPick,
}: {
  label: string;
  picks: readonly { label: string; value: string }[];
  onPick: (value: string) => void;
}) => (
  <div role="group" aria-label={label} className="space-y-2">
    <p className="text-sm font-medium">{label}</p>
    <div className="flex flex-wrap gap-2">
      {picks.map((pick) => (
        <Button
          key={pick.value}
          variant="secondary"
          size="sm"
          onClick={() => onPick(pick.value)}
        >
          {pick.label}
        </Button>
      ))}
    </div>
  </div>
);
