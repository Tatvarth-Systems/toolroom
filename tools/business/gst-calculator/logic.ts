import { addGst, removeGst, type GstBreakup, type GstSupply } from "@/lib/gst";

/** Whether the amount typed is before GST or already includes it. */
export type GstMode = "add" | "remove";

/** Works out the GST in an amount; undefined until both the amount and the rate are usable. */
export const calculateGst = (input: {
  mode: GstMode;
  supply: GstSupply;
  amount?: number;
  rate?: number;
}): GstBreakup | undefined => {
  const { mode, supply, amount, rate } = input;
  if (amount === undefined || rate === undefined) return undefined;
  return (mode === "add" ? addGst : removeGst)(amount, rate, supply);
};
