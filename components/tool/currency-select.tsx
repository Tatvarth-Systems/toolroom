"use client";

import { useId, useState } from "react";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { formatMoney, formatNumber, roundTo } from "@/lib/money";

const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian rupee (₹)" },
  { code: "USD", symbol: "$", name: "US dollar ($)" },
  { code: "GBP", symbol: "£", name: "British pound (£)" },
  { code: "CAD", symbol: "$", name: "Canadian dollar ($)" },
  { code: "AUD", symbol: "$", name: "Australian dollar ($)" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];

/** Formats money for reading: whole units from 1,000 up, where cents only add noise, and two decimals below. */
export const formatRounded = (value: number, currency: CurrencyCode): string =>
  formatMoney(roundTo(value, Math.abs(value) >= 1000 ? 0 : 2), currency);

/** Says a large amount the way people speak it, such as 1.16 crore; undefined for amounts that are easy to read. */
export const spokenAmount = (
  value: number,
  currency: CurrencyCode,
): string | undefined => {
  const size = Math.abs(value);
  const scales =
    currency === "INR"
      ? ([
          [1e7, "crore"],
          [1e5, "lakh"],
        ] as const)
      : ([
          [1e9, "billion"],
          [1e6, "million"],
        ] as const);
  const scale = scales.find(([from]) => size >= from);
  return (
    scale &&
    `About ${formatNumber(roundTo(value / scale[0]), 2, currency === "INR" ? "en-IN" : "en-US")} ${scale[1]}`
  );
};

/** Keeps a calculator's currency, which opens in rupees, with matching formatters. */
export const useCurrency = () => {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  return {
    currency,
    setCurrency,
    symbol: CURRENCIES.find((item) => item.code === currency)?.symbol ?? "",
    /** Formats an amount in the chosen currency. */
    money: (value: number): string => formatRounded(value, currency),
    /** Formats an amount to the last paisa or cent, for shares and bills. */
    exact: (value: number): string => formatMoney(roundTo(value), currency),
    /** Says a large amount in words such as lakh or million. */
    spoken: (value: number): string | undefined =>
      spokenAmount(value, currency),
  };
};

/** Lets the visitor choose the currency; amounts are relabelled, never converted. */
export const CurrencySelect = ({
  value,
  onChange,
}: {
  value: CurrencyCode;
  onChange: (value: CurrencyCode) => void;
}) => {
  const id = useId();
  return (
    <Field id={id} label="Currency">
      <Select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value as CurrencyCode)}
        className="h-10 w-full"
      >
        {CURRENCIES.map(({ code, name }) => (
          <option key={code} value={code}>
            {name}
          </option>
        ))}
      </Select>
    </Field>
  );
};
