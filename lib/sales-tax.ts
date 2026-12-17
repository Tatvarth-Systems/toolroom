import { roundTo } from "./money";

/** One tax on a sale, e.g. GST at 5%. */
export type TaxPart = { label: string; rate: number };

/** What the typed amount is: a price before tax, a price with tax, or the tax itself. */
export type SalesTaxMode = "add" | "remove" | "fromTax";

export type SalesTaxInput = {
  mode: SalesTaxMode;
  amount: number;
  parts: readonly TaxPart[];
  /** Part of the sale that carries no tax; inside the amount when removing tax, on top when adding. */
  untaxed?: number;
};

export type SalesTaxResult = {
  /** Taxed part of the sale, before tax. */
  net: number;
  untaxed: number;
  taxes: readonly (TaxPart & { amount: number })[];
  /** All taxes added together. */
  tax: number;
  total: number;
};

/** Adds up the rates of every tax on a sale. */
export const combinedRate = (parts: readonly TaxPart[]): number =>
  roundTo(
    parts.reduce((sum, part) => sum + part.rate, 0),
    6,
  );

/**
 * Adds, removes or works back from sales tax. Each tax is worked out on the price before any tax and
 * rounded to the cent, and the parts always add up to the total. Undefined when there is no answer.
 */
export const calculateSalesTax = ({
  mode,
  amount,
  parts,
  untaxed = 0,
}: SalesTaxInput): SalesTaxResult | undefined => {
  const rate = combinedRate(parts);
  if (mode === "fromTax") {
    if (rate === 0) return undefined;
    const tax = roundTo(amount);
    // The last tax takes what the others leave, so the split adds up to the tax typed.
    let left = tax;
    const taxes = parts.map((part, index) => {
      const share =
        index === parts.length - 1 ? left : roundTo((tax * part.rate) / rate);
      left = roundTo(left - share);
      return { ...part, amount: share };
    });
    const net = roundTo((tax * 100) / rate);
    return { net, untaxed: 0, taxes, tax, total: roundTo(net + tax) };
  }

  const free = roundTo(untaxed);
  const taxed = roundTo(mode === "add" ? amount : amount - free);
  if (taxed < 0) return undefined;
  const base = mode === "add" ? 100 : 100 + rate;
  const taxes = parts.map((part) => ({
    ...part,
    amount: roundTo((taxed * part.rate) / base),
  }));
  const tax = roundTo(taxes.reduce((sum, part) => sum + part.amount, 0));
  const net = mode === "add" ? taxed : roundTo(taxed - tax);
  return { net, untaxed: free, taxes, tax, total: roundTo(net + tax + free) };
};
