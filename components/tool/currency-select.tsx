"use client";

import { useId, useState, useSyncExternalStore } from "react";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import {
  CURRENCIES,
  groupingFor,
  homeCurrency,
  type CurrencyCode,
} from "@/lib/home-currency";
import {
  formatMoney,
  formatNumber,
  roundTo,
  setNumberLocale,
} from "@/lib/money";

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

/** Nothing to listen to: a device's time zone and language rarely change while a page is open. */
const subscribe = () => () => {};

/** Reads the home currency and groups plain numbers to match. React asks for it only after the tool has hydrated. */
const readHome = (): CurrencyCode => {
  const home = homeCurrency();
  setNumberLocale(groupingFor(home));
  return home;
};

/**
 * Keeps a calculator's currency with matching formatters. The page is built in rupees, then opens in
 * the currency of the visitor's region until they choose one.
 */
export const useCurrency = () => {
  const home = useSyncExternalStore(
    subscribe,
    readHome,
    (): CurrencyCode => "INR",
  );
  const [chosen, setCurrency] = useState<CurrencyCode>();
  const currency = chosen ?? home;
  return {
    currency,
    setCurrency,
    home,
    /**
     * Whether `home` puts the visitor to be outside India, for example amounts that make sense there. It
     * doesn't follow the choice of currency, which never changes an amount.
     */
    abroad: home !== "INR",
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
