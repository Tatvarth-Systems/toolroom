import type { Size } from "../_kit/paper";
import type { Box } from "../_kit/placement";

/** Card sizes in millimeters, lying. */
export const CARDS = [
  {
    value: "card",
    label: "ID, bank or PAN card",
    width: 85.6,
    height: 53.98,
  },
  {
    value: "passport",
    label: "Passport page",
    width: 125,
    height: 88,
  },
  {
    value: "large",
    label: "Large card (ID-2)",
    width: 105,
    height: 74,
  },
] as const;

export type CardName = (typeof CARDS)[number]["value"];

export type CardOptions = {
  /** All sizes are in points. */
  paper: Size;
  card: Size;
  /** Sides to place: front only, or front and back. */
  sides: number;
  /** Puts the back beside the front, not below it. */
  beside: boolean;
  copies: number;
  gap: number;
  margin: number;
};

/** Finds how many rows and columns of cards a sheet holds. */
const fitCards = ({ paper, card, gap, margin }: CardOptions) => ({
  columns: Math.floor((paper.width - 2 * margin + gap) / (card.width + gap)),
  rows: Math.floor((paper.height - 2 * margin + gap) / (card.height + gap)),
});

/** Tells how many copies of a card fit on one sheet. */
export const mostCopies = (options: CardOptions): number => {
  const { sides, beside } = options;
  const { columns, rows } = fitCards(options);
  return beside
    ? Math.floor(columns / sides) * rows
    : columns * Math.floor(rows / sides);
};

/** Places the cards in the middle of a sheet, listed copy by copy with the front first. */
export const placeCards = (options: CardOptions): Box[] => {
  const { paper, card, sides, beside, copies, gap } = options;
  const { columns } = fitCards(options);
  const across = beside ? sides : 1;
  const down = beside ? 1 : sides;
  const count = Math.min(copies, mostCopies(options));
  if (!count) return [];
  const perRow = Math.min(count, Math.floor(columns / across));
  const usedColumns = perRow * across;
  const usedRows = Math.ceil(count / perRow) * down;
  const left =
    (paper.width - usedColumns * card.width - (usedColumns - 1) * gap) / 2;
  const top =
    (paper.height + usedRows * card.height + (usedRows - 1) * gap) / 2;
  return Array.from({ length: count * sides }, (_, index) => {
    const [copy, side] = [Math.floor(index / sides), index % sides];
    const column = (copy % perRow) * across + (beside ? side : 0);
    const row = Math.floor(copy / perRow) * down + (beside ? 0 : side);
    return {
      x: left + column * (card.width + gap),
      y: top - card.height - row * (card.height + gap),
      ...card,
    };
  });
};
