import { roundTo } from "@/lib/money";

/** What duty is worked out on. */
export type DutyBase =
  /** Price of the goods alone, as in the US, Canada and Australia. */
  | "goods"
  /** Goods with freight and insurance, as in the UK, the EU and most other countries. */
  | "delivered";

export type Destination = {
  value: string;
  label: string;
  dutyBase: DutyBase;
  /** Name of the tax at the border; blank when there is none. */
  taxName: string;
  /** Its standard rate, as typed; blank where it differs by country. */
  taxRate: string;
  /** Whether freight and insurance are part of what the tax is on. */
  taxOnFreight: boolean;
  /** Whether broker, port and delivery costs in the country are part of it too. */
  taxOnLocal: boolean;
  /** Says in a sentence or two what duty and tax are on. */
  hint: string;
};

/**
 * Checked on 29 December 2026, the VAT value of the UK and the EU again on 30 December. US: 19 USC 1401a(b)(4), value without international freight and
 * insurance. UK: GOV.UK, delivery costs to include in the customs value, and working out the VAT value
 * of imported goods. EU: Union Customs Code, article 71(1)(e), and the Commission's VAT page. Canada:
 * CBSA Memorandum D13-3-3, and GST on the value with duty. Australia: Australian Border Force, customs
 * value and value of the taxable importation.
 */
export const DESTINATIONS: readonly Destination[] = [
  {
    value: "us",
    label: "United States",
    dutyBase: "goods",
    taxName: "",
    taxRate: "",
    taxOnFreight: false,
    taxOnLocal: false,
    hint: "Duty is on the price of the goods, without international freight. There is no VAT at the border.",
  },
  {
    value: "uk",
    label: "United Kingdom",
    dutyBase: "delivered",
    taxName: "Import VAT",
    taxRate: "20",
    taxOnFreight: true,
    taxOnLocal: true,
    hint: "Duty is on goods, freight and insurance. VAT is on all of that, the duty, and broker, port and delivery costs up to the first address in the UK.",
  },
  {
    value: "eu",
    label: "European Union",
    dutyBase: "delivered",
    taxName: "Import VAT",
    taxRate: "",
    taxOnFreight: true,
    taxOnLocal: true,
    hint: "Duty is on goods, freight and insurance. VAT is on all of that, the duty, and broker, port and delivery costs up to the first address in the EU, at the rate of the country.",
  },
  {
    value: "ca",
    label: "Canada",
    dutyBase: "goods",
    taxName: "GST",
    taxRate: "5",
    taxOnFreight: false,
    taxOnLocal: false,
    hint: "Duty is on the price of the goods, without freight to Canada. GST is on goods and duty.",
  },
  {
    value: "au",
    label: "Australia",
    dutyBase: "goods",
    taxName: "GST",
    taxRate: "10",
    taxOnFreight: true,
    taxOnLocal: false,
    hint: "Duty is on the price of the goods, without freight. GST is on goods, freight, insurance and duty.",
  },
  {
    value: "other",
    label: "Another country",
    dutyBase: "delivered",
    taxName: "Import tax",
    taxRate: "",
    taxOnFreight: true,
    taxOnLocal: false,
    hint: "Most countries work out duty on goods, freight and insurance together. Check yours.",
  },
];

/**
 * US customs fees for a formal entry, October 2026 to September 2027 (checked 29 December 2026).
 * Merchandise processing fee: 19 CFR 24.23 with the yearly limits in CBP Dec. 26-14. Harbor
 * maintenance fee, for goods by sea: 19 CFR 24.24.
 */
export const US_FEES = {
  processingRate: 0.3464,
  processingMin: 34.58,
  processingMax: 670.86,
  harborRate: 0.125,
} as const;

export type Product = { quantity: number; price: number; dutyRate: number };

export type Import = {
  products: readonly Product[];
  /** The importer's currency for one unit of the supplier's. */
  exchange: number;
  freight: number;
  insurance: number;
  /** Broker, port, delivery and other costs after arrival. */
  local: number;
  dutyBase: DutyBase;
  taxRate: number;
  taxOnFreight: boolean;
  taxOnLocal: boolean;
  /** Import tax is claimed back, so it isn't a cost. */
  reclaimTax: boolean;
  usFees: "none" | "air" | "sea";
};

export type LandedProduct = {
  goods: number;
  /** Share of freight and insurance, by value. */
  carriage: number;
  duty: number;
  /** Everything the product costs in the end. */
  landed: number;
  /** Cost of one piece. */
  each: number;
};

/** Works out what imported goods cost once they are in the warehouse. */
export const landImport = (input: Import) => {
  const goodsOf = input.products.map(
    ({ quantity, price }) => quantity * price * input.exchange,
  );
  const goods = goodsOf.reduce((sum, value) => sum + value, 0);
  const carriage = input.freight + input.insurance;
  /** Splits a cost over the products by their value. */
  const share = (cost: number, index: number): number =>
    goods > 0 ? (cost * goodsOf[index]) / goods : 0;

  const duties = input.products.map(
    ({ dutyRate }, index) =>
      ((goodsOf[index] +
        (input.dutyBase === "delivered" ? share(carriage, index) : 0)) *
        dutyRate) /
      100,
  );
  const duty = duties.reduce((sum, value) => sum + value, 0);
  const processing =
    input.usFees === "none"
      ? 0
      : Math.min(
          US_FEES.processingMax,
          Math.max(
            US_FEES.processingMin,
            (goods * US_FEES.processingRate) / 100,
          ),
        );
  const harbor =
    input.usFees === "sea" ? (goods * US_FEES.harborRate) / 100 : 0;
  const dutyValue = goods + (input.dutyBase === "delivered" ? carriage : 0);
  const taxValue =
    goods +
    (input.taxOnFreight ? carriage : 0) +
    (input.taxOnLocal ? input.local : 0) +
    duty;
  const tax = (taxValue * input.taxRate) / 100;
  const shared =
    carriage + processing + harbor + input.local + (input.reclaimTax ? 0 : tax);
  const products = input.products.map(({ quantity }, index): LandedProduct => {
    const landed = goodsOf[index] + duties[index] + share(shared, index);
    return {
      goods: roundTo(goodsOf[index]),
      carriage: roundTo(share(carriage, index)),
      duty: roundTo(duties[index]),
      landed: roundTo(landed),
      each: quantity > 0 ? landed / quantity : 0,
    };
  });
  return {
    goods: roundTo(goods),
    dutyValue: roundTo(dutyValue),
    duty: roundTo(duty),
    processing: roundTo(processing),
    harbor: roundTo(harbor),
    taxValue: roundTo(taxValue),
    tax: roundTo(tax),
    /** Cost in the end, without tax that is claimed back. */
    landed: roundTo(goods + duty + shared),
    /** Money needed before the goods can be sold, with tax that comes back later. */
    cash: roundTo(goods + duty + shared + (input.reclaimTax ? tax : 0)),
    products,
  };
};
