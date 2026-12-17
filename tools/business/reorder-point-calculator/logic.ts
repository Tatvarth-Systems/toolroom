export type ReorderInput = {
  /** Units sold on a usual day. */
  daily: number;
  /** Days from placing the order to having the stock on the shelf. */
  leadDays: number;
  /** Extra sales expected in the coming season, in percent. */
  seasonRise: number;
  buffer:
    | { kind: "days"; days: number }
    /** Busiest day's sales and the slowest delivery so far. */
    | { kind: "worst"; maxDaily: number; maxLeadDays: number };
  /** Units in hand now, counting orders already on the way. */
  stock?: number;
  /** How many days one order should last. */
  coverDays?: number;
  /** Units in a carton, when the supplier won't split one. */
  packSize?: number;
};

export type ReorderResult = {
  /** Usual daily sales with the season's rise. */
  daily: number;
  duringLead: number;
  safetyStock: number;
  reorderPoint: number;
  /** Days of selling left; undefined without stock or sales. */
  daysLeft?: number;
  /** Days until the reorder point is reached; 0 or less means order now. */
  daysToOrder?: number;
  orderUnits?: number;
  cartons?: number;
};

/** Rounds units up to a whole one, ignoring float dust. */
const wholeUnits = (units: number): number => Math.ceil(units - 1e-9);

/** Finds the stock level to order at, and the size of the order. */
export const calculateReorder = (input: ReorderInput): ReorderResult => {
  const season = 1 + input.seasonRise / 100;
  const daily = input.daily * season;
  const duringLead = wholeUnits(daily * input.leadDays);
  const safetyStock =
    input.buffer.kind === "days"
      ? wholeUnits(daily * input.buffer.days)
      : Math.max(
          0,
          wholeUnits(
            input.buffer.maxDaily * season * input.buffer.maxLeadDays -
              daily * input.leadDays,
          ),
        );
  const reorderPoint = duringLead + safetyStock;
  const known = input.stock !== undefined && daily > 0;
  const wanted =
    input.coverDays === undefined
      ? undefined
      : wholeUnits(daily * input.coverDays);
  const cartons =
    wanted !== undefined && input.packSize
      ? wholeUnits(wanted / input.packSize)
      : undefined;
  return {
    daily,
    duringLead,
    safetyStock,
    reorderPoint,
    daysLeft: known ? input.stock! / daily : undefined,
    daysToOrder: known ? (input.stock! - reorderPoint) / daily : undefined,
    orderUnits: cartons !== undefined ? cartons * input.packSize! : wanted,
    cartons,
  };
};
