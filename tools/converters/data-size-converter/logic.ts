import type { ValueItem } from "@/tools/developer/_kit/value-list";

import { formatQuantity, type Unit } from "../_kit/units";

/** Builds the units for one prefix system. */
const scale = (
  step: number,
  system: string,
  names: readonly (readonly [string, string])[],
): Unit[] =>
  names.map(([name, symbol], index) => ({
    id: symbol.toLowerCase(),
    name,
    plural: `${name}s`,
    symbol,
    factor: step ** (index + 1),
    system,
  }));

// Base unit: byte. Decimal prefixes step by 1,000 and the IEC binary prefixes by 1,024.
// Bytes come before bits, so "mb" typed in small letters means megabytes.
export const DATA_UNITS: readonly Unit[] = [
  {
    id: "b",
    name: "Byte",
    plural: "Bytes",
    symbol: "B",
    factor: 1,
    system: "Decimal (steps of 1,000)",
  },
  ...scale(1000, "Decimal (steps of 1,000)", [
    ["Kilobyte", "KB"],
    ["Megabyte", "MB"],
    ["Gigabyte", "GB"],
    ["Terabyte", "TB"],
    ["Petabyte", "PB"],
  ]),
  ...scale(1024, "Binary (steps of 1,024)", [
    ["Kibibyte", "KiB"],
    ["Mebibyte", "MiB"],
    ["Gibibyte", "GiB"],
    ["Tebibyte", "TiB"],
    ["Pebibyte", "PiB"],
  ]),
  {
    id: "bit",
    name: "Bit",
    plural: "Bits",
    symbol: "bit",
    factor: 1 / 8,
    system: "Bits",
  },
  ...scale(1000, "Bits", [
    ["Kilobit", "kbit"],
    ["Megabit", "Mbit"],
    ["Gigabit", "Gbit"],
    ["Terabit", "Tbit"],
  ]).map((unit) => ({
    ...unit,
    factor: unit.factor / 8,
    // Mb is megabits and MB megabytes; "kb" in small letters stays kilobytes, like "mb".
    exactAliases: [`${unit.symbol[0].toUpperCase()}b`],
  })),
];

/** Writes a waiting time with its two largest parts, e.g. "6 min 40 s". */
export const waitingTime = (seconds: number): string => {
  if (seconds < 1) return "under 1 second";
  const total = Math.round(seconds);
  const parts: [number, string][] = [
    [Math.floor(total / 86400), "d"],
    [Math.floor((total % 86400) / 3600), "h"],
    [Math.floor((total % 3600) / 60), "min"],
    [total % 60, "s"],
  ];
  const first = parts.findIndex(([amount]) => amount > 0);
  return parts
    .slice(first, first + 2)
    .filter(([amount]) => amount > 0)
    .map(([amount, unit]) => `${formatQuantity(amount)} ${unit}`)
    .join(" ");
};

/** Returns the seconds to move some bytes at a speed in megabits per second. */
export const transferSeconds = (bytes: number, mbps: number): number =>
  (bytes * 8) / (mbps * 1e6);

/** Writes a size the way Windows does: binary steps, but labelled KB, MB and GB. */
export const windowsSize = (bytes: number): string => {
  const labels = ["bytes", "KB", "MB", "GB", "TB", "PB"];
  const step = Math.min(
    labels.length - 1,
    bytes >= 1024 ? Math.floor(Math.log2(bytes) / 10) : 0,
  );
  return `${formatQuantity(bytes / 1024 ** step, 2)} ${labels[step]}`;
};

/** Transfer time at the visitor's speed, and the size as Windows would show it. */
export const dataExtras = (bytes: number, mbps?: number): ValueItem[] =>
  bytes > 0
    ? [
        ...(mbps
          ? [
              {
                label: `Download at ${formatQuantity(mbps)} Mbps`,
                value: waitingTime(transferSeconds(bytes, mbps)),
              },
            ]
          : []),
        { label: "Shown by Windows as", value: windowsSize(bytes) },
      ]
    : [];
